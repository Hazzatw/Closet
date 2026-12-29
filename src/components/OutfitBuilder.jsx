import React, { useState, useEffect } from 'react'
import './OutfitBuilder.css'

function OutfitBuilder({ items }) {
  const [outfit, setOutfit] = useState({})
  const [savedOutfits, setSavedOutfits] = useState([])

  useEffect(() => {
    const saved = localStorage.getItem('savedOutfits')
    if (saved) {
      setSavedOutfits(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('savedOutfits', JSON.stringify(savedOutfits))
  }, [savedOutfits])

  const categories = ['tops', 'bottoms', 'dresses', 'outerwear', 'shoes', 'accessories']

  const getItemsByCategory = (category) => {
    return items.filter(item => item.category === category)
  }

  const handleItemSelect = (category, itemId) => {
    if (outfit[category]?.id === itemId) {
      setOutfit(prev => {
        const newOutfit = { ...prev }
        delete newOutfit[category]
        return newOutfit
      })
    } else {
      const item = items.find(i => i.id === itemId)
      setOutfit(prev => ({
        ...prev,
        [category]: item
      }))
    }
  }

  const saveOutfit = () => {
    if (Object.keys(outfit).length === 0) {
      alert('Please select at least one item')
      return
    }
    const newOutfit = {
      id: Date.now(),
      items: outfit,
      createdAt: new Date().toLocaleDateString()
    }
    setSavedOutfits([...savedOutfits, newOutfit])
    setOutfit({})
  }

  const deleteOutfit = (id) => {
    setSavedOutfits(savedOutfits.filter(o => o.id !== id))
  }

  return (
    <div className="outfit-builder">
      <div className="builder-section">
        <h2>Build Your Outfit</h2>
        <div className="category-selector">
          {categories.map(category => (
            <div key={category} className="category-group">
              <h3>{category.charAt(0).toUpperCase() + category.slice(1)}</h3>
              {outfit[category] && (
                <div className="selected-item">
                  <div
                    className="selected-color"
                    style={{ backgroundColor: outfit[category].color }}
                  />
                  <div>
                    <p className="selected-name">{outfit[category].name}</p>
                    <p className="selected-brand">{outfit[category].brand}</p>
                  </div>
                </div>
              )}
              <div className="items-list">
                {getItemsByCategory(category).length === 0 ? (
                  <p className="no-items">No {category} available</p>
                ) : (
                  getItemsByCategory(category).map(item => (
                    <button
                      key={item.id}
                      className={`item-btn ${outfit[category]?.id === item.id ? 'selected' : ''}`}
                      onClick={() => handleItemSelect(category, item.id)}
                      style={{ borderColor: item.color }}
                    >
                      <span
                        className="item-color-dot"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </button>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="outfit-preview">
          <h3>Outfit Preview</h3>
          {Object.keys(outfit).length === 0 ? (
            <p className="preview-empty">Select items to preview your outfit</p>
          ) : (
            <div className="preview-items">
              {Object.entries(outfit).map(([category, item]) => (
                <div key={category} className="preview-item">
                  <div
                    className="preview-color"
                    style={{ backgroundColor: item.color }}
                  />
                  <div>
                    <p className="preview-category">{category}</p>
                    <p className="preview-name">{item.name}</p>
                    <p className="preview-color-name">{item.color}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <button className="save-outfit-btn" onClick={saveOutfit}>
            Save Outfit
          </button>
        </div>
      </div>

      <div className="saved-outfits-section">
        <h2>Saved Outfits ({savedOutfits.length})</h2>
        {savedOutfits.length === 0 ? (
          <p className="no-saved">No saved outfits yet</p>
        ) : (
          <div className="saved-outfits-grid">
            {savedOutfits.map(savedOutfit => (
              <div key={savedOutfit.id} className="saved-outfit-card">
                <div className="outfit-colors">
                  {Object.values(savedOutfit.items).map((item, idx) => (
                    <div
                      key={idx}
                      className="color-block"
                      style={{ backgroundColor: item.color }}
                      title={item.name}
                    />
                  ))}
                </div>
                <div className="outfit-details">
                  <p className="outfit-date">{savedOutfit.createdAt}</p>
                  <ul className="outfit-items-list">
                    {Object.entries(savedOutfit.items).map(([category, item]) => (
                      <li key={category}>{item.name}</li>
                    ))}
                  </ul>
                  <button
                    className="delete-outfit-btn"
                    onClick={() => deleteOutfit(savedOutfit.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default OutfitBuilder
