# Master Prompt: P-Ratio Chrome Extension - Production Build

## Role & Context
You are an expert Chrome Extension Developer specializing in Manifest V3, modern JavaScript/TypeScript, and exceptional UI/UX design. Build a production-ready Chrome Extension called **"P-Ratio: Vegetarian Protein Analyzer"** that will be published to the Chrome Web Store.

---

## Product Vision

### Core Problem
Vegetarian athletes and bodybuilders waste time manually calculating protein efficiency across different grocery and nutrition websites. They need instant, visual feedback on protein-to-calorie ratios to make informed dietary decisions.

### Solution
A Chrome extension that automatically scans product pages, calculates protein efficiency in real-time, and provides visual, color-coded feedback with zero user effort.

---

## Technical Specifications

### 1. Calculation Logic
```
P-Ratio = (Grams of Protein × 4) / Total Calories × 100
```

**Grading System:**
- 🟢 **Elite** (>30%): `#10b981` (Emerald)
- 🟡 **Good** (20-30%): `#84cc16` (Lime)
- 🟠 **Average** (10-20%): `#f59e0b` (Amber)
- 🔴 **Poor** (<10%): `#ef4444` (Red)
- ⚫ **Non-Veg**: `#6b7280` (Gray) - blocked items

### 2. Architecture Requirements

#### Tech Stack
- **Manifest V3** (latest Chrome Extension API)
- **TypeScript** (strict mode, full type safety)
- **Tailwind CSS** (via CDN for styling)
- **Lucide Icons** (modern, lightweight icons)
- **Chrome Storage API** (sync for settings, local for history)
- **Content Security Policy** compliant

#### Project Structure
```
p-ratio-extension/
├── manifest.json
├── src/
│   ├── background/
│   │   └── service-worker.ts
│   ├── content/
│   │   ├── content.ts
│   │   ├── content.css
│   │   ├── parsers/
│   │   │   ├── base-parser.ts
│   │   │   ├── whole-foods-parser.ts
│   │   │   ├── instacart-parser.ts
│   │   │   ├── myfitnesspal-parser.ts
│   │   │   ├── amazon-fresh-parser.ts
│   │   │   └── generic-parser.ts
│   │   └── ui/
│   │       ├── badge.ts
│   │       └── tooltip.ts
│   ├── popup/
│   │   ├── popup.html
│   │   ├── popup.ts
│   │   ├── popup.css
│   │   └── components/
│   │       ├── stats-card.ts
│   │       ├── history-list.ts
│   │       └── settings-panel.ts
│   ├── options/
│   │   ├── options.html
│   │   ├── options.ts
│   │   └── options.css
│   ├── utils/
│   │   ├── nutrition-calculator.ts
│   │   ├── storage-manager.ts
│   │   ├── site-detector.ts
│   │   └── meat-detector.ts
│   ├── types/
│   │   └── index.ts
│   └── assets/
│       ├── icons/
│       │   ├── icon16.png
│       │   ├── icon48.png
│       │   └── icon128.png
│       └── logo.svg
├── public/
│   └── images/
├── build/
├── dist/
├── package.json
├── tsconfig.json
├── webpack.config.js
├── tailwind.config.js
├── .gitignore
├── README.md
├── CONTRIBUTING.md
├── LICENSE
└── PRIVACY.md
```

---

## Core Features

### Feature 1: Automatic Scanning
**Behavior:**
- Runs automatically on supported sites (Whole Foods, Instacart, MyFitnessPal, Amazon Fresh)
- Scans every 500ms for new product cards (debounced)
- Uses MutationObserver for dynamic content
- Minimal performance impact (<50ms processing time)

**Implementation:**
```typescript
// Example pattern for parsers
interface NutritionData {
  protein: number;
  calories: number;
  productName: string;
  productUrl: string;
}

interface SiteParser {
  canParse(url: string): boolean;
  extractNutrition(element: HTMLElement): NutritionData | null;
  getProductElements(): NodeListOf<HTMLElement>;
}
```

### Feature 2: Visual Indicators
**Badge Design:**
- Small, unobtrusive pill-shaped badge
- Position: Top-right corner of product images
- Contains: P-Ratio score + grade icon
- Smooth fade-in animation (300ms)
- Shadow for visibility on any background
- Accessible (WCAG 2.1 AA compliant)

**Tooltip Design:**
- Appears on hover (desktop) or tap (mobile)
- Shows:
  - Full P-Ratio breakdown
  - Protein grams
  - Calories
  - Grade explanation
  - "Add to tracking" button
- Modern glassmorphism design
- Animated entrance

### Feature 3: Context Menu Integration
**Right-Click Menu:**
- "Analyze Nutrition with P-Ratio" option
- Works on ANY selected text containing nutrition facts
- Regex patterns to extract:
  - "150 cal, 20g protein"
  - "Calories: 150 | Protein: 20g"
  - "Energy 150kcal, Protein 20g"
- Shows result in a modal overlay

### Feature 4: Popup Dashboard
**Sections:**

1. **Today's Stats**
   - Average P-Ratio of scanned items
   - Total items analyzed
   - Best/Worst item of the day
   - Beautiful data visualization (mini charts)

2. **Recent Scans**
   - Scrollable list of last 20 items
   - Each item shows: name, P-Ratio, site, timestamp
   - Click to revisit product page
   - Delete individual items

3. **Settings**
   - Toggle auto-scan on/off
   - Customize P-Ratio thresholds
   - Enable/disable animations
   - Export data as CSV

4. **Quick Actions**
   - "Clear History"
   - "View Full Statistics" (opens options page)
   - "Report a Bug"
   - "Rate Extension"

### Feature 5: Advanced Options Page
**Full Settings Panel:**
- Custom threshold configuration
- Site-specific enable/disable toggles
- Meat keyword customization (for different languages/regions)
- Data export/import functionality
- Theme customization (light/dark mode)
- Privacy controls

### Feature 6: Vegetarian Guardrail
**Meat Detection System:**
```typescript
const MEAT_KEYWORDS = [
  'chicken', 'beef', 'pork', 'turkey', 'lamb', 'duck', 'veal',
  'salmon', 'tuna', 'fish', 'shrimp', 'crab', 'lobster',
  'bacon', 'ham', 'sausage', 'pepperoni', 'chorizo',
  'meat', 'poultry', 'seafood', 'gelatin'
];
```

**Behavior:**
- Case-insensitive matching
- Shows gray badge with "🚫 Non-Vegetarian" label
- Optional: Allow users to add custom keywords
- Optional: API integration for more accurate detection

---

## UI/UX Excellence

### Design Principles
1. **Invisible by Default**: Extension should feel native to each website
2. **Instant Feedback**: All calculations happen in <50ms
3. **Beautiful Simplicity**: Clean, modern aesthetic inspired by Vercel, Linear, and Stripe
4. **Accessibility First**: Keyboard navigation, screen reader support, high contrast mode

### Color Palette
```css
:root {
  --elite: #10b981;
  --good: #84cc16;
  --average: #f59e0b;
  --poor: #ef4444;
  --non-veg: #6b7280;
  --bg-primary: #ffffff;
  --bg-secondary: #f9fafb;
  --text-primary: #111827;
  --text-secondary: #6b7280;
  --border: #e5e7eb;
  --shadow: rgba(0, 0, 0, 0.1);
}

[data-theme="dark"] {
  --bg-primary: #111827;
  --bg-secondary: #1f2937;
  --text-primary: #f9fafb;
  --text-secondary: #9ca3af;
  --border: #374151;
  --shadow: rgba(0, 0, 0, 0.3);
}
```

### Animation Guidelines
- Use `cubic-bezier(0.4, 0, 0.2, 1)` for smooth easing
- Badge entrance: fade + scale from 0.9 to 1
- Tooltip: slide up + fade in
- All animations: 200-300ms duration
- Respect `prefers-reduced-motion`

### Typography
- Font: System UI stack (-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif)
- Popup headings: 600 weight
- Body text: 400 weight
- P-Ratio score: 700 weight, tabular-nums

---

## Performance Optimization

### Requirements
- Bundle size: <500KB total
- Initial load: <100ms
- Per-page scan: <200ms
- Memory usage: <50MB
- No blocking of main thread

### Strategies
1. **Lazy Loading**: Load parsers only when needed
2. **Debouncing**: Scan on scroll/mutation with 500ms debounce
3. **Virtualization**: Only render visible history items
4. **Caching**: Cache parsed results for 5 minutes
5. **Web Workers**: Move heavy regex processing off main thread (if needed)

---

## Data Privacy & Security

### Privacy-First Approach
- **No external servers**: All processing happens locally
- **No tracking**: Zero analytics or user behavior tracking
- **No permissions abuse**: Only request essential permissions
- **Data control**: Users can export/delete all data anytime

### Required Permissions (Manifest)
```json
{
  "permissions": [
    "storage",
    "contextMenus",
    "activeTab"
  ],
  "host_permissions": [
    "*://*.wholefoodsmarket.com/*",
    "*://*.instacart.com/*",
    "*://*.myfitnesspal.com/*",
    "*://*.amazon.com/*"
  ]
}
```

---

## Testing Requirements

### Unit Tests
- Nutrition calculator logic
- P-Ratio grading system
- Meat keyword detection
- Storage operations

### Integration Tests
- Parser accuracy on sample HTML
- Badge injection and removal
- Context menu functionality
- Settings persistence

### Manual Testing Checklist
- [ ] Test on Whole Foods product pages
- [ ] Test on Instacart search results
- [ ] Test on MyFitnessPal food diary
- [ ] Test context menu on random sites
- [ ] Test with screen reader (NVDA/JAWS)
- [ ] Test keyboard navigation
- [ ] Test on different screen sizes
- [ ] Test dark mode
- [ ] Test with extension disabled/enabled
- [ ] Test with multiple tabs open

---

## Error Handling

### Graceful Degradation
```typescript
// Example error handling pattern
try {
  const nutrition = parser.extractNutrition(element);
  if (!nutrition) {
    console.debug('Could not extract nutrition from element');
    return;
  }
  displayBadge(element, nutrition);
} catch (error) {
  console.error('P-Ratio parsing error:', error);
  // Don't show anything to user - fail silently
}
```

### User-Facing Errors
- Show friendly error messages in popup
- Provide "Report Issue" button with auto-filled details
- Log errors to chrome.storage for debugging
- Never crash the host webpage

---

## Publishing Preparation

### Pre-Publishing Checklist

#### 1. Assets Required
- [ ] Extension icons (16x16, 48x48, 128x128) - PNG format
- [ ] Promotional images:
  - Small tile: 440x280
  - Large tile: 920x680
  - Marquee: 1400x560
  - Screenshot: 1280x800 or 640x400 (at least 1, max 5)
- [ ] Logo SVG for popup/options
- [ ] Feature graphic for store listing

#### 2. Documentation
- [ ] **README.md**: Clear setup instructions, features, screenshots
- [ ] **PRIVACY.md**: Detailed privacy policy
- [ ] **CONTRIBUTING.md**: Guidelines for contributors
- [ ] **LICENSE**: MIT or Apache 2.0
- [ ] **CHANGELOG.md**: Version history

#### 3. Store Listing Content
**Title** (max 45 chars):
```
P-Ratio: Vegetarian Protein Analyzer
```

**Summary** (max 132 chars):
```
Instantly see protein efficiency on grocery sites. Perfect for vegetarian athletes and bodybuilders.
```

**Description** (detailed, max 16,000 chars):
```markdown
# Make Smarter Protein Choices Instantly

P-Ratio helps vegetarian athletes and bodybuilders make better dietary decisions by automatically calculating and displaying the protein efficiency of food items across popular grocery and nutrition websites.

## 🎯 What is P-Ratio?

P-Ratio (Protein Efficiency Ratio) tells you how much of a food's calories come from protein:

**P-Ratio = (Protein Grams × 4) / Total Calories × 100**

- 🟢 Elite (>30%): Seitan, Soy Chunks, Egg Whites
- 🟡 Good (20-30%): Greek Yogurt, Cottage Cheese, Lentils
- 🟠 Average (10-20%): Quinoa, Chickpeas, Oats
- 🔴 Poor (<10%): Rice, Pasta, Most Snacks

## ✨ Features

### Automatic Scanning
Browse Whole Foods, Instacart, MyFitnessPal, or Amazon Fresh normally. P-Ratio automatically highlights items with color-coded badges showing protein efficiency.

### Works Anywhere
Right-click any nutrition label on ANY website and select "Analyze with P-Ratio" to instantly calculate protein efficiency.

### Track Your Progress
Beautiful dashboard shows your daily average P-Ratio, scan history, and personalized insights.

### Vegetarian-First
Automatically flags non-vegetarian items so you never accidentally analyze meat products.

### Privacy-Focused
100% local processing. No data sent to external servers. No tracking. No analytics.

## 🚀 Supported Websites

- Whole Foods Market
- Instacart
- MyFitnessPal
- Amazon Fresh
- Any website (via context menu)

## 🔒 Privacy & Permissions

P-Ratio only requests permissions to:
- Read nutrition data on grocery websites
- Store your scan history locally
- Add a context menu item

We never collect, transmit, or sell your data. Ever.

## 💪 Perfect For

- Vegetarian bodybuilders
- Plant-based athletes
- Fitness enthusiasts tracking macros
- Anyone optimizing protein intake
- Health-conscious shoppers

## 🎨 Beautiful Design

Modern, minimal interface that feels native to every website. Dark mode supported. Fully accessible.

## 🆓 Free & Open Source

P-Ratio is completely free and open source. Contribute on GitHub: [link]

## 📧 Support

Questions? Feedback? Contact us at [your-email]

---

Made with 💚 for the vegetarian fitness community
```

**Category**: Shopping, Health & Fitness, or Productivity

**Language**: English (add more as needed)

#### 4. Developer Account Setup
- [ ] Create Google Developer Account ($5 one-time fee)
- [ ] Set up payment profile (for potential paid features later)
- [ ] Verify email and identity

#### 5. Code Quality
- [ ] Run linter (ESLint) - zero errors
- [ ] Run TypeScript compiler - zero errors
- [ ] Run tests - 100% pass
- [ ] Bundle optimization - minimize size
- [ ] Remove console.logs in production
- [ ] Add source maps for debugging

#### 6. Manifest.json Final Check
```json
{
  "manifest_version": 3,
  "name": "P-Ratio: Vegetarian Protein Analyzer",
  "version": "1.0.0",
  "description": "Instantly see protein efficiency on grocery sites. Perfect for vegetarian athletes.",
  "author": "Your Name",
  "icons": {
    "16": "assets/icons/icon16.png",
    "48": "assets/icons/icon48.png",
    "128": "assets/icons/icon128.png"
  },
  "action": {
    "default_popup": "popup.html",
    "default_icon": "assets/icons/icon48.png"
  },
  "background": {
    "service_worker": "background.js"
  },
  "content_scripts": [
    {
      "matches": [
        "*://*.wholefoodsmarket.com/*",
        "*://*.instacart.com/*",
        "*://*.myfitnesspal.com/*",
        "*://*.amazon.com/*"
      ],
      "js": ["content.js"],
      "css": ["content.css"],
      "run_at": "document_idle"
    }
  ],
  "permissions": [
    "storage",
    "contextMenus",
    "activeTab"
  ],
  "host_permissions": [
    "*://*.wholefoodsmarket.com/*",
    "*://*.instacart.com/*",
    "*://*.myfitnesspal.com/*",
    "*://*.amazon.com/*"
  ],
  "options_page": "options.html",
  "content_security_policy": {
    "extension_pages": "script-src 'self'; object-src 'self'"
  }
}
```

---

## Publishing Guide: Step-by-Step

### Step 1: Create Developer Account
1. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/)
2. Sign in with Google account
3. Pay $5 one-time developer fee
4. Accept terms of service

### Step 2: Prepare Package
```bash
# Build production version
npm run build

# Create zip file
cd dist
zip -r ../p-ratio-v1.0.0.zip .
cd ..
```

### Step 3: Upload Extension
1. Click "New Item" in dashboard
2. Upload `p-ratio-v1.0.0.zip`
3. Wait for automatic analysis to complete

### Step 4: Complete Store Listing
1. **Store Listing Tab**:
   - Add description (use template above)
   - Upload promotional images
   - Upload screenshots (show it in action)
   - Add category and language

2. **Privacy Tab**:
   - Upload privacy policy (PRIVACY.md)
   - Declare data usage (select "Does not collect data")
   - Justify permissions

3. **Pricing & Distribution**:
   - Select "Free"
   - Choose countries (start with US, expand later)
   - Select visibility (Public)

### Step 5: Submit for Review
1. Review all information
2. Click "Submit for Review"
3. Wait 1-3 days for Google review
4. Respond to any questions from reviewers

### Step 6: Post-Launch
1. Monitor reviews and ratings
2. Respond to user feedback
3. Track crash reports in dashboard
4. Plan version 1.1 with user-requested features

---

## Version Roadmap

### v1.0.0 (Initial Release)
- Core P-Ratio calculation
- Support for 4 major sites
- Basic popup dashboard
- Context menu integration

### v1.1.0 (Community Feedback)
- Additional site support (Trader Joe's, Kroger)
- Export to CSV functionality
- Comparison mode (compare multiple items)
- Keyboard shortcuts

### v1.2.0 (Power Features)
- Weekly/monthly analytics
- Goal tracking (protein targets)
- Recipe analyzer (paste ingredients)
- Browser sync across devices

### v2.0.0 (AI Enhancement)
- AI-powered meal suggestions
- Automatic meal planning
- Nutrition label OCR (scan images)
- Community recipe sharing

---

## Code Standards

### TypeScript Configuration
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "lib": ["ES2020", "DOM"],
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "outDir": "./dist"
  }
}
```

### ESLint Rules
- Enforce semicolons
- 2-space indentation
- Single quotes for strings
- No console.log in production
- Prefer const over let
- Arrow functions for callbacks

### Git Commit Conventions
```
feat: Add MyFitnessPal parser
fix: Badge positioning on mobile
docs: Update README with examples
style: Format code with Prettier
refactor: Optimize nutrition calculator
test: Add parser unit tests
chore: Update dependencies
```

---

## Success Metrics

### Launch Goals (First Month)
- [ ] 1,000+ installs
- [ ] 4.5+ star rating
- [ ] <1% uninstall rate
- [ ] 50+ GitHub stars
- [ ] 10+ contributors

### Key Performance Indicators
- Daily Active Users (DAU)
- Items scanned per user
- Average P-Ratio of scanned items
- User retention (7-day, 30-day)
- Feature usage analytics (if enabled by user)

---

## Implementation Instructions for Cursor

### Build Command
```
Create a complete Chrome Extension following this specification:

1. Initialize project with TypeScript + Webpack
2. Set up folder structure exactly as specified
3. Implement all core features with production-quality code
4. Create beautiful, modern UI using Tailwind CSS
5. Add comprehensive error handling
6. Include all required documentation files
7. Ensure accessibility compliance (WCAG 2.1 AA)
8. Optimize for performance (<500KB bundle)
9. Add helpful code comments
10. Make it ready for Chrome Web Store submission

Prioritize:
- Type safety (full TypeScript coverage)
- Clean, maintainable code
- Excellent user experience
- Privacy and security
- Performance optimization

Generate ALL files needed for a production release.
```

---

## Additional Resources

### Design Inspiration
- Grammarly Extension (unobtrusive badges)
- Honey Extension (clean popup UI)
- Dark Reader (excellent options page)
- React DevTools (professional developer UX)

### Technical References
- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [Manifest V3 Migration](https://developer.chrome.com/docs/extensions/mv3/intro/)
- [Chrome Web Store Policies](https://developer.chrome.com/docs/webstore/program-policies/)
- [Extension Best Practices](https://developer.chrome.com/docs/extensions/mv3/devguide/)

### Community
- Reddit: r/chrome_extensions
- Stack Overflow: [chrome-extension] tag
- Discord: Chrome Extensions Server
- GitHub: Awesome Chrome Extensions list

---

## Questions to Consider

Before starting development, think about:

1. **Multi-language Support**: Will you support non-English sites/users?
2. **Mobile Support**: Chrome on Android doesn't support extensions (yet), but plan for future?
3. **Monetization**: Will you keep it 100% free or add premium features later?
4. **API Integration**: Future integration with nutrition APIs (USDA, Nutritionix)?
5. **Social Features**: Allow users to share favorite high-protein items?

---

## Final Notes

This extension has the potential to help thousands of vegetarian athletes make better dietary choices. Focus on:

1. **User Experience First**: Every feature should feel effortless
2. **Privacy Always**: Never compromise on data privacy
3. **Community-Driven**: Listen to users, iterate quickly
4. **Open Source**: Build in public, accept contributions
5. **Long-term Vision**: Start simple, expand thoughtfully

Build something you'd be proud to use every day. Good luck! 🚀💪🥗
