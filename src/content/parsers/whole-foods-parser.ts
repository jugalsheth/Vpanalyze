import { BaseParser } from './base-parser';
import { NutritionData } from '../../types';

/**
 * Parser for Whole Foods Market website
 */
export class WholeFoodsParser extends BaseParser {
  canParse(url: string): boolean {
    return url.includes('wholefoodsmarket.com');
  }

  getSiteName(): string {
    return 'Whole Foods';
  }

  getProductElements(): NodeListOf<HTMLElement> {
    // Whole Foods product cards
    return document.querySelectorAll<HTMLElement>(
      '[data-testid="product-tile"], .product-tile, [class*="ProductCard"]'
    );
  }

  extractNutrition(element: HTMLElement): NutritionData | null {
    const text = element.textContent || '';
    
    // Whole Foods typically shows nutrition in a specific format
    // Look for nutrition facts section
    const nutritionSection = element.querySelector('[class*="nutrition"], [class*="Nutrition"]');
    const nutritionText = nutritionSection?.textContent || text;

    const calories = this.extractCalories(nutritionText);
    const protein = this.extractProtein(nutritionText);

    if (calories === 0 || protein === 0) {
      return null;
    }

    return {
      protein,
      calories,
      productName: this.getProductName(element),
      productUrl: this.getProductUrl(element),
      site: this.getSiteName(),
    };
  }
}
