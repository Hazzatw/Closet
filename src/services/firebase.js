import { initializeApp } from 'firebase/app'
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth'
import { getFirestore, collection, setDoc, getDoc, doc, updateDoc } from 'firebase/firestore'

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
export const auth = getAuth(app)
export const db = getFirestore(app)

// Auth functions
export const registerUser = (email, password) => {
  return createUserWithEmailAndPassword(auth, email, password)
}

export const loginUser = (email, password) => {
  return signInWithEmailAndPassword(auth, email, password)
}

export const logoutUser = () => {
  return signOut(auth)
}

export const onAuthChange = (callback) => {
  return onAuthStateChanged(auth, callback)
}

// Wardrobe sync functions
export const saveWardrobeToCloud = async (userId, items, outfits) => {
  try {
    const userDocRef = doc(db, 'users', userId)
    await setDoc(userDocRef, {
      items,
      outfits,
      lastUpdated: new Date().toISOString()
    }, { merge: true })
    return { success: true }
  } catch (error) {
    console.error('Error saving wardrobe:', error)
    return { success: false, error: error.message }
  }
}

export const loadWardrobeFromCloud = async (userId) => {
  try {
    const userDocRef = doc(db, 'users', userId)
    const docSnap = await getDoc(userDocRef)
    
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
