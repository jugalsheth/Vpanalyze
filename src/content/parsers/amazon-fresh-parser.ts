import { BaseParser } from './base-parser';
import { NutritionData } from '../../types';

/**
 * Parser for Amazon Fresh website
 */
export class AmazonFreshParser extends BaseParser {
  canParse(url: string): boolean {
    return url.includes('amazon.com') || url.includes('amazonfresh.com');
  }

  getSiteName(): string {
    return 'Amazon Fresh';
  }

  getProductElements(): NodeListOf<HTMLElement> {
    // Amazon product cards
    return document.querySelectorAll<HTMLElement>(
      '[data-asin], [class*="s-result-item"], [class*="product"]'
    );
  }

  extractNutrition(element: HTMLElement): NutritionData | null {
    // Amazon shows nutrition in product details
    const nutritionText = this.findNutritionText(element);
    if (!nutritionText) {
      return null;
    }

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

  private findNutritionText(element: HTMLElement): string | null {
    // Amazon nutrition facts are usually in a table or structured format
    const nutritionTable = element.querySelector('[id*="nutrition"], [class*="nutrition"]');
    if (nutritionTable) {
      return nutritionTable.textContent;
    }

    // Look for nutrition facts in product details
    const details = element.querySelector('[class*="detail"], [class*="spec"]');
    if (details && details.textContent?.toLowerCase().includes('calories')) {
      return details.textContent;
    }

    const text = element.textContent || '';
    if (text.toLowerCase().includes('cal') && text.toLowerCase().includes('protein')) {
      return text;
    }

    return null;
  }
}
