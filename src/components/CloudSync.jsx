import React, { useState } from 'react'
import { saveWardrobeToCloud } from '../services/firebase'
import './CloudSync.css'

function CloudSync({ items, outfits }) {
  const [syncing, setSyncing] = useState(false)
  const [message, setMessage] = useState('')

  const handleSyncToCloud = async () => {
    setSyncing(true)
    setMessage('')

    try {
      const result = await saveWardrobeToCloud(items, outfits)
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

  return (
    <div className="cloud-sync">
      <div className="sync-controls">
        <button
          onClick={handleSyncToCloud}
          disabled={syncing}
          className="sync-btn"
        >
          {syncing ? '⟳ Syncing...' : '☁ Sync to Cloud'}
        </button>
        {message && (
          <div className={`sync-message ${message.includes('✓') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}
      </div>
      <p className="sync-info">
        Your wardrobe is synced across all your devices
      </p>
    </div>
  )
}

export default CloudSync
