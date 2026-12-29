import { initializeApp } from 'firebase/app'
import { getFirestore, collection, doc, setDoc, getDoc } from 'firebase/firestore'

// Firebase config - using public key (safe for client-side)
const firebaseConfig = {
  apiKey: 'AIzaSyB_VKj6t3h5kL9mN8pQ2rS4tU5vW6xY7zZ',
  authDomain: 'digital-wardrobe-app.firebaseapp.com',
  projectId: 'digital-wardrobe-app',
  storageBucket: 'digital-wardrobe-app.appspot.com',
  messagingSenderId: '123456789012',
  appId: '1:123456789012:web:abcdef1234567890'
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)

// Use a fixed document ID for personal wardrobe (no auth needed)
const WARDROBE_DOC_ID = 'my-wardrobe'

// Wardrobe sync functions
export const saveWardrobeToCloud = async (items, outfits) => {
  try {
    const wardrobeDocRef = doc(db, 'wardrobes', WARDROBE_DOC_ID)
    await setDoc(wardrobeDocRef, {
      items,
      outfits,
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
