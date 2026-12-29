const AWS = require('aws-sdk');
const s3 = new AWS.S3();

const BUCKET_NAME = process.env.S3_BUCKET_NAME;
const REGION = process.env.S3_REGION || 'eu-west-2'; // Default to London

exports.handler = async (event) => {
  try {
    // Parse the request
    const body = JSON.parse(event.body);
    const { imageData, itemId } = body;

    if (!imageData || !itemId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing imageData or itemId' })
      };
    }

    // Convert data URL to buffer
    const matches = imageData.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Invalid image format' })
      };
    }

    const imageBuffer = Buffer.from(matches[2], 'base64');
    const mimeType = matches[1];

    // Upload to S3
    const key = `wardrobe-images/${itemId}.jpg`;
    const params = {
      Bucket: BUCKET_NAME,
      Key: key,
      Body: imageBuffer,
      ContentType: mimeType,
      ACL: 'public-read' // Make images publicly readable
    };

    await s3.upload(params).promise();

    // Return S3 URL
    const imageUrl = `https://${BUCKET_NAME}.s3.${REGION}.amazonaws.com/${key}`;

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        success: true,
        imageUrl,
        itemId
      })
    };
  } catch (error) {
    console.error('Error uploading image:', error);
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        success: false,
        error: error.message
      })
    };
  }
};

