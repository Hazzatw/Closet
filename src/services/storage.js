/**
 * Storage service for image management
 * Currently uses local storage, but can be extended to S3
 * This abstraction makes it easy to switch backends later
 */

// Store images in localStorage with a size limit
const MAX_LOCAL_STORAGE_MB = 50 // Conservative limit for localStorage

export const uploadImage = async (itemId, imageData) => {
  try {
    // For now, store locally. This is a placeholder for S3 integration
    const imageSizeKB = (imageData.length * 3) / 4 / 1024
    
    if (imageSizeKB > 5000) { // 5MB limit per image
      throw new Error('Image too large (max 5MB)')
    }

    // Store in a local index
    const imageIndex = JSON.parse(localStorage.getItem('imageIndex') || '{}')
    imageIndex[itemId] = {
      uploadedAt: new Date().toISOString(),
      size: imageSizeKB,
      storage: 'local' // Track where it's stored for future migration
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
    const totalSizeKB = Object.values(imageIndex).reduce((sum, img) => sum + img.size, 0)
    return {
      totalImages: Object.keys(imageIndex).length,
      totalSizeKB,
      totalSizeMB: (totalSizeKB / 1024).toFixed(2),
      usagePercent: ((totalSizeKB / (MAX_LOCAL_STORAGE_MB * 1024)) * 100).toFixed(1)
    }
  } catch (error) {
    console.error('Error getting storage stats:', error)
    return { totalImages: 0, totalSizeKB: 0, totalSizeMB: 0, usagePercent: 0 }
  }
}

/**
 * Future S3 integration hook
 * Will be called with itemId and imageData
 * Currently returns local storage result, but can be replaced with S3 upload
 */
export const uploadImageToCloud = async (itemId, imageData) => {
  // Placeholder for future S3 integration
  // This will be implemented in a backend later
  return uploadImage(itemId, imageData)
}
