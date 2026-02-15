import { describe, it, expect } from 'vitest';
import {
  calculatePRatio,
  getPRatioGrade,
  isValidNutrition,
  formatPRatio,
} from './nutrition-calculator';
import type { NutritionData, UserSettings } from '../types';

describe('calculatePRatio', () => {
  it('returns correct P-Ratio for protein and calories', () => {
    expect(calculatePRatio(20, 100)).toBe(80); // 20*4/100*100
    expect(calculatePRatio(25, 200)).toBe(50);
    expect(calculatePRatio(10, 100)).toBe(40);
    expect(calculatePRatio(0, 100)).toBe(0);
  });

  it('returns 0 for invalid inputs', () => {
    expect(calculatePRatio(10, 0)).toBe(0);
    expect(calculatePRatio(-5, 100)).toBe(0);
    expect(calculatePRatio(10, -100)).toBe(0);
  });

  it('rounds to 1 decimal place', () => {
    expect(calculatePRatio(17, 200)).toBe(34);
    expect(calculatePRatio(13, 100)).toBe(52);
  });
});

describe('getPRatioGrade', () => {
  it('returns elite for ratio >= elite threshold', () => {
    expect(getPRatioGrade(35).grade).toBe('elite');
    expect(getPRatioGrade(30).grade).toBe('elite');
    expect(getPRatioGrade(100).grade).toBe('elite');
  });

  it('returns good for ratio between good and elite', () => {
    expect(getPRatioGrade(25).grade).toBe('good');
    expect(getPRatioGrade(20).grade).toBe('good');
  });

  it('returns average for ratio between average and good', () => {
    expect(getPRatioGrade(15).grade).toBe('average');
    expect(getPRatioGrade(10).grade).toBe('average');
  });

  it('returns poor for ratio below average', () => {
    expect(getPRatioGrade(8).grade).toBe('poor');
    expect(getPRatioGrade(0).grade).toBe('poor');
  });

  it('uses custom thresholds when provided', () => {
    const settings = {
      thresholds: { elite: 40, good: 25, average: 15 },
    } as Partial<UserSettings>;
    expect(getPRatioGrade(35, settings).grade).toBe('good');
    expect(getPRatioGrade(45, settings).grade).toBe('elite');
    expect(getPRatioGrade(12, settings).grade).toBe('poor');
  });

  it('returns correct colors and labels', () => {
    expect(getPRatioGrade(35).color).toBe('#10b981');
    expect(getPRatioGrade(35).label).toBe('Elite');
    expect(getPRatioGrade(5).color).toBe('#ef4444');
    expect(getPRatioGrade(5).label).toBe('Poor');
  });
});

describe('isValidNutrition', () => {
  it('returns true for valid nutrition data', () => {
    const valid: NutritionData = {
      protein: 20,
      calories: 100,
      productName: 'Test Product',
      productUrl: 'https://example.com',
    };
    expect(isValidNutrition(valid)).toBe(true);
  });

  it('returns false for null', () => {
    expect(isValidNutrition(null)).toBe(false);
  });

  it('returns false when protein is negative', () => {
    expect(
      isValidNutrition({
        protein: -1,
        calories: 100,
        productName: 'X',
        productUrl: '',
      })
    ).toBe(false);
  });

  it('returns false when calories <= 0', () => {
    expect(
      isValidNutrition({
        protein: 10,
        calories: 0,
        productName: 'X',
        productUrl: '',
      })
    ).toBe(false);
  });

  it('returns false when productName is empty', () => {
    expect(
      isValidNutrition({
        protein: 10,
        calories: 100,
        productName: '   ',
        productUrl: '',
      })
    ).toBe(false);
  });
});

describe('formatPRatio', () => {
  it('formats ratio with 1 decimal and percent', () => {
    expect(formatPRatio(34.5)).toBe('34.5%');
    expect(formatPRatio(0)).toBe('0.0%');
  });
});
