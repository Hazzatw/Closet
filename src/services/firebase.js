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
    // Upload images and create items with image references
    const itemsWithImageRefs = await Promise.all(
      items.map(async (item) => {
        if (item.image) {
          const imageRef = await uploadImage(item.id, item.image)
          return { ...item, imageRef }
        }
        return item
      })
    )

    // Process outfits to include image refs
    const outfitsWithImageRefs = outfits.map(outfit => ({
      ...outfit,
      items: Object.entries(outfit.items).reduce((acc, [key, item]) => {
        // Find the matching item with image ref
        const itemWithRef = itemsWithImageRefs.find(i => i.id === item.id)
        if (itemWithRef?.imageRef) {
          acc[key] = { ...item, imageRef: itemWithRef.imageRef }
        } else {
          acc[key] = item
        }
        return acc
      }, {})
    }))

    const wardrobeDocRef = doc(db, 'wardrobes', WARDROBE_DOC_ID)
    await setDoc(wardrobeDocRef, {
      items: itemsWithImageRefs,
      outfits: outfitsWithImageRefs,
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
      return {
        success: true,
        data: docSnap.data()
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
