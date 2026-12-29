# Closet Lambda Function - Image Upload to S3

This Lambda function handles uploading wardrobe images to S3.

## Setup Instructions

### 1. Create IAM Role for Lambda
1. Go to **IAM Console** → **Roles** → **Create Role**
2. Select **AWS Service** → **Lambda**
3. Add permissions: **AmazonS3FullAccess**
4. Name it `ClosetLambdaRole` and create

### 2. Create Lambda Function
1. Go to **Lambda Console** → **Create Function**
2. **Function name:** `closet-upload-image`
3. **Runtime:** Node.js 18.x
4. **Role:** Select `ClosetLambdaRole`
5. Click **Create Function**

### 3. Deploy Code
1. Install dependencies locally:
   ```bash
   cd lambda
   npm install
   ```

2. Create a zip file:
   ```bash
   zip -r lambda-deployment.zip uploadImage.js node_modules/ package.json
   ```

3. Upload to Lambda:
   - In Lambda console, go to **Code** → **Upload from** → **.zip file**
   - Select `lambda-deployment.zip`
   - Click **Deploy**

### 4. Set Environment Variables
In Lambda console → **Configuration** → **Environment variables**:
- `S3_BUCKET_NAME`: `closetproject`
- `AWS_REGION`: `us-east-1` (or your region)

### 5. Create API Gateway
1. Go to **API Gateway** → **Create API**
2. Select **REST API** → **Build**
3. **API name:** `closet-image-upload`
4. Create **POST** method on `/upload`
5. Set **Integration type** to **Lambda Function**
6. Select `closet-upload-image`
7. Enable **CORS**
8. Deploy to stage `prod`

### 6. Update Frontend
Get your API endpoint from API Gateway (looks like `https://xxx.execute-api.us-east-1.amazonaws.com/prod`)

Add to GitHub secrets:
- `VITE_LAMBDA_UPLOAD_URL`: Your API endpoint + `/upload`

Update `.env.example`:
```
VITE_LAMBDA_UPLOAD_URL=https://your-api-gateway-url/upload
```

### 7. S3 Bucket Permissions
Make sure your S3 bucket has CORS enabled:

Go to S3 bucket → **Permissions** → **CORS**:
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST"],
    "AllowedOrigins": ["https://hazzatw.github.io"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

## Testing

Test the Lambda function with this payload:
```json
{
  "imageData": "data:image/jpeg;base64,/9j/4AAQ...",
  "itemId": "test-item-123"
}
```

## Notes
- Images are stored with public-read ACL
- S3 URL is returned to frontend
- Frontend stores S3 URL in Firestore
- Image data never stored locally after upload
