# Development Workflow - P-Ratio Extension

## How Changes Work

### Current Setup (No CI/CD)
- **Local development only** - no automated builds or deployments
- **Manual rebuild required** after code changes
- **Manual extension reload** in Chrome after rebuild

## Development Workflow

### Option 1: Manual Build (Current)

1. **Make code changes** in `src/` folder
2. **Rebuild extension:**
   ```bash
   npm run build
   ```
3. **Reload extension in Chrome:**
   - Go to `chrome://extensions/`
   - Find "P-Ratio" extension
   - Click the **reload icon** (circular arrow) 🔄
4. **Refresh the webpage** you're testing on (F5)

### Option 2: Watch Mode (Recommended for Development)

For active development, use watch mode so it auto-rebuilds:

1. **Start watch mode:**
   ```bash
   npm run dev
   ```
   This watches for file changes and auto-rebuilds

2. **Make code changes** - webpack will auto-rebuild

3. **Reload extension in Chrome** (still manual):
   - Go to `chrome://extensions/`
   - Click reload on P-Ratio extension
   - Or use keyboard shortcut: `Cmd+R` (Mac) / `Ctrl+R` (Windows)

4. **Refresh the webpage** (F5)

## When to Reinstall Packages

**Only reinstall if:**
- ✅ `package.json` changed (new dependencies added)
- ✅ `node_modules` is corrupted
- ✅ First time setup

**Don't reinstall if:**
- ❌ Just making code changes
- ❌ Only TypeScript/JavaScript files changed
- ❌ Only CSS/HTML files changed

## Quick Commands

```bash
# Build once (production)
npm run build

# Build in watch mode (development)
npm run dev

# Type check only
npm run type-check

# Clean build folder
npm run clean
```

## Extension Reload Shortcuts

**Chrome Extensions Page:**
- `chrome://extensions/` or `chrome://extensions`
- Enable "Developer mode" (top-right toggle)
- Click reload icon on extension card

**Keyboard Shortcut (if extension page is focused):**
- `Cmd+R` (Mac) / `Ctrl+R` (Windows) - reloads the page
- But you still need to click the reload button on the extension card

## Testing Workflow

1. **Start watch mode:**
   ```bash
   npm run dev
   ```

2. **Make code changes** in `src/`

3. **Wait for webpack to finish** (check terminal)

4. **Reload extension:**
   - `chrome://extensions/` → Click reload on P-Ratio

5. **Refresh test page:**
   - Go to Instacart/Whole Foods page
   - Press F5 to refresh

6. **Check console:**
   - F12 → Console tab
   - Look for `[P-Ratio]` messages

## Troubleshooting

### Changes Not Appearing?

1. **Check webpack finished:**
   - Terminal should show "compiled successfully"
   - If errors, fix them first

2. **Reload extension:**
   - Must click reload button in `chrome://extensions/`
   - Just refreshing the webpage isn't enough

3. **Hard refresh webpage:**
   - `Cmd+Shift+R` (Mac) / `Ctrl+Shift+R` (Windows)
   - Clears cache

4. **Check dist/ folder:**
   ```bash
   ls -la dist/
   ```
   - Should have updated `.js` files with recent timestamps

### Extension Won't Reload?

- Check for errors in `chrome://extensions/`
- Try removing and re-adding the extension
- Check browser console for errors

## Future: Auto-Reload Extension (Advanced)

You could set up auto-reload with a Chrome extension like "Extensions Reloader" or write a script, but for now, manual reload is fine.

## Summary

**For each code change:**
1. `npm run build` (or `npm run dev` for watch mode)
2. Reload extension in `chrome://extensions/`
3. Refresh test webpage
4. Test!

**No need to:**
- Reinstall packages (unless package.json changed)
- Restart anything
- Clear caches (usually)
