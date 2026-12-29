// Test script for Lambda S3 upload
import fetch from 'node-fetch';

const LAMBDA_URL = 'https://iwp2dcx90e.execute-api.eu-west-2.amazonaws.com/prod/upload';

// Simple test image (1x1 pixel JPEG)
const testImageData = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8VAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwAA8A/9k=';

async function testUpload() {
  try {
    console.log('Testing Lambda upload to:', LAMBDA_URL);

    const response = await fetch(LAMBDA_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'https://hazzatw.github.io'
      },
      body: JSON.stringify({
        imageData: testImageData,
        itemId: 'test-' + Date.now()
      })
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers));

    const data = await response.json();
    console.log('Response body:', JSON.stringify(data, null, 2));

    if (data.success) {
      console.log('✓ Upload successful!');
      console.log('Image URL:', data.imageUrl);
    } else {
      console.log('✗ Upload failed:', data.error);
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testUpload();
