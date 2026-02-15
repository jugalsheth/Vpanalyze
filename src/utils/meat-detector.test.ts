import { describe, it, expect } from 'vitest';
import {
  isNonVegetarian,
  detectMeatProduct,
  DEFAULT_MEAT_KEYWORDS,
} from './meat-detector';
import type { NutritionData } from '../types';

describe('isNonVegetarian', () => {
  it('flags common meat in product name', () => {
    expect(isNonVegetarian('Grilled Chicken Breast')).toBe(true);
    expect(isNonVegetarian('Beef Jerky')).toBe(true);
    expect(isNonVegetarian('Salmon Fillet')).toBe(true);
    expect(isNonVegetarian('Turkey Sausage')).toBe(true);
    expect(isNonVegetarian('Bacon Bits')).toBe(true);
  });

  it('allows vegetarian products (word boundaries)', () => {
    expect(isNonVegetarian('Chickpea Salad')).toBe(false);
    expect(isNonVegetarian('Peanut Butter')).toBe(false);
    expect(isNonVegetarian('Garden Veggie Burger')).toBe(false);
  });

  it('respects custom keywords', () => {
    expect(isNonVegetarian('Mushroom Steak', ['steak'])).toBe(true);
    expect(isNonVegetarian('Tofu', ['tofu'])).toBe(true);
  });

  it('combines default and custom keywords', () => {
    expect(isNonVegetarian('Chicken Soup', ['soup'])).toBe(true);
  });
});

describe('detectMeatProduct', () => {
  const baseData: NutritionData = {
    protein: 10,
    calories: 100,
    productName: 'Unknown',
    productUrl: '',
  };

  it('flags non-veg by product name', () => {
    expect(detectMeatProduct({ ...baseData, productName: 'Beef Stew' })).toBe(true);
  });

  it('flags non-veg by ingredients when available', () => {
    expect(
      detectMeatProduct({
        ...baseData,
        productName: 'Pasta Sauce',
        ingredients: 'tomatoes, chicken broth, basil',
      })
    ).toBe(true);
  });

  it('allows veg when name and ingredients are clean', () => {
    expect(
      detectMeatProduct({
        ...baseData,
        productName: 'Lentil Soup',
        ingredients: 'lentils, onion, carrots, vegetable broth',
      })
    ).toBe(false);
  });

  it('uses custom keywords for ingredients', () => {
    expect(
      detectMeatProduct(
        {
          ...baseData,
          productName: 'Smoothie',
          ingredients: 'banana, gelatin (from pork)',
        },
        []
      )
    ).toBe(true);
  });

  it('handles missing ingredients', () => {
    expect(detectMeatProduct(baseData)).toBe(false);
  });
});

describe('DEFAULT_MEAT_KEYWORDS', () => {
  it('includes expected categories', () => {
    expect(DEFAULT_MEAT_KEYWORDS).toContain('chicken');
    expect(DEFAULT_MEAT_KEYWORDS).toContain('fish');
    expect(DEFAULT_MEAT_KEYWORDS).toContain('gelatin');
  });
});
