import { BaseParser } from './base-parser';
import { NutritionData } from '../../types';
import { debug } from '../../utils/logger';

/**
 * Parser for Instacart website
 */
export class InstacartParser extends BaseParser {
  canParse(url: string): boolean {
    return url.includes('instacart.com');
  }

  getSiteName(): string {
    return 'Instacart';
  }

  getProductElements(): NodeListOf<HTMLElement> {
    // Check if we're on a product detail page (full-page navigation)
    const isProductPage = window.location.pathname.includes('/products/');

    if (isProductPage) {
      return document.querySelectorAll('body') as NodeListOf<HTMLElement>;
    }

    // On listing pages: product cards + any visible product detail modal
    const cards = document.querySelectorAll<HTMLElement>(
      '[data-testid*="product"], [class*="ProductCard"], [class*="product-card"], [class*="ProductCard"]'
    );

    const modal = this.findVisibleProductModal();
    if (modal) {
      // Return cards + modal. Modal is a single extra element to scan.
      const combined: HTMLElement[] = Array.from(cards);
      combined.push(modal);
      return combined as unknown as NodeListOf<HTMLElement>;
    }

    return cards;
  }

  /**
   * Find a visible modal/dialog that contains product detail (nutrition, etc.).
   * Used when products open in overlay instead of full-page navigation.
   */
  private findVisibleProductModal(): HTMLElement | null {
    const modalSelectors = [
      '[role="dialog"]',
      '[role="alertdialog"]',
      '[class*="Modal"][class*="open"]',
      '[class*="modal"]',
      '[class*="Drawer"]',
      '[class*="drawer"]',
      '[class*="Overlay"]',
      '[class*="ProductDetail"]',
      '[class*="product-detail"]',
    ];

    for (const selector of modalSelectors) {
      const modals = document.querySelectorAll<HTMLElement>(selector);
      for (const el of Array.from(modals)) {
        if (!this.isVisible(el)) continue;
        const text = el.textContent || '';
        // Product detail modals typically have nutrition info
        if ((text.includes('cal') || text.includes('Cal')) && text.includes('protein')) {
          return el;
        }
      }
    }
    return null;
  }

  private isVisible(el: HTMLElement): boolean {
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    return (
      rect.width > 200 &&
      rect.height > 200 &&
      style.visibility !== 'hidden' &&
      style.display !== 'none' &&
      parseFloat(style.opacity) > 0.1
    );
  }

  extractNutrition(element: HTMLElement): NutritionData | null {
    const isProductContext = element.tagName === 'BODY' || this.isProductModalOrDialog(element);

    const nutritionText = this.findNutritionText(element);
    if (!nutritionText) {
      return null;
    }

    const calories = this.extractCalories(nutritionText);
    const protein = this.extractProtein(nutritionText);

    if (calories === 0) {
      return null;
    }

    const searchRoot = isProductContext
      ? (element.tagName === 'BODY' ? document : element)
      : element;
    const productName = isProductContext
      ? this.getProductNameFromContext(searchRoot)
      : this.getProductName(element);

    const { ingredients, ingredientsHidden } = this.extractIngredients(element);

    return {
      protein,
      calories,
      productName,
      productUrl: this.getProductUrl(element),
      site: this.getSiteName(),
      ingredients: ingredients || undefined,
      ingredientsHidden: ingredientsHidden || undefined,
    };
  }

  private isProductModalOrDialog(el: HTMLElement): boolean {
    const role = el.getAttribute?.('role');
    const cls = el.className?.toString() || '';
    return (
      role === 'dialog' ||
      role === 'alertdialog' ||
      /modal|drawer|overlay|productdetail/i.test(cls)
    );
  }

  private getProductNameFromContext(root: Document | HTMLElement): string {
    const selectors = [
      'h1',
      '[class*="product-name"]',
      '[class*="ProductName"]',
      '[data-testid*="product-name"]',
      'h2',
    ];
    for (const selector of selectors) {
      const found = root.querySelector(selector);
      if (found && found.textContent) {
        const name = found.textContent.trim();
        if (name.length > 0 && name.length < 300) return name;
      }
    }
    return 'Unknown Product';
  }

  /**
   * Extract ingredients if available. Tries to expand collapsed "Ingredients" sections.
   */
  private extractIngredients(element: HTMLElement): {
    ingredients: string | null;
    ingredientsHidden: boolean;
  } {
    const root = element.tagName === 'BODY' ? document : element;
    const ingredientsHeader = this.findIngredientsSection(root);
    if (!ingredientsHeader) {
      return { ingredients: null, ingredientsHidden: false };
    }

    const content = this.getIngredientsContent(ingredientsHeader);
    if (content) {
      return { ingredients: content, ingredientsHidden: false };
    }

    const expanded = this.tryExpandCollapsed(ingredientsHeader);
    if (expanded) {
      const afterExpand = this.getIngredientsContent(ingredientsHeader);
      return {
        ingredients: afterExpand || null,
        ingredientsHidden: !afterExpand,
      };
    }

    return { ingredients: null, ingredientsHidden: true };
  }

  private findIngredientsSection(root: Document | HTMLElement): HTMLElement | null {
    const q = root instanceof Document ? root : root;
    const candidates = q.querySelectorAll<HTMLElement>(
      '[class*="ingredient"], [class*="Ingredient"], [data-testid*="ingredient"], [aria-label*="ingredient" i], summary, button'
    );
    for (const el of Array.from(candidates)) {
      const label = (el.getAttribute?.('aria-label') || el.textContent || '').trim().toLowerCase();
      if (label === 'ingredients' || label.startsWith('ingredients') || /\bingredients\b/.test(label)) {
        return el;
      }
    }
    return null;
  }

  private getIngredientsContent(headerEl: HTMLElement): string | null {
    const parent = headerEl.parentElement;
    if (!parent) return null;
    const next = headerEl.nextElementSibling || parent.nextElementSibling;
    const container = next || parent;
    const text = container.textContent?.trim() || '';
    if (text && text.length > 5 && text.length < 3000 && /^[\w\s,.\-()]+$/i.test(text.slice(0, 100))) {
      return text;
    }
    return null;
  }

  private tryExpandCollapsed(headerEl: HTMLElement): boolean {
    const clickable = headerEl.closest?.('button, [role="button"], summary, [role="group"]') || headerEl;
    if (clickable && typeof (clickable as HTMLElement).click === 'function') {
      (clickable as HTMLElement).click();
      return true;
    }
    return false;
  }

  private findNutritionText(element: HTMLElement): string | null {
    // On product detail pages, search the entire document
    const searchRoot = element.tagName === 'BODY' ? document : element;
    
    let allText = '';
    if (searchRoot === document) {
      allText = document.body?.textContent || document.documentElement.textContent || '';
    } else {
      allText = (searchRoot as HTMLElement).textContent || '';
    }
    
    // Strategy 1: Find calories FIRST, then look for protein only in the same context (window around calories).
    // This prevents grabbing "30g protein" from a different product when current product has 0g protein.
    const caloriesPatterns = [
      /calories?[:\s]*(\d+)/i,
      /(\d+)\s*calories?/i,
      /(\d+)\s*cal\b/i,
    ];
    let caloriesMatch: RegExpMatchArray | null = null;
    let caloriesValue = '';
    for (const pattern of caloriesPatterns) {
      caloriesMatch = allText.match(pattern);
      if (caloriesMatch) {
        caloriesValue = caloriesMatch[1] || caloriesMatch[0];
        break;
      }
    }
    if (!caloriesMatch || !caloriesValue) {
      debug('No calories found');
      return null;
    }
    const calNum = parseInt(caloriesValue, 10);
    if (isNaN(calNum) || calNum <= 0) return null;

    // Build a context window: find position of this product's calories and take text around it
    const calIndex = allText.indexOf(caloriesMatch[0]);
    const windowSize = 400;
    const start = Math.max(0, calIndex - windowSize);
    const end = Math.min(allText.length, calIndex + caloriesMatch[0].length + windowSize);
    const contextWindow = allText.slice(start, end);

    const proteinPatterns = [
      /protein[:\s]*(\d+(?:\.\d+)?)\s*g/i,
      /(\d+(?:\.\d+)?)\s*g\s*protein/i,
    ];
    let proteinValue: string | null = null;
    for (const pattern of proteinPatterns) {
      const m = contextWindow.match(pattern);
      if (m) {
        proteinValue = m[1] ?? m[0];
        break;
      }
    }
    // If no protein in this product's context, use 0 (don't steal from another product)
    const protein = proteinValue != null ? String(proteinValue) : '0';
    return `Protein ${protein}g, Calories ${caloriesValue}`;
  }
}
