import { SiteParser, NutritionData } from '../../types';

/**
 * Base parser class with common functionality
 */
export abstract class BaseParser implements SiteParser {
  abstract canParse(url: string): boolean;
  abstract extractNutrition(element: HTMLElement): NutritionData | null;
  abstract getProductElements(): NodeListOf<HTMLElement>;
  abstract getSiteName(): string;

  /**
   * Extract number from text (handles various formats)
   */
  protected extractNumber(text: string): number {
    if (!text) return 0;
    // Remove non-numeric characters except decimal point
    const cleaned = text.replace(/[^\d.]/g, '');
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
  }

  /**
   * Extract calories from text
   */
  protected extractCalories(text: string): number {
    // Look for patterns like "150 cal", "150 calories", "150kcal"
    const patterns = [
      /(\d+)\s*(?:cal|calories|kcal)/i,
      /cal(?:ories)?[:\s]*(\d+)/i,
      /energy[:\s]*(\d+)/i,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        return this.extractNumber(match[1] || match[0]);
      }
    }

    return this.extractNumber(text);
  }

  /**
   * Extract protein from text
   */
  protected extractProtein(text: string): number {
    // Look for patterns like "20g protein", "protein: 20g", "20 g"
    const patterns = [
      /protein[:\s]*(\d+(?:\.\d+)?)\s*g/i,
      /(\d+(?:\.\d+)?)\s*g\s*protein/i,
      /(\d+(?:\.\d+)?)\s*grams?\s*protein/i,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        return this.extractNumber(match[1]);
      }
    }

    return this.extractNumber(text);
  }

  /**
   * Get product URL from element
   */
  protected getProductUrl(element: HTMLElement): string {
    // Try to find a link in the element or its parents
    const link = element.closest('a') || element.querySelector('a');
    if (link instanceof HTMLAnchorElement) {
      return link.href || window.location.href;
    }
    return window.location.href;
  }

  /**
   * Get product name from element
   */
  protected getProductName(element: HTMLElement): string {
    // Try common selectors for product names
    const selectors = [
      '[data-testid*="product"]',
      '[class*="product-name"]',
      '[class*="product-title"]',
      'h1, h2, h3',
      '.title',
      '[itemprop="name"]',
    ];

    for (const selector of selectors) {
      const found = element.querySelector(selector);
      if (found && found.textContent) {
        return found.textContent.trim();
      }
    }

    // Fallback to alt text or title
    const img = element.querySelector('img');
    if (img?.alt) {
      return img.alt.trim();
    }

    return 'Unknown Product';
  }
}
