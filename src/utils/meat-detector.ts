import { NutritionData } from '../types';

/**
 * Default meat keywords for vegetarian detection
 */
export const DEFAULT_MEAT_KEYWORDS = [
  'chicken', 'beef', 'pork', 'turkey', 'lamb', 'duck', 'veal',
  'salmon', 'tuna', 'fish', 'shrimp', 'crab', 'lobster', 'cod', 'tilapia',
  'bacon', 'ham', 'sausage', 'pepperoni', 'chorizo', 'prosciutto',
  'meat', 'poultry', 'seafood', 'gelatin', 'anchovy', 'sardine',
  'mackerel', 'herring', 'oyster', 'mussel', 'clam', 'scallop',
  'venison', 'bison', 'rabbit', 'goat', 'quail', 'pheasant',
];

/**
 * Check if a product is non-vegetarian based on name and keywords
 */
export function isNonVegetarian(
  productName: string,
  customKeywords: string[] = []
): boolean {
  const allKeywords = [...DEFAULT_MEAT_KEYWORDS, ...customKeywords];
  const lowerName = productName.toLowerCase();

  return allKeywords.some(keyword => {
    // Use word boundaries to avoid false positives (e.g., "chicken" in "chickpea")
    const regex = new RegExp(`\\b${keyword}\\b`, 'i');
    return regex.test(lowerName);
  });
}

/**
 * Check if text (e.g. ingredients) contains meat keywords
 */
function hasMeatInText(text: string, customKeywords: string[] = []): boolean {
  if (!text || typeof text !== 'string') return false;
  const allKeywords = [...DEFAULT_MEAT_KEYWORDS, ...customKeywords];
  const lower = text.toLowerCase();
  return allKeywords.some(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'i');
    return regex.test(lower);
  });
}

/**
 * Enhanced detection with context (name + ingredients when available)
 */
export function detectMeatProduct(data: NutritionData, customKeywords: string[] = []): boolean {
  if (isNonVegetarian(data.productName, customKeywords)) {
    return true;
  }
  if (data.ingredients && hasMeatInText(data.ingredients, customKeywords)) {
    return true;
  }
  return false;
}
