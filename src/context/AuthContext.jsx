import React, { createContext, useContext, useEffect, useState } from 'react'
import { onAuthChange, loadWardrobeFromCloud } from '../services/firebase'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [cloudData, setCloudData] = useState(null)

  useEffect(() => {
    const unsubscribe = onAuthChange(async (currentUser) => {
      setUser(currentUser)
      
      if (currentUser) {
        // Load user's wardrobe from cloud
        const result = await loadWardrobeFromCloud(currentUser.uid)
        if (result.success) {
          setCloudData(result.data)
        }
      } else {
        setCloudData(null)
      }
      
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, cloudData, setCloudData }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
