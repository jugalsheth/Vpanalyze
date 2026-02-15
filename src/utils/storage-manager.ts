import { ScanHistoryItem, UserSettings, StatsData } from '../types';

const DEFAULT_SETTINGS: UserSettings = {
  autoScan: true,
  weightKg: undefined,
  proteinGoal: undefined,
  thresholds: {
    elite: 30,
    good: 20,
    average: 10,
  },
  animations: true,
  theme: 'auto',
  meatKeywords: [],
  enabledSites: {
    wholefoods: true,
    instacart: true,
    myfitnesspal: true,
    amazon: true,
  },
};

const STORAGE_KEYS = {
  SETTINGS: 'pRatio_settings',
  HISTORY: 'pRatio_history',
  STATS: 'pRatio_stats',
  ONBOARDING_WEIGHT_SEEN: 'pRatio_onboarding_weight_seen',
  STREAK_LAST_DATE: 'pRatio_streak_last_date',
  STREAK_DAYS: 'pRatio_streak_days',
} as const;

function todayDateString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function isContextInvalidated(e: unknown): boolean {
  const msg = e instanceof Error ? e.message : String(e);
  return /Extension context invalidated/i.test(msg);
}

/**
 * Get user settings with defaults
 */
export async function getSettings(): Promise<UserSettings> {
  try {
    const result = await chrome.storage.sync.get(STORAGE_KEYS.SETTINGS);
    return { ...DEFAULT_SETTINGS, ...result[STORAGE_KEYS.SETTINGS] };
  } catch (error) {
    if (!isContextInvalidated(error)) console.error('Error loading settings:', error);
    return DEFAULT_SETTINGS;
  }
}

/**
 * Save user settings
 */
export async function saveSettings(settings: Partial<UserSettings>): Promise<void> {
  try {
    const current = await getSettings();
    const updated = { ...current, ...settings };
    await chrome.storage.sync.set({ [STORAGE_KEYS.SETTINGS]: updated });
  } catch (error) {
    console.error('Error saving settings:', error);
  }
}

/**
 * Get scan history (last 100 items)
 */
export async function getHistory(): Promise<ScanHistoryItem[]> {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEYS.HISTORY);
    return result[STORAGE_KEYS.HISTORY] || [];
  } catch (error) {
    if (!isContextInvalidated(error)) console.error('Error loading history:', error);
    return [];
  }
}

/**
 * Add item to scan history and update scan streak
 */
export async function addToHistory(item: ScanHistoryItem): Promise<void> {
  try {
    const history = await getHistory();
    const updated = [item, ...history].slice(0, 100); // Keep last 100 items
    const today = todayDateString();
    const stored = await chrome.storage.local.get([STORAGE_KEYS.STREAK_LAST_DATE, STORAGE_KEYS.STREAK_DAYS]);
    const lastDate = stored[STORAGE_KEYS.STREAK_LAST_DATE] as string | undefined;
    const streakDays = (stored[STORAGE_KEYS.STREAK_DAYS] as number | undefined) ?? 0;
    let newStreak = streakDays;
    if (lastDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
      if (lastDate === yesterdayStr) {
        newStreak = streakDays + 1;
      } else {
        newStreak = 1;
      }
    }
    await chrome.storage.local.set({
      [STORAGE_KEYS.HISTORY]: updated,
      [STORAGE_KEYS.STREAK_LAST_DATE]: today,
      [STORAGE_KEYS.STREAK_DAYS]: newStreak,
    });
  } catch (error) {
    console.error('Error saving to history:', error);
  }
}

/**
 * Get current scan streak (consecutive days with at least one scan)
 */
export async function getStreak(): Promise<{ streakDays: number }> {
  try {
    const stored = await chrome.storage.local.get([STORAGE_KEYS.STREAK_LAST_DATE, STORAGE_KEYS.STREAK_DAYS]);
    const lastDate = stored[STORAGE_KEYS.STREAK_LAST_DATE] as string | undefined;
    const streakDays = (stored[STORAGE_KEYS.STREAK_DAYS] as number | undefined) ?? 0;
    const today = todayDateString();
    if (!lastDate || lastDate !== today) {
      return { streakDays: 0 };
    }
    return { streakDays };
  } catch {
    return { streakDays: 0 };
  }
}

/**
 * Remove item from history
 */
export async function removeFromHistory(itemId: string): Promise<void> {
  try {
    const history = await getHistory();
    const updated = history.filter(item => item.id !== itemId);
    await chrome.storage.local.set({ [STORAGE_KEYS.HISTORY]: updated });
  } catch (error) {
    console.error('Error removing from history:', error);
  }
}

/**
 * Clear all history
 */
export async function clearHistory(): Promise<void> {
  try {
    await chrome.storage.local.set({ [STORAGE_KEYS.HISTORY]: [] });
  } catch (error) {
    console.error('Error clearing history:', error);
  }
}

/**
 * Get today's stats
 */
export async function getTodayStats(): Promise<StatsData> {
  try {
    const history = await getHistory();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTimestamp = today.getTime();

    const todayItems = history.filter(item => item.timestamp >= todayTimestamp);

    if (todayItems.length === 0) {
      return {
        today: {
          averagePRatio: 0,
          totalScans: 0,
          proteinToday: 0,
          bestItem: null,
          worstItem: null,
        },
        allTime: {
          totalScans: history.length,
          averagePRatio: history.length > 0
            ? history.reduce((sum, item) => sum + item.pRatio, 0) / history.length
            : 0,
        },
      };
    }

    const avgPRatio = todayItems.reduce((sum, item) => sum + item.pRatio, 0) / todayItems.length;
    const proteinToday = todayItems.reduce((sum, item) => sum + item.protein, 0);
    const bestItem = todayItems.reduce((best, item) =>
      item.pRatio > best.pRatio ? item : best
    );
    const worstItem = todayItems.reduce((worst, item) =>
      item.pRatio < worst.pRatio ? item : worst
    );

    const allTimeAvg = history.length > 0
      ? history.reduce((sum, item) => sum + item.pRatio, 0) / history.length
      : 0;

    return {
      today: {
        averagePRatio: Math.round(avgPRatio * 10) / 10,
        totalScans: todayItems.length,
        proteinToday: Math.round(proteinToday),
        bestItem,
        worstItem,
      },
      allTime: {
        totalScans: history.length,
        averagePRatio: Math.round(allTimeAvg * 10) / 10,
      },
    };
  } catch (error) {
    if (!isContextInvalidated(error)) console.error('Error calculating stats:', error);
    return {
      today: {
        averagePRatio: 0,
        totalScans: 0,
        proteinToday: 0,
        bestItem: null,
        worstItem: null,
      },
      allTime: {
        totalScans: 0,
        averagePRatio: 0,
      },
    };
  }
}

/**
 * Export history as CSV
 */
export async function exportHistoryAsCSV(): Promise<string> {
  const history = await getHistory();
  const headers = ['Date', 'Product Name', 'P-Ratio', 'Grade', 'Protein (g)', 'Calories', 'Site', 'URL'];
  const rows = history.map(item => {
    const date = new Date(item.timestamp).toISOString().split('T')[0];
    return [
      date,
      `"${item.productName}"`,
      item.pRatio.toFixed(1),
      item.grade,
      item.protein,
      item.calories,
      item.site || 'Unknown',
      item.productUrl,
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

/**
 * Get best scan from yesterday (by P-Ratio) for "vs your best yesterday" copy
 */
export function getYesterdayBestItem(history: ScanHistoryItem[]): ScanHistoryItem | null {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterdayStart = todayStart - 24 * 60 * 60 * 1000;
  const yesterdayEnd = todayStart - 1;
  const yesterdayItems = history.filter(
    item => item.timestamp >= yesterdayStart && item.timestamp <= yesterdayEnd
  );
  if (yesterdayItems.length === 0) return null;
  return yesterdayItems.reduce((best, item) =>
    item.pRatio > best.pRatio ? item : best
  );
}

/**
 * Check if user has dismissed the "set your weight" onboarding tip
 */
export async function getOnboardingWeightSeen(): Promise<boolean> {
  try {
    const r = await chrome.storage.local.get(STORAGE_KEYS.ONBOARDING_WEIGHT_SEEN);
    return !!r[STORAGE_KEYS.ONBOARDING_WEIGHT_SEEN];
  } catch {
    return false;
  }
}

/**
 * Mark the "set your weight" onboarding tip as dismissed
 */
export async function setOnboardingWeightSeen(): Promise<void> {
  try {
    await chrome.storage.local.set({ [STORAGE_KEYS.ONBOARDING_WEIGHT_SEEN]: true });
  } catch (e) {
    console.error('Error saving onboarding state:', e);
  }
}
