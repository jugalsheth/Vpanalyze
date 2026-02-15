/**
 * Calorie burn calculator: how much running or weight training to burn off product calories.
 * Uses standard MET (Metabolic Equivalent of Task) values for a product-ready, defensible feature.
 * Reference: Compendium of Physical Activities; default weight 70 kg (154 lb) if not set.
 */

const DEFAULT_WEIGHT_KG = 70;

/** MET values (approximate): running ~6–7 mph, weight training vigorous, cycling moderate */
const MET_RUNNING = 9.8;
const MET_WEIGHT_TRAINING = 5;
const MET_CYCLING = 6;

export interface BurnEstimate {
  /** Calories (input) */
  calories: number;
  /** Approx. minutes of running (6–7 mph) to burn that many calories */
  runningMinutes: number;
  /** Approx. minutes of vigorous weight training to burn that many calories */
  weightTrainingMinutes: number;
  /** Approx. minutes of moderate cycling to burn that many calories */
  cyclingMinutes: number;
  /** Weight (kg) used for the estimate */
  weightKg: number;
}

/**
 * Estimate minutes of running or weight training needed to burn the given calories.
 * Formula: time (hours) = calories / (MET × weight_kg); then convert to minutes.
 */
export function caloriesToBurn(
  calories: number,
  weightKg?: number | null
): BurnEstimate {
  const weight = weightKg && weightKg > 0 ? weightKg : DEFAULT_WEIGHT_KG;
  if (calories <= 0) {
    return {
      calories: 0,
      runningMinutes: 0,
      weightTrainingMinutes: 0,
      cyclingMinutes: 0,
      weightKg: weight,
    };
  }
  const runningMinutes = Math.round(
    (calories / (MET_RUNNING * weight)) * 60
  );
  const weightTrainingMinutes = Math.round(
    (calories / (MET_WEIGHT_TRAINING * weight)) * 60
  );
  const cyclingMinutes = Math.round(
    (calories / (MET_CYCLING * weight)) * 60
  );
  return {
    calories,
    runningMinutes: Math.max(0, runningMinutes),
    weightTrainingMinutes: Math.max(0, weightTrainingMinutes),
    cyclingMinutes: Math.max(0, cyclingMinutes),
    weightKg: weight,
  };
}

/**
 * Format burn estimate for UI: run, weights, bike
 */
export function formatBurnForDisplay(estimate: BurnEstimate): {
  runningText: string;
  weightText: string;
  cyclingText: string;
  subtitle: string;
} {
  const runningText =
    estimate.runningMinutes <= 0
      ? '—'
      : `~${estimate.runningMinutes} min run`;
  const weightText =
    estimate.weightTrainingMinutes <= 0
      ? '—'
      : `~${estimate.weightTrainingMinutes} min weights`;
  const cyclingText =
    estimate.cyclingMinutes <= 0
      ? '—'
      : `~${estimate.cyclingMinutes} min bike`;
  const subtitle =
    estimate.weightKg === DEFAULT_WEIGHT_KG
      ? 'Based on 70 kg (154 lb)'
      : `Based on ${estimate.weightKg} kg`;
  return { runningText, weightText, cyclingText, subtitle };
}

/**
 * Build one-line summary for clipboard: name · kcal · protein · P-Ratio · run / weights / bike
 */
export function formatCopySummary(
  productName: string,
  calories: number,
  protein: number,
  pRatio: number,
  estimate: BurnEstimate
): string {
  const run = estimate.runningMinutes > 0 ? `~${estimate.runningMinutes} min run` : '';
  const weights = estimate.weightTrainingMinutes > 0 ? `~${estimate.weightTrainingMinutes} min weights` : '';
  const bike = estimate.cyclingMinutes > 0 ? `~${estimate.cyclingMinutes} min bike` : '';
  const burn = [run, weights, bike].filter(Boolean).join(' / ');
  const parts = [
    productName.trim() || 'Product',
    `${calories} kcal`,
    `${protein}g protein`,
    `${pRatio.toFixed(1)}% P-Ratio`,
  ];
  if (burn) parts.push(burn);
  return parts.join(' · ');
}
