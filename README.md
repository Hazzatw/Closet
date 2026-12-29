# Digital Wardrobe 👗

A React web app to manage and organize your clothing items and create outfits. All data is stored locally in your browser using localStorage.

## Features

- **Manage Wardrobe**: Add, view, and delete clothing items
- **Organize by Category**: Tops, bottoms, dresses, outerwear, shoes, and accessories
- **Filter & Sort**: Filter by category or sort by name, category, or color
- **Build Outfits**: Mix and match items to create outfit combinations
- **Save Outfits**: Store your favorite outfit combinations
- **Local Storage**: All data persists in your browser (no backend needed)

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/Hazzatw/Closet.git
cd Closet

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

## Building & Deployment

### Build for Production
```bash
npm run build
```

This creates an optimized build in the `dist/` folder.

### Deploy to GitHub Pages
```bash
npm run deploy
```

This builds the app and deploys it to GitHub Pages. The site will be available at `https://Hazzatw.github.io/Closet/`

## Project Structure

```
src/
├── components/
│   ├── Wardrobe.jsx         # View and manage wardrobe items
│   ├── Wardrobe.css
│   ├── AddItem.jsx          # Form to add new items
│   ├── AddItem.css
│   ├── OutfitBuilder.jsx    # Build and save outfits
│   └── OutfitBuilder.css
├── App.jsx                  # Main app component
├── App.css
├── main.jsx                 # Entry point
└── index.css                # Global styles

index.html                   # HTML template
vite.config.js               # Vite configuration
package.json                 # Dependencies and scripts
```

## Technology Stack

- **React 19** - UI framework
- **Vite** - Build tool and dev server
- **CSS3** - Styling
- **LocalStorage** - Data persistence

## Browser Support

Works on all modern browsers that support:
- ES6+ JavaScript
- LocalStorage API
- CSS Grid and Flexbox

## Future Enhancements

- Image upload for items
- Color palette suggestions for outfit combinations
- Weather-based outfit recommendations
- Export/import wardrobe data
- Mobile app version

## License

ISC License

## Author

Harry Walmsley
✓ Firebase secrets configured
✓ Lambda API configured
✓ S3 image uploads enabled
✓ API Gateway CORS configured
