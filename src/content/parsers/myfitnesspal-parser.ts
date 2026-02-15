import { BaseParser } from './base-parser';
import { NutritionData } from '../../types';

/**
 * Parser for MyFitnessPal website
 */
export class MyFitnessPalParser extends BaseParser {
  canParse(url: string): boolean {
    return url.includes('myfitnesspal.com');
  }

  getSiteName(): string {
    return 'MyFitnessPal';
  }

  getProductElements(): NodeListOf<HTMLElement> {
    // MyFitnessPal food entries
    return document.querySelectorAll<HTMLElement>(
      '[class*="food"], [class*="Food"], [data-testid*="food"]'
    );
  }

  extractNutrition(element: HTMLElement): NutritionData | null {
    // MyFitnessPal has structured nutrition data
    const caloriesEl = element.querySelector('[class*="calories"], [data-label*="calories"]');
    const proteinEl = element.querySelector('[class*="protein"], [data-label*="protein"]');

    let calories = 0;
    let protein = 0;

    if (caloriesEl) {
      calories = this.extractNumber(caloriesEl.textContent || '');
    }
    if (proteinEl) {
      protein = this.extractNumber(proteinEl.textContent || '');
    }

    // Fallback to text extraction
    if (calories === 0 || protein === 0) {
      const text = element.textContent || '';
      if (calories === 0) calories = this.extractCalories(text);
      if (protein === 0) protein = this.extractProtein(text);
    }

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
