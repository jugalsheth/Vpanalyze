import { NutritionData, PRatioResult, UserSettings } from '../types';

/**
 * Calculate P-Ratio from nutrition data
 * Formula: (Protein × 4) / Calories × 100
 */
export function calculatePRatio(protein: number, calories: number): number {
  if (calories === 0 || protein < 0 || calories < 0) {
    return 0;
  }
  return Math.round((protein * 4 / calories) * 100 * 10) / 10; // Round to 1 decimal
}

/**
 * Get grade and styling based on P-Ratio
 */
export function getPRatioGrade(
  ratio: number,
  settings?: Partial<UserSettings>
): PRatioResult {
  const thresholds = settings?.thresholds || {
    elite: 30,
    good: 20,
    average: 10,
  };

  if (ratio >= thresholds.elite) {
    return {
      ratio,
      grade: 'elite',
      color: '#10b981', // Emerald
      label: 'Elite',
    };
  } else if (ratio >= thresholds.good) {
    return {
      ratio,
      grade: 'good',
      color: '#84cc16', // Lime
      label: 'Good',
    };
  } else if (ratio >= thresholds.average) {
    return {
      ratio,
      grade: 'average',
      color: '#f59e0b', // Amber
      label: 'Average',
    };
  } else {
    return {
      ratio,
      grade: 'poor',
      color: '#ef4444', // Red
      label: 'Poor',
    };
  }
}

/**
 * Check if nutrition data is valid
 */
export function isValidNutrition(data: NutritionData | null): data is NutritionData {
  return (
    data !== null &&
    typeof data.protein === 'number' &&
    typeof data.calories === 'number' &&
    data.protein >= 0 &&
    data.calories > 0 &&
    data.productName.trim().length > 0
  );
}

/**
 * Format P-Ratio for display
 */
export function formatPRatio(ratio: number): string {
  return `${ratio.toFixed(1)}%`;
}
