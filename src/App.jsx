import React, { useState, useEffect } from 'react'
import './App.css'
import Wardrobe from './components/Wardrobe'
import AddItem from './components/AddItem'
import OutfitBuilder from './components/OutfitBuilder'
import Stats from './components/Stats'
import CloudSync from './components/CloudSync'
import { useSync } from './context/AuthContext'
import { saveWardrobeToCloud } from './services/firebase'

function App() {
  const [items, setItems] = useState([])
  const [currentTab, setCurrentTab] = useState('wardrobe')
  const [outfits, setOutfits] = useState([])
  const { loading, cloudData } = useSync()
  const [lastSyncTime, setLastSyncTime] = useState(null)

  // Load items from cloud or localStorage on mount
  useEffect(() => {
    if (!loading) {
      if (cloudData?.items && cloudData.items.length > 0) {
        setItems(cloudData.items)
        setOutfits(cloudData.outfits || [])
      } else {
        const saved = localStorage.getItem('wardrobeItems')
        if (saved) {
          setItems(JSON.parse(saved))
        }
        const savedOutfits = localStorage.getItem('savedOutfits')
        if (savedOutfits) {
          setOutfits(JSON.parse(savedOutfits))
        }
      }
    }
  }, [loading, cloudData])

  // Save items to localStorage
  useEffect(() => {
    localStorage.setItem('wardrobeItems', JSON.stringify(items))
  }, [items])

  // Save outfits to localStorage
  useEffect(() => {
    localStorage.setItem('savedOutfits', JSON.stringify(outfits))
  }, [outfits])

  // Auto-sync to cloud when items or outfits change (debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      const autoSync = async () => {
        const result = await saveWardrobeToCloud(items, outfits)
        if (result.success) {
          setLastSyncTime(new Date().toISOString())
          console.log('Auto-synced wardrobe to cloud')
        } else {
          console.error('Auto-sync failed:', result.error)
        }
      }
      autoSync()
    }, 2000) // Wait 2s after last change before syncing

    return () => clearTimeout(timer)
  }, [items, outfits])

  const addItem = (item) => {
    setItems([...items, { ...item, id: Date.now() }])
  }

  const deleteItem = (id) => {
    setItems(items.filter(item => item.id !== id))
  }

  if (loading) {
    return (
      <div className="app">
        <div className="loading-container">
          <p>Loading your wardrobe...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>👗 Digital Wardrobe</h1>
        <p>Manage and organize your outfits</p>
      </header>

      <CloudSync items={items} outfits={outfits} />

      <nav className="app-nav">
        <button
          className={`nav-btn ${currentTab === 'wardrobe' ? 'active' : ''}`}
          onClick={() => setCurrentTab('wardrobe')}
        >
          My Wardrobe
        </button>
        <button
          className={`nav-btn ${currentTab === 'add' ? 'active' : ''}`}
          onClick={() => setCurrentTab('add')}
        >
          Add Item
        </button>
        <button
          className={`nav-btn ${currentTab === 'outfits' ? 'active' : ''}`}
          onClick={() => setCurrentTab('outfits')}
        >
          Build Outfit
        </button>
        <button
          className={`nav-btn ${currentTab === 'stats' ? 'active' : ''}`}
          onClick={() => setCurrentTab('stats')}
        >
          Stats
        </button>
      </nav>

      <main className="app-main">
        {currentTab === 'wardrobe' && (
          <Wardrobe items={items} onDelete={deleteItem} />
        )}
        {currentTab === 'add' && (
          <AddItem onAdd={addItem} />
        )}
        {currentTab === 'outfits' && (
          <OutfitBuilder items={items} />
        )}
        {currentTab === 'stats' && (
          <Stats items={items} />
        )}
      </main>

      <footer className="app-footer">
        <p>Total items: {items.length} ☁ Synced Across Devices</p>
      </footer>
    </div>
  )
}

export default App
