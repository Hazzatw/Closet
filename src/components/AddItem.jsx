import React, { useState } from 'react'
import './AddItem.css'

const COLORS = [
  '#000000', '#FFFFFF', '#808080', '#FF0000', '#00FF00', '#0000FF',
  '#FFFF00', '#FFA500', '#FFC0CB', '#800080', '#FFC0CB', '#A52A2A',
  '#008080', '#FFD700', '#D3D3D3', '#00CED1'
]

const CATEGORIES = ['tops', 'bottoms', 'dresses', 'outerwear', 'shoes', 'accessories']

function AddItem({ onAdd }) {
  const [formData, setFormData] = useState({
    name: '',
    category: 'tops',
    color: '#000000',
    brand: '',
    size: '',
    notes: ''
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (formData.name.trim()) {
      onAdd(formData)
      setFormData({
        name: '',
        category: 'tops',
        color: '#000000',
        brand: '',
        size: '',
        notes: ''
      })
    }
  }

  return (
    <div className="add-item">
      <div className="form-container">
        <h2>Add New Item</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Item Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Blue Jeans"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Category *</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="color">Color *</label>
              <div className="color-picker-wrapper">
                <select
                  id="color"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                >
                  {COLORS.map(color => (
                    <option key={color} value={color} style={{ backgroundColor: color }}>
                      {color}
                    </option>
                  ))}
                </select>
                <div
                  className="color-preview"
                  style={{ backgroundColor: formData.color }}
                />
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="brand">Brand</label>
              <input
                type="text"
                id="brand"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                placeholder="e.g., Nike"
              />
            </div>

            <div className="form-group">
              <label htmlFor="size">Size</label>
              <input
                type="text"
                id="size"
                name="size"
                value={formData.size}
                onChange={handleChange}
                placeholder="e.g., M, 10, etc."
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Any additional notes..."
              rows="4"
            />
          </div>

          <button type="submit" className="submit-btn">Add Item</button>
        </form>
      </div>

      <div className="preview">
        <h3>Preview</h3>
        <div className="preview-card">
          <div
            className="preview-image"
            style={{ backgroundColor: formData.color }}
          >
            <span>{formData.color}</span>
          </div>
          <div className="preview-content">
            <h4>{formData.name || 'Item Name'}</h4>
            <p>{(formData.category.charAt(0).toUpperCase() + formData.category.slice(1))}</p>
            {formData.brand && <p className="brand">{formData.brand}</p>}
            {formData.size && <p className="size">Size: {formData.size}</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AddItem
