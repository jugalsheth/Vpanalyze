# P-Ratio: Vegetarian Protein Analyzer

[![Version](https://img.shields.io/badge/version-1.0.0-blue)](https://github.com/jugalsheth/Vpanalyze)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

> Instantly see protein efficiency on grocery sites. Perfect for vegetarian athletes and bodybuilders.

A Chrome extension that shows **P-Ratio** badges on product pages—so you can spot high-protein, calorie-efficient foods at a glance while shopping on Instacart, Whole Foods, Amazon Fresh, and MyFitnessPal.

---

## What is P-Ratio?

**P-Ratio** (Protein Efficiency Ratio) = how much of a food's calories come from protein:

```
P-Ratio = (Protein × 4) / Calories × 100
```

| Grade | Range | Examples |
|-------|-------|----------|
| Elite | 30%+ | Seitan, egg whites, soy chunks |
| Good | 20–30% | Greek yogurt, lentils, cottage cheese |
| Average | 10–20% | Quinoa, chickpeas, oats |
| Poor | &lt;10% | Rice, pasta, most snacks |

---

## Features

- **Automatic scanning** — Works on Whole Foods, Instacart, MyFitnessPal, Amazon Fresh
- **Color-coded badges** — Elite / Good / Average / Poor at a glance
- **Burn It** — See calories and how much run/weights to burn them (MET-based, optional weight in settings)
- **Daily stats** — Track average P-Ratio, protein intake, scan history in the popup
- **Vegetarian guardrail** — Flags non-vegetarian products by name and ingredients
- **Modal support** — Analyzes products opened in overlays, not just full pages
- **100% local** — No data collection, no tracking, no external servers

---

## Installation

### Chrome Web Store
*Coming soon*

### For developers

```bash
git clone https://github.com/jugalsheth/Vpanalyze
cd VegPanalyze

npm install
npm run build
```

Then load the extension:
1. Open `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `dist/` folder

---

## How it works

1. Browse Instacart, Whole Foods, or other supported sites
2. P-Ratio badges appear on product images
3. Click a badge to expand and see "Burn it" (calories, run/weights equivalents)
4. View your daily stats and history in the popup

---

## Development

### Scripts

| Command | Description |
|---------|-------------|
| `npm run build` | Build for production |
| `npm run dev` | Build in watch mode |
| `npm run pack` | Build and create zip for Chrome Web Store |
| `npm run test` | Run unit tests |
| `npm run lint` | Run ESLint |
| `npm run type-check` | Type check only |

### Project structure

```
VegPanalyze/
├── src/
│   ├── background/     # Service worker
│   ├── content/        # Content scripts, parsers (Instacart, Whole Foods, etc.)
│   ├── popup/          # Dashboard popup
│   ├── options/        # Settings page
│   ├── utils/          # Nutrition calculator, meat detector, storage
│   └── types/          # TypeScript types
├── store-assets/       # Chrome Web Store listing images
├── dist/               # Built extension (generated)
└── package.json
```

### Quality

- **Tests**: Vitest — `npm run test`
- **Linting**: ESLint — `npm run lint`
- **Type safety**: Strict TypeScript
- **Debug**: Set `window.__PRATIO_DEBUG = true` in DevTools to enable verbose logs

---

## Supported sites

- Whole Foods Market
- Instacart
- MyFitnessPal
- Amazon Fresh

---

## Privacy

**P-Ratio does not collect, transmit, or store any personal data.**  
All processing happens locally. See [PRIVACY-POLICY.md](PRIVACY-POLICY.md) for details.

---

## Tech stack

- TypeScript
- Webpack
- Chrome Extension Manifest V3
- Chrome Storage API

---

## License

MIT © [VegPanalyze](https://github.com/jugalsheth/Vpanalyze)

---

Built with 💚 for the vegetarian fitness community.  
Made with TypeScript, Webpack, and lots of protein! 💪🥗
