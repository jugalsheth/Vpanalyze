import { WholeFoodsParser } from './parsers/whole-foods-parser';
import { InstacartParser } from './parsers/instacart-parser';
import { MyFitnessPalParser } from './parsers/myfitnesspal-parser';
import { AmazonFreshParser } from './parsers/amazon-fresh-parser';
import { GenericParser } from './parsers/generic-parser';
import { SiteParser, UserSettings } from '../types';
import { createExpandableBadge } from './ui/expandable-badge';
import { calculatePRatio, getPRatioGrade, isValidNutrition } from '../utils/nutrition-calculator';
import { detectMeatProduct } from '../utils/meat-detector';
import { getSettings, getHistory, getYesterdayBestItem } from '../utils/storage-manager';
import { caloriesToBurn } from '../utils/calorie-burn';
import { debug, error as logError } from '../utils/logger';

/**
 * Main content script for P-Ratio extension
 */
class ContentScript {
  private parser: SiteParser | null = null;
  private settings: UserSettings | null = null;
  private scanInterval: number | null = null;
  private observer: MutationObserver | null = null;
  private processedElements = new WeakSet<HTMLElement>();
  private debounceTimer: number | null = null;
  private currentUrl: string = window.location.href;

  constructor() {
    this.init();
  }

  async init() {
    // Load settings
    this.settings = await getSettings();

    // Check if auto-scan is enabled
    if (!this.settings.autoScan) {
      return;
    }

    // Initialize parser based on current site
    this.initializeParser();

    // Start scanning
    this.startScanning();

    // Detect SPA navigation (pushState/popState)
    this.detectNavigation();

    // Listen for settings changes
    chrome.storage.onChanged.addListener((changes) => {
      if (changes.pRatio_settings) {
        this.settings = changes.pRatio_settings.newValue as UserSettings;
        if (!this.settings?.autoScan) {
          this.stopScanning();
        } else {
          this.startScanning();
        }
      }
    });
  }

  private detectNavigation() {
    // Detect URL changes for SPAs (Single Page Applications)
    let lastUrl = window.location.href;
    
    // Override pushState and replaceState to detect navigation
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;
    
    history.pushState = function(...args) {
      originalPushState.apply(history, args);
      window.dispatchEvent(new Event('locationchange'));
    };
    
    history.replaceState = function(...args) {
      originalReplaceState.apply(history, args);
      window.dispatchEvent(new Event('locationchange'));
    };
    
    window.addEventListener('popstate', () => {
      window.dispatchEvent(new Event('locationchange'));
    });
    
    // Listen for URL changes
    window.addEventListener('locationchange', () => {
      const newUrl = window.location.href;
      if (newUrl !== lastUrl) {
        debug('URL changed, re-scanning...');
        lastUrl = newUrl;
        this.onPageChange();
      }
    });
    
    // Also check periodically for URL changes (fallback)
    setInterval(() => {
      const newUrl = window.location.href;
      if (newUrl !== this.currentUrl) {
        debug('URL changed (periodic check), re-scanning...');
        this.currentUrl = newUrl;
        this.onPageChange();
      }
    }, 1000);
  }

  private onPageChange() {
    // Clear processed elements
    this.processedElements = new WeakSet<HTMLElement>();
    
    // Remove all existing badges
    document.querySelectorAll('.p-ratio-badge').forEach(badge => badge.remove());
    
    // Reinitialize parser for new page
    this.initializeParser();
    
    // Restart scanning
    this.stopScanning();
    this.startScanning();
  }

  private initializeParser() {
    const url = window.location.href;
    const parsers: SiteParser[] = [
      new WholeFoodsParser(),
      new InstacartParser(),
      new MyFitnessPalParser(),
      new AmazonFreshParser(),
      new GenericParser(),
    ];

    // Find the first parser that can handle this URL
    this.parser = parsers.find(p => p.canParse(url)) || parsers[parsers.length - 1];
  }

  private startScanning() {
    // Wait for page to be fully loaded
    const tryScan = () => {
      if (document.readyState === 'complete') {
        // Initial scan after a short delay to ensure content is rendered
        setTimeout(() => this.scanPage(), 500);
      } else {
        window.addEventListener('load', () => {
          setTimeout(() => this.scanPage(), 500);
        });
      }
    };
    
    tryScan();

    // Set up mutation observer for dynamic content
    this.observer = new MutationObserver(() => {
      this.debouncedScan();
    });

    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    // Periodic scan as backup (every 2 seconds for first 10 seconds, then every 5 seconds)
    let scanCount = 0;
    this.scanInterval = window.setInterval(() => {
      this.scanPage();
      scanCount++;
      if (scanCount > 5) {
        // After 10 seconds, reduce frequency
        clearInterval(this.scanInterval!);
        this.scanInterval = window.setInterval(() => {
          this.scanPage();
        }, 5000);
      }
    }, 2000);
  }

  private stopScanning() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    if (this.scanInterval) {
      clearInterval(this.scanInterval);
      this.scanInterval = null;
    }
    // Remove all badges
    document.querySelectorAll('.p-ratio-badge').forEach(badge => badge.remove());
  }

  private debouncedScan() {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
    this.debounceTimer = window.setTimeout(() => {
      this.scanPage();
    }, 500);
  }

  private async scanPage() {
    if (!this.parser || !this.settings) {
      return;
    }

    try {
      const history = await getHistory();
      const yesterdayBest = getYesterdayBestItem(history);

      const elements = this.parser.getProductElements();
      
      // Debug: Log how many elements found
      if (elements.length > 0) {
        debug(`Found ${elements.length} product elements on ${this.parser.getSiteName()}`);
      }
      
      for (let i = 0; i < elements.length; i++) {
        const element = elements[i];
        
        // Skip if already processed
        if (this.processedElements.has(element)) {
          continue;
        }

        // Check if site is enabled
        const siteName = this.parser.getSiteName().toLowerCase();
        const siteKey = siteName.replace(/\s+/g, '').toLowerCase();
        const enabledSites = this.settings.enabledSites as Record<string, boolean>;
        if (!enabledSites[siteKey] && siteKey !== 'generic') {
          continue;
        }

        // Extract nutrition data
        const nutrition = this.parser.extractNutrition(element);
        
        if (!isValidNutrition(nutrition)) {
          // Debug: Log why extraction failed
          debug('Nutrition extraction failed - element text sample:', element.textContent?.substring(0, 200) || 'No text found');
          continue;
        }
        
        // Debug: Log successful extraction
        debug('Found nutrition:', nutrition.productName, nutrition.protein, 'g protein,', nutrition.calories, 'cal');

        // Check if non-vegetarian
        const isNonVeg = detectMeatProduct(nutrition, this.settings.meatKeywords || []);

        const burnEstimate = caloriesToBurn(nutrition.calories, this.settings?.weightKg);
        const yesterdayForBadge = yesterdayBest ? { pRatio: yesterdayBest.pRatio, productName: yesterdayBest.productName } : null;
        const proteinGoal = this.settings?.proteinGoal != null && this.settings.proteinGoal > 0 ? this.settings.proteinGoal : null;
        const theme = (this.settings?.theme || 'auto').toLowerCase();
        const isDark = theme === 'dark' || (theme !== 'light' && typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches);
        if (isNonVeg) {
          createExpandableBadge(element, {
            ratio: 0,
            grade: 'non-veg',
            color: '#6b7280',
            label: 'Non-Veg',
          }, nutrition, burnEstimate, null, proteinGoal, isDark);
        } else {
          // Calculate P-Ratio
          const ratio = calculatePRatio(nutrition.protein, nutrition.calories);
          const result = getPRatioGrade(ratio, this.settings ?? undefined);

          // Auto-save to history for stats and dashboard
          chrome.runtime.sendMessage({
            type: 'ADD_TO_HISTORY',
            data: {
              ...nutrition,
              pRatio: result.ratio,
              grade: result.grade,
              timestamp: Date.now(),
              id: `${Date.now()}-${Math.random()}`,
            },
          }).then(() => {
            // Show subtle feedback that product was saved
            debug('Auto-saved:', nutrition.productName);
            // Update badge to show it's been saved (subtle visual cue)
            const badge = element.querySelector('.p-ratio-expandable-badge');
            if (badge) {
              const compactView = badge.querySelector('.p-ratio-badge-compact-view') as HTMLElement;
              if (compactView) {
                compactView.style.boxShadow = '0 4px 16px rgba(16, 185, 129, 0.3), 0 0 0 3px rgba(255, 255, 255, 0.5)';
                setTimeout(() => {
                  compactView.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.4), 0 0 0 3px rgba(255, 255, 255, 0.5)';
                }, 1000);
              }
            }
          }).catch(err => {
            debug('History save error (non-critical):', err);
          });

          createExpandableBadge(element, result, nutrition, burnEstimate, yesterdayForBadge, proteinGoal, isDark);
        }

        // Mark as processed
        this.processedElements.add(element);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (!/Extension context invalidated/i.test(msg)) logError('Scan error:', error);
    }
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new ContentScript();
  });
} else {
  new ContentScript();
}
