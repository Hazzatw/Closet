import { initializeApp } from 'firebase/app'
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore'
import { getImage, uploadImage as uploadImageLocal } from './storage'

// Firebase config from environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)

// Use a fixed document ID for personal wardrobe (no auth needed)
const WARDROBE_DOC_ID = 'my-wardrobe'

// Wardrobe sync functions
export const saveWardrobeToCloud = async (items, outfits) => {
  try {
    // Upload images and strip them from items for Firestore
    const itemsToSync = await Promise.all(
      items.map(async (item) => {
        const { image, imageUrl, ...itemData } = item

        if (image && image.startsWith('data:')) {
          // Upload new local image
          try {
            const uploadResult = await uploadImageLocal(item.id, image)
            if (uploadResult.success && uploadResult.s3Url) {
              // Store S3 URL in Firestore
              return { ...itemData, hasImage: true, s3Url: uploadResult.s3Url }
            } else {
              return { ...itemData, hasImage: true }
            }
          } catch (err) {
            console.error('Failed to upload image:', err)
            return itemData
          }
        } else if (item.hasImage && item.s3Url) {
          // Image already uploaded, preserve s3Url
          return { ...itemData, hasImage: true, s3Url: item.s3Url }
        } else if (item.hasImage && !item.s3Url) {
          // Image uploaded but no S3 URL yet - construct it from item ID
          const s3Url = `https://closetproject.s3.eu-west-2.amazonaws.com/wardrobe-images/${item.id}.jpg`
          return { ...itemData, hasImage: true, s3Url }
        }

        return itemData
      })
    )

    // Strip images from outfit items too
    const outfitsToSync = outfits.map(outfit => ({
      ...outfit,
      items: Object.entries(outfit.items).reduce((acc, [key, item]) => {
        const { image, imageUrl, ...itemData } = item
        acc[key] = itemData
        return acc
      }, {})
    }))

    const wardrobeDocRef = doc(db, 'wardrobes', WARDROBE_DOC_ID)
    await setDoc(wardrobeDocRef, {
      items: itemsToSync,
      outfits: outfitsToSync,
      lastUpdated: new Date().toISOString()
    })
    return { success: true }
  } catch (error) {
    console.error('Error saving wardrobe:', error)
    return { success: false, error: error.message }
  }
}

export const loadWardrobeFromCloud = async () => {
  try {
    const wardrobeDocRef = doc(db, 'wardrobes', WARDROBE_DOC_ID)
    const docSnap = await getDoc(wardrobeDocRef)

    if (docSnap.exists()) {
      const data = docSnap.data()

      // Load images for items that have them
      const itemsWithImages = (data.items || []).map(item => {
        if (item.hasImage) {
          // First try to get S3 URL from Firestore
          if (item.s3Url) {
            return { ...item, image: item.s3Url }
          }
          // Fall back to localStorage for locally stored images
          const image = getImage(item.id)
          return { ...item, image }
        }
        return item
      })

      return {
        success: true,
        data: { ...data, items: itemsWithImages }
      }
    } else {
      return {
        success: true,
        data: { items: [], outfits: [] }
      }
    }
  } catch (error) {
    console.error('Error loading wardrobe:', error)
    return { success: false, error: error.message }
  }
}
