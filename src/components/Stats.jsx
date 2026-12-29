import React from 'react'
import './Stats.css'

function Stats({ items }) {
  const totalItems = items.length
  const totalFavorites = items.filter(item => item.isFavorite).length
  
  const categoryBreakdown = items.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1
    return acc
  }, {})

  const colorBreakdown = items.reduce((acc, item) => {
    acc[item.color] = (acc[item.color] || 0) + 1
    return acc
  }, {})

  const topCategory = Object.entries(categoryBreakdown).sort((a, b) => b[1] - a[1])[0]
  const topColor = Object.entries(colorBreakdown).sort((a, b) => b[1] - a[1])[0]

  const withImages = items.filter(item => item.image).length
  const withBrand = items.filter(item => item.brand).length

  return (
    <div className="stats">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{totalItems}</div>
          <div className="stat-label">Total Items</div>
        </div>

        <div className="stat-card">
          <div className="stat-value">{totalFavorites}</div>
          <div className="stat-label">Favorites</div>
        </div>

        <div className="stat-card">
          <div className="stat-value">{withImages}</div>
          <div className="stat-label">Items with Photos</div>
        </div>

        <div className="stat-card">
          <div className="stat-value">{withBrand}</div>
          <div className="stat-label">Items with Brands</div>
        </div>
      </div>

      <div className="breakdown-container">
        <div className="breakdown-section">
          <h3>By Category</h3>
          <div className="breakdown-list">
            {Object.entries(categoryBreakdown)
              .sort((a, b) => b[1] - a[1])
              .map(([category, count]) => (
                <div key={category} className="breakdown-item">
                  <span className="item-label">
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </span>
                  <div className="item-bar">
                    <div
                      className="bar-fill"
                      style={{ width: `${(count / totalItems) * 100}%` }}
                    />
                  </div>
                  <span className="item-count">{count}</span>
                </div>
              ))}
          </div>
        </div>

        <div className="breakdown-section">
          <h3>By Color</h3>
          <div className="breakdown-list">
            {Object.entries(colorBreakdown)
              .sort((a, b) => b[1] - a[1])
              .map(([color, count]) => (
                <div key={color} className="breakdown-item">
                  <div
                    className="color-dot"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                  <span className="item-label">{color}</span>
                  <div className="item-bar">
                    <div
                      className="bar-fill"
                      style={{ width: `${(count / totalItems) * 100}%`, backgroundColor: color }}
                    />
                  </div>
                  <span className="item-count">{count}</span>
                </div>
              ))}
          </div>
        </div>
      </div>

      {topCategory && (
        <div className="top-items">
          <div className="top-item-card">
            <h4>Most Common Category</h4>
            <p className="category-name">
              {topCategory[0].charAt(0).toUpperCase() + topCategory[0].slice(1)}
            </p>
            <p className="category-count">{topCategory[1]} items</p>
          </div>

          {topColor && (
            <div className="top-item-card">
              <h4>Most Common Color</h4>
              <div className="color-swatch" style={{ backgroundColor: topColor[0] }} />
              <p className="color-name">{topColor[0]}</p>
              <p className="color-count">{topColor[1]} items</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Stats
