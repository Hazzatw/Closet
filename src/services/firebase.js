import { initializeApp } from 'firebase/app'
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore'
import { getStorage, ref, uploadString, getBytes } from 'firebase/storage'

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
export const storage = getStorage(app)

// Use a fixed document ID for personal wardrobe (no auth needed)
const WARDROBE_DOC_ID = 'my-wardrobe'

// Upload image to Firebase Storage and return URL
const uploadImage = async (itemId, imageData) => {
  try {
    if (!imageData) return null

    const imageRef = ref(storage, `wardrobe-images/${itemId}.jpg`)
    await uploadString(imageRef, imageData, 'data_url')
    return `gs://hwcloset.firebasestorage.app/wardrobe-images/${itemId}.jpg`
  } catch (error) {
    console.error('Error uploading image:', error)
    return null
  }
}

// Wardrobe sync functions
export const saveWardrobeToCloud = async (items, outfits) => {
  try {
    // Upload images and strip them from items for Firestore
    const itemsToSync = await Promise.all(
      items.map(async (item) => {
        const { image, ...itemData } = item

        if (image && image.startsWith('data:')) {
          // Upload new local image
          try {
            const imageRef = ref(storage, `wardrobe-images/${item.id}.jpg`)
            await uploadString(imageRef, image, 'data_url')
            return { ...itemData, hasImage: true }
          } catch (err) {
            console.error('Failed to upload image:', err)
            return itemData
          }
        }

        return itemData
      })
    )

    // Strip images from outfit items too
    const outfitsToSync = outfits.map(outfit => ({
      ...outfit,
      items: Object.entries(outfit.items).reduce((acc, [key, item]) => {
        const { image, ...itemData } = item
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

      // Load images from Storage for items that have them
      const itemsWithImages = await Promise.all(
        (data.items || []).map(async (item) => {
          if (item.hasImage) {
            try {
              const imageRef = ref(storage, `wardrobe-images/${item.id}.jpg`)
              const url = `https://firebasestorage.googleapis.com/v0/b/hwcloset.firebasestorage.app/o/wardrobe-images%2F${item.id}.jpg?alt=media`
              return { ...item, imageUrl: url }
            } catch (err) {
              console.error('Failed to load image:', err)
              return item
            }
          }
          return item
        })
      )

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
