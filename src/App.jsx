import React, { useState, useEffect } from 'react'
import './App.css'
import Wardrobe from './components/Wardrobe'
import AddItem from './components/AddItem'
import OutfitBuilder from './components/OutfitBuilder'
import Stats from './components/Stats'

function App() {
  const [items, setItems] = useState([])
  const [currentTab, setCurrentTab] = useState('wardrobe')

  // Load items from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('wardrobeItems')
    if (saved) {
      setItems(JSON.parse(saved))
    }
  }, [])

  // Save items to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('wardrobeItems', JSON.stringify(items))
  }, [items])

  const addItem = (item) => {
    setItems([...items, { ...item, id: Date.now() }])
  }

  const deleteItem = (id) => {
    setItems(items.filter(item => item.id !== id))
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>👗 Digital Wardrobe</h1>
        <p>Manage and organize your outfits</p>
      </header>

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
        <p>Total items: {items.length}</p>
      </footer>
    </div>
  )
}

export default App
