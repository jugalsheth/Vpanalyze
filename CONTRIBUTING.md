# Contributing to P-Ratio Extension

Thank you for your interest in contributing! 🎉

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/p-ratio-extension.git`
3. Install dependencies: `npm install`
4. Create a branch: `git checkout -b feature/your-feature-name`

## Development Setup

```bash
# Install dependencies
npm install

# Build in watch mode
npm run dev

# Type check
npm run type-check

# Build for production
npm run build
```

## Code Style

- Use TypeScript with strict mode
- Follow existing code style (2 spaces, single quotes)
- Add comments for complex logic
- Keep functions small and focused

## Adding a New Site Parser

1. Create a new parser in `src/content/parsers/`
2. Extend `BaseParser` class
3. Implement required methods:
   - `canParse(url: string)`
   - `extractNutrition(element: HTMLElement)`
   - `getProductElements()`
   - `getSiteName()`
4. Add parser to `content.ts` imports
5. Test on the actual website

## Submitting Changes

1. Write clear commit messages
2. Test your changes thoroughly
3. Update documentation if needed
4. Submit a pull request with description

## Reporting Bugs

Use GitHub Issues with:
- Clear description
- Steps to reproduce
- Expected vs actual behavior
- Browser/OS version

## Feature Requests

Open an issue with:
- Use case description
- Proposed solution
- Benefits to users

## Questions?

Open an issue or email: your-email@example.com

Thanks for helping make P-Ratio better! 💪
