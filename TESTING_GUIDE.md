# Testing Guide - P-Ratio Extension

## Step 1: Load Extension in Chrome

1. **Open Chrome Extensions Page**
   - Go to: `chrome://extensions/`
   - Or: Menu (⋮) → Extensions → Manage Extensions

2. **Enable Developer Mode**
   - Toggle "Developer mode" switch (top-right corner)

3. **Load the Extension**
   - Click "Load unpacked" button
   - Navigate to: `/Users/jugalsheth/Desktop/VegPanalyze/dist`
   - Click "Select" or "Open"

4. **Verify Installation**
   - You should see "P-Ratio: Vegetarian Protein Analyzer" in your extensions list
   - The extension icon should appear in Chrome toolbar (if not, click puzzle icon to pin it)

## Step 2: Test Core Features

### Test 1: Popup Dashboard
- Click the extension icon in Chrome toolbar
- Should show:
  - Header with "P-Ratio" title
  - Today's Stats section
  - Recent Scans section (empty initially)
  - Quick Actions buttons

### Test 2: Settings Page
- Right-click extension icon → "Options"
- Or: Click "Settings" button in popup
- Should show full settings page with:
  - General settings (auto-scan, animations, theme)
  - P-Ratio thresholds
  - Enabled websites
  - Meat keywords
  - Data management

### Test 3: Context Menu
- Go to any webpage
- Select text containing nutrition info (e.g., "150 calories, 20g protein")
- Right-click → "Analyze Nutrition with P-Ratio"
- Should show analysis result

### Test 4: Content Script (On Supported Sites)

**Test on Whole Foods:**
1. Visit: https://www.wholefoodsmarket.com
2. Navigate to a product page
3. Extension should automatically scan and show badges
4. Hover over badge to see tooltip

**Test on Instacart:**
1. Visit: https://www.instacart.com
2. Search for a product
3. Check if badges appear on product cards

**Note:** If badges don't appear, it might be because:
- The website structure changed
- Parser needs adjustment for that specific page
- Product doesn't have visible nutrition info

## Step 3: Create Icons (Required Before Publishing)

The extension will work without icons, but Chrome Web Store requires them.

### Quick Option: Use Online Tool

1. Go to: https://www.favicon-generator.org/
2. Upload a 128x128 image or create one
3. Download all sizes
4. Place in: `src/assets/icons/`
   - `icon16.png`
   - `icon48.png`
   - `icon128.png`
5. Rebuild: `npm run build`

### Or Use Canva (Recommended)

1. Go to: https://canva.com
2. Create 128x128 design
3. Use green gradient (#10b981 to #84cc16)
4. Add white "P" letter or protein icon
5. Export as PNG
6. Resize to 16x16, 48x48, 128x128
7. Save to `src/assets/icons/`
8. Rebuild: `npm run build`

## Step 4: Test All Features

### Checklist:
- [ ] Extension loads without errors
- [ ] Popup dashboard opens
- [ ] Settings page opens
- [ ] Context menu works
- [ ] Auto-scan works (on supported sites)
- [ ] Badges appear on products
- [ ] Tooltips show on hover
- [ ] History saves scans
- [ ] Stats calculate correctly
- [ ] Export CSV works
- [ ] Clear history works
- [ ] Settings save correctly

## Troubleshooting

### Extension Won't Load
- Check `dist/manifest.json` exists
- Verify all files in `dist/` folder
- Check Chrome console for errors (Extensions → Details → Inspect views)

### Badges Not Showing
- Open browser console (F12)
- Check for errors in Console tab
- Verify content script is running
- Check if website is in supported list

### Popup Not Working
- Right-click extension icon → Inspect popup
- Check console for errors
- Verify `popup.html` and `popup.js` exist in `dist/`

### Settings Not Saving
- Check Chrome storage: Extensions → Details → Inspect views → Application → Storage
- Verify service worker is running

## Next Steps After Testing

Once everything works:
1. ✅ Create proper icons
2. ✅ Test on all supported websites
3. ✅ Create promotional images
4. ✅ Submit to Chrome Web Store

See `DEPLOYMENT_GUIDE.md` for publishing instructions.
