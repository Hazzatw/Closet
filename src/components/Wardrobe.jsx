import React, { useState } from 'react'
import './Wardrobe.css'

function Wardrobe({ items, onDelete }) {
  const [filter, setFilter] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false)

  const categories = ['all', ...new Set(items.map(item => item.category))]

  let filtered = filter === 'all' ? items : items.filter(item => item.category === filter)

  if (showOnlyFavorites) {
    filtered = filtered.filter(item => item.isFavorite)
  }

  filtered = filtered.sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name)
    if (sortBy === 'category') return a.category.localeCompare(b.category)
    if (sortBy === 'color') return a.color.localeCompare(b.color)
    return 0
  })

  return (
    <div className="wardrobe">
      <div className="wardrobe-controls">
        <div className="filter-group">
          <label>Category:</label>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Sort by:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="name">Name</option>
            <option value="category">Category</option>
            <option value="color">Color</option>
          </select>
        </div>

        <div className="filter-group checkbox">
          <input
            type="checkbox"
            id="favorites-only"
            checked={showOnlyFavorites}
            onChange={(e) => setShowOnlyFavorites(e.target.checked)}
          />
          <label htmlFor="favorites-only">Favorites only</label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>No items in your wardrobe yet. Add some to get started!</p>
        </div>
      ) : (
        <div className="wardrobe-grid">
          {filtered.map(item => (
            <div key={item.id} className="wardrobe-card">
              <div className="card-image">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="item-image" />
                ) : item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="item-image" />
                ) : (
                  <div
                    className="color-background"
                    style={{ backgroundColor: item.color }}
                  >
                    <span className="color-label">{item.color}</span>
                  </div>
                )}
                {item.isFavorite && <div className="favorite-star">⭐</div>}
              </div>
              <div className="card-content">
                <h3>{item.name}</h3>
                <p className="category">{item.category}</p>
                <p className="brand">{item.brand}</p>
                {item.size && <p className="size">Size: {item.size}</p>}
                {item.notes && <p className="notes">{item.notes}</p>}
                <button
                  className="delete-btn"
                  onClick={() => onDelete(item.id)}
                  aria-label="Delete item"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Wardrobe
