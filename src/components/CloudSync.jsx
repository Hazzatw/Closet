import React, { useState } from 'react'
import { saveWardrobeToCloud } from '../services/firebase'
import './CloudSync.css'

function CloudSync({ user, items, outfits, onLoad }) {
  const [syncing, setSyncing] = useState(false)
  const [message, setMessage] = useState('')

  const handleSyncToCloud = async () => {
    if (!user) {
      setMessage('Please sign in to sync to cloud')
      return
    }

    setSyncing(true)
    setMessage('')

    try {
      const result = await saveWardrobeToCloud(user.uid, items, outfits)
      if (result.success) {
        setMessage('✓ Synced to cloud successfully!')
        setTimeout(() => setMessage(''), 3000)
      } else {
        setMessage('✗ Sync failed: ' + result.error)
      }
    } catch (error) {
      setMessage('✗ Error: ' + error.message)
    } finally {
      setSyncing(false)
    }
  }

  if (!user) {
    return (
      <div className="sync-disabled">
        <p>Sign in to sync your wardrobe across devices</p>
      </div>
    )
  }

  return (
    <div className="cloud-sync">
      <div className="sync-controls">
        <button
          onClick={handleSyncToCloud}
          disabled={syncing}
          className="sync-btn"
        >
          {syncing ? '⟳ Syncing...' : '☁ Save to Cloud'}
        </button>
        {message && (
          <div className={`sync-message ${message.includes('✓') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}
      </div>
      <p className="sync-info">
        Last synced: {new Date().toLocaleTimeString()}
      </p>
    </div>
  )
}

export default CloudSync
