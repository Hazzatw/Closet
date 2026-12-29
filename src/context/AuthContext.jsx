import React, { createContext, useContext, useEffect, useState } from 'react'
import { loadWardrobeFromCloud } from '../services/firebase'

const SyncContext = createContext()

export const SyncProvider = ({ children }) => {
  const [loading, setLoading] = useState(true)
  const [cloudData, setCloudData] = useState(null)

  useEffect(() => {
    // Load wardrobe from cloud on app start
    const loadData = async () => {
      const result = await loadWardrobeFromCloud()
      if (result.success) {
        setCloudData(result.data)
      }
      setLoading(false)
    }

    loadData()
  }, [])

  return (
    <SyncContext.Provider value={{ loading, cloudData, setCloudData }}>
      {children}
    </SyncContext.Provider>
  )
}

export const useSync = () => {
  const context = useContext(SyncContext)
  if (!context) {
    throw new Error('useSync must be used within SyncProvider')
  }
  return context
}
