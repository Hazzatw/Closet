/**
 * Storage service for image management
 * Uses Lambda + S3 for cloud storage
 */

const LAMBDA_UPLOAD_URL = import.meta.env.VITE_LAMBDA_UPLOAD_URL

export const uploadImage = async (itemId, imageData) => {
  try {
    // If Lambda URL is configured, upload to S3 via Lambda
    if (LAMBDA_UPLOAD_URL) {
      return await uploadImageToS3(itemId, imageData)
    }

    // Fallback to localStorage if Lambda not configured
    return uploadImageLocally(itemId, imageData)
  } catch (error) {
    console.error('Error uploading image:', error)
    // Don't fall back to local storage - just fail
    return { success: false, error: error.message }
  }
}

// Upload to S3 via Lambda
const uploadImageToS3 = async (itemId, imageData) => {
  try {
    console.log('Uploading to Lambda:', LAMBDA_UPLOAD_URL)

    const response = await fetch(LAMBDA_UPLOAD_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        imageData,
        itemId
      })
    })

    console.log('Lambda response status:', response.status)

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.status} ${response.statusText}`)
    }

    const result = await response.json()
    console.log('Lambda result:', result)
    console.log('Lambda result keys:', Object.keys(result))

    // Parse body if it's wrapped in proxy format
    let imageUrl = null
    let success = false

    if (result.body && typeof result.body === 'string') {
      // Lambda wrapped response
      const bodyData = JSON.parse(result.body)
      console.log('Parsed body:', bodyData)
      success = bodyData.success
      imageUrl = bodyData.imageUrl
    } else {
      // Direct response
      success = result.success
      imageUrl = result.imageUrl
    }

    console.log('Final: success=', success, 'imageUrl=', imageUrl)

    if (success && imageUrl) {
      // Store S3 URL metadata locally (small, won't exceed quota)
      try {
        const imageIndex = JSON.parse(localStorage.getItem('imageIndex') || '{}')
        imageIndex[itemId] = {
          uploadedAt: new Date().toISOString(),
          storage: 's3',
          s3Url: imageUrl
        }
        localStorage.setItem('imageIndex', JSON.stringify(imageIndex))
        console.log('Stored S3 URL in imageIndex:', imageUrl)
      } catch (e) {
        console.warn('Could not store image index in localStorage:', e)
      }

      return {
        success: true,
        imageId: itemId,
        storage: 's3',
        s3Url: imageUrl
      }
    } else {
      throw new Error('Upload failed: success=' + success + ', imageUrl=' + imageUrl)
    }
  } catch (error) {
    console.error('S3 upload failed:', error)
    throw error // Propagate error - don't fall back
  }
}

// Store images locally as fallback
const uploadImageLocally = (itemId, imageData) => {
  try {
    const imageSizeKB = (imageData.length * 3) / 4 / 1024

    if (imageSizeKB > 5000) {
      throw new Error('Image too large (max 5MB)')
    }

    const imageIndex = JSON.parse(localStorage.getItem('imageIndex') || '{}')
    imageIndex[itemId] = {
      uploadedAt: new Date().toISOString(),
      size: imageSizeKB,
      storage: 'local'
    }
    localStorage.setItem('imageIndex', JSON.stringify(imageIndex))
    localStorage.setItem(`image_${itemId}`, imageData)

    return {
      success: true,
      imageId: itemId,
      storage: 'local'
    }
  } catch (error) {
    console.error('Error uploading image:', error)
    return { success: false, error: error.message }
  }
}

export const getImage = (itemId) => {
  try {
    return localStorage.getItem(`image_${itemId}`)
  } catch (error) {
    console.error('Error retrieving image:', error)
    return null
  }
}

export const deleteImage = (itemId) => {
  try {
    localStorage.removeItem(`image_${itemId}`)
    const imageIndex = JSON.parse(localStorage.getItem('imageIndex') || '{}')
    delete imageIndex[itemId]
    localStorage.setItem('imageIndex', JSON.stringify(imageIndex))
    return { success: true }
  } catch (error) {
    console.error('Error deleting image:', error)
    return { success: false, error: error.message }
  }
}

export const getStorageStats = () => {
  try {
    const imageIndex = JSON.parse(localStorage.getItem('imageIndex') || '{}')
    const totalSizeKB = Object.values(imageIndex).reduce((sum, img) => sum + (img.size || 0), 0)
    return {
      totalImages: Object.keys(imageIndex).length,
      totalSizeKB,
      totalSizeMB: (totalSizeKB / 1024).toFixed(2),
      s3Images: Object.values(imageIndex).filter(img => img.storage === 's3').length
    }
  } catch (error) {
    console.error('Error getting storage stats:', error)
    return { totalImages: 0, totalSizeKB: 0, totalSizeMB: 0, s3Images: 0 }
  }
}
