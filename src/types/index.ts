/**
 * Core type definitions for P-Ratio Extension
 */

export interface NutritionData {
  protein: number; // grams
  calories: number;
  productName: string;
  productUrl: string;
  servingSize?: string;
  site?: string;
  /** Raw ingredients text when available (for non-veg detection) */
  ingredients?: string;
  /** True if ingredients section exists but was collapsed/hidden when we scanned */
  ingredientsHidden?: boolean;
}

export interface PRatioResult {
  ratio: number; // percentage (0-100)
  grade: 'elite' | 'good' | 'average' | 'poor' | 'non-veg';
  color: string;
  label: string;
}

export interface ScanHistoryItem extends NutritionData {
  pRatio: number;
  grade: PRatioResult['grade'];
  timestamp: number;
  id: string;
}

export interface UserSettings {
  autoScan: boolean;
  /** Weight in kg for calorie burn estimates (default 70). Optional. */
  weightKg?: number | null;
  /** Daily protein goal in grams. Optional; when set, popup shows progress. */
  proteinGoal?: number | null;
  thresholds: {
    elite: number; // default 30
    good: number; // default 20
    average: number; // default 10
  };
  animations: boolean;
  theme: 'light' | 'dark' | 'auto';
  meatKeywords: string[];
  enabledSites: {
    wholefoods: boolean;
    instacart: boolean;
    myfitnesspal: boolean;
    amazon: boolean;
  };
}

export interface SiteParser {
  canParse(url: string): boolean;
  extractNutrition(element: HTMLElement): NutritionData | null;
  getProductElements(): NodeListOf<HTMLElement>;
  getSiteName(): string;
}

export interface StatsData {
  today: {
    averagePRatio: number;
    totalScans: number;
    /** Sum of protein (g) from today's scanned items */
    proteinToday: number;
    bestItem: ScanHistoryItem | null;
    worstItem: ScanHistoryItem | null;
  };
  allTime: {
    totalScans: number;
    averagePRatio: number;
  };
}
