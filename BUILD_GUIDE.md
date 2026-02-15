# Build & Deployment Guide

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Create Icon Assets

You need to create 3 icon files in `src/assets/icons/`:
- `icon16.png` (16x16 pixels)
- `icon48.png` (48x48 pixels)
- `icon128.png` (128x128 pixels)

**Quick Option - Use Placeholder Generator:**

You can use an online tool or create simple colored squares temporarily:

1. Go to https://www.favicon-generator.org/ or use Canva
2. Create a simple design with:
   - Green/lime gradient background (#10b981 to #84cc16)
   - White "P" letter or protein icon
3. Download and resize to required sizes
4. Place in `src/assets/icons/`

**Or use ImageMagick to create temporary placeholders:**

```bash
# Create temporary green square icons (replace with real icons later)
convert -size 16x16 xc:#10b981 src/assets/icons/icon16.png
convert -size 48x48 xc:#10b981 src/assets/icons/icon48.png
convert -size 128x128 xc:#10b981 src/assets/icons/icon128.png
```

### 3. Build the Extension

```bash
npm run build
```

This creates a `dist/` folder with the compiled extension.

### 4. Load in Chrome for Testing

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top-right)
3. Click "Load unpacked"
4. Select the `dist/` folder
5. The extension should appear in your extensions list

### 5. Test the Extension

- Visit a supported website (Whole Foods, Instacart, etc.)
- Products should show P-Ratio badges
- Click the extension icon to see the popup dashboard
- Right-click extension icon → Options to see settings page

## Building for Production

### Create Distribution Package

```bash
# Build production version
npm run build

# Create zip file for Chrome Web Store
cd dist
zip -r ../p-ratio-v1.0.0.zip .
cd ..
```

The `p-ratio-v1.0.0.zip` file is ready for Chrome Web Store submission.

## Troubleshooting

### Build Errors

**"Module not found"**
```bash
npm install
```

**"TypeScript errors"**
```bash
npm run type-check
# Fix any errors shown
```

**"Webpack compilation failed"**
- Check that all files exist
- Verify imports are correct
- Clear and rebuild: `rm -rf dist && npm run build`

### Extension Not Loading

**"Manifest file is missing or unreadable"**
- Ensure `manifest.json` is in `dist/` folder
- Check JSON syntax is valid

**"Could not load icon"**
- Verify icons exist in `dist/assets/icons/`
- Check icon paths in `manifest.json`

**"Background service worker error"**
- Open Chrome DevTools → Extensions → Service Worker
- Check console for errors
- Verify all imports are correct

## Next Steps

1. ✅ Build extension
2. ✅ Test locally
3. ✅ Create proper icons (replace placeholders)
4. ✅ Test on all supported websites
5. ✅ Create promotional images for Chrome Web Store
6. ✅ Submit to Chrome Web Store

See `quick-start-guide.md` for detailed publishing instructions.
