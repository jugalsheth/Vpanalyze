import { BaseParser } from './base-parser';
import { NutritionData } from '../../types';

/**
 * Generic parser that works on any site by looking for nutrition facts patterns
 */
export class GenericParser extends BaseParser {
  canParse(_url: string): boolean {
    return true; // Generic parser works everywhere
  }

  getSiteName(): string {
    return 'Generic';
  }

  getProductElements(): NodeListOf<HTMLElement> {
    // Look for common product card patterns
    const selectors = [
      '[data-testid*="product"]',
      '[class*="product-card"]',
      '[class*="product-item"]',
      '[class*="item-card"]',
      'article',
      '.product',
    ];

    for (const selector of selectors) {
      const elements = document.querySelectorAll<HTMLElement>(selector);
      if (elements.length > 0) {
        return elements;
      }
    }

    // Fallback: return all divs (will be filtered by extractNutrition)
    return document.querySelectorAll<HTMLElement>('div');
  }

  extractNutrition(element: HTMLElement): NutritionData | null {
    // Look for nutrition facts table or text
    const nutritionText = this.findNutritionText(element);
    if (!nutritionText) {
      return null;
    }

    const calories = this.extractCalories(nutritionText);
    const protein = this.extractProtein(nutritionText);

    // Must have both calories and protein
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

  /**
   * Find nutrition facts text in element
   */
  private findNutritionText(element: HTMLElement): string | null {
    // Look for nutrition facts table
    const nutritionTable = element.querySelector('[class*="nutrition"]');
    if (nutritionTable) {
      return nutritionTable.textContent;
    }

    // Look for nutrition facts label
    const nutritionLabel = element.querySelector('[class*="nutrition-facts"]');
    if (nutritionLabel) {
      return nutritionLabel.textContent;
    }

    // Look for text containing both "cal" and "protein"
    const text = element.textContent || '';
    if (text.toLowerCase().includes('cal') && text.toLowerCase().includes('protein')) {
      return text;
    }

    // Look for structured data
    const structured = element.querySelector('[itemtype*="NutritionInformation"]');
    if (structured) {
      return structured.textContent;
    }

    return null;
  }
}
