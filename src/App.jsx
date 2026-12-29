import React, { useState, useEffect } from 'react'
import './App.css'
import Wardrobe from './components/Wardrobe'
import AddItem from './components/AddItem'
import OutfitBuilder from './components/OutfitBuilder'
import Stats from './components/Stats'
import Auth from './components/Auth'
import CloudSync from './components/CloudSync'
import { useAuth } from './context/AuthContext'

function App() {
  const [items, setItems] = useState([])
  const [currentTab, setCurrentTab] = useState('wardrobe')
  const [outfits, setOutfits] = useState([])
  const { user, loading, cloudData } = useAuth()

  // Load items from localStorage or cloud on mount
  useEffect(() => {
    if (user && cloudData?.items) {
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
  }, [user, cloudData])

  // Save items to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('wardrobeItems', JSON.stringify(items))
  }, [items])

  // Save outfits to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('savedOutfits', JSON.stringify(outfits))
  }, [outfits])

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
          <p>Loading...</p>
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

      <Auth user={user} />
      <CloudSync user={user} items={items} outfits={outfits} />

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
        <p>Total items: {items.length} {user ? '📱 Synced' : '💾 Local'}</p>
      </footer>
    </div>
  )
}

export default App
