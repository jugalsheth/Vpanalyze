import { PRatioResult, NutritionData } from '../../types';
import { BurnEstimate, caloriesToBurn, formatBurnForDisplay, formatCopySummary } from '../../utils/calorie-burn';

const EXPANDABLE_BADGE_ID = 'p-ratio-expandable-badge';
const BURN_DISCLAIMER = 'Estimates vary by person. Use as a guide.';
let expandableBadgeCounter = 0;

/** Best scan from yesterday for "vs your best" copy */
export interface YesterdayBest {
  pRatio: number;
  productName: string;
}

/**
 * Create expandable badge (Dynamic Island style).
 * Expands on click to show "Burn it" — calories, per 100 kcal, % of goal, serving multiplier, exercise (run/weights/bike), vs yesterday, copy, disclaimer. Escape closes.
 * @param proteinGoal - Optional daily protein goal (g); when set, shows "This ≈ X% of your goal"
 * @param isDark - When true, panel uses dark theme
 */
export function createExpandableBadge(
  element: HTMLElement,
  result: PRatioResult,
  nutrition: NutritionData,
  burnEstimate: BurnEstimate,
  yesterdayBest: YesterdayBest | null = null,
  proteinGoal: number | null = null,
  isDark: boolean = false
): HTMLElement | null {
  const imageContainer = findImageContainer(element);
  if (!imageContainer) {
    return null;
  }

  const existing = document.getElementById(EXPANDABLE_BADGE_ID);
  if (existing) {
    existing.remove();
  }

  const { runningText, weightText, cyclingText, subtitle } = formatBurnForDisplay(burnEstimate);
  const proteinPer100 = nutrition.calories > 0
    ? Math.round((nutrition.protein / nutrition.calories) * 1000) / 10
    : 0;
  const goalLine =
    proteinGoal != null && proteinGoal > 0
      ? (() => {
          const pct = Math.min(100, Math.round((nutrition.protein / proteinGoal) * 100));
          return `This ≈ ${pct}% of your ${proteinGoal}g goal`;
        })()
      : '';
  const vsYesterdayLine = yesterdayBest
    ? (() => {
        const diff = result.ratio - yesterdayBest.pRatio;
        const shortName = yesterdayBest.productName.length > 18 ? yesterdayBest.productName.slice(0, 15) + '…' : yesterdayBest.productName;
        if (Math.abs(diff) < 0.5) return `Similar P-Ratio to yesterday’s best (${shortName})`;
        if (diff > 0) return `${diff.toFixed(1)}% better than yesterday’s best (${shortName})`;
        return `${(-diff).toFixed(1)}% below yesterday’s best (${shortName})`;
      })()
    : '';

  const badgeId = `${EXPANDABLE_BADGE_ID}-${expandableBadgeCounter++}`;
  const badge = document.createElement('div');
  badge.id = badgeId;
  badge.className = 'p-ratio-expandable-badge';

  const containerStyle = window.getComputedStyle(imageContainer);
  if (containerStyle.position === 'static') {
    imageContainer.style.position = 'relative';
  }
  imageContainer.style.overflow = 'visible';

  const icon = result.grade === 'elite' ? '⭐' : result.grade === 'good' ? '✓' : result.grade === 'average' ? '•' : '⚠';
  const darkClass = isDark ? ' p-ratio-burn-it-view--dark' : '';
  badge.innerHTML = `
    <div class="p-ratio-badge-compact-view">
      <span class="p-ratio-badge-icon">${icon}</span>
      <span class="p-ratio-badge-score">${result.ratio.toFixed(0)}%</span>
      <span class="p-ratio-badge-protein">${nutrition.protein}g</span>
    </div>
    <div class="p-ratio-badge-expanded-view p-ratio-burn-it-view${darkClass}" style="display: none;">
      <div class="p-ratio-expanded-header">
        <strong>Burn it</strong>
        <button class="p-ratio-expand-close" aria-label="Close">×</button>
      </div>
      <div class="p-ratio-expanded-content">
        ${proteinPer100 > 0 ? `<div class="p-ratio-burn-per100">${proteinPer100}g protein per 100 kcal</div>` : ''}
        ${goalLine ? `<div class="p-ratio-burn-goal">${goalLine}</div>` : ''}
        ${vsYesterdayLine ? `<div class="p-ratio-burn-vs-yesterday">${vsYesterdayLine}</div>` : ''}
        <div class="p-ratio-burn-servings">
          <span class="p-ratio-burn-servings-label">Servings:</span>
          <button type="button" class="p-ratio-servings-btn active" data-mult="1">1×</button>
          <button type="button" class="p-ratio-servings-btn" data-mult="2">2×</button>
          <button type="button" class="p-ratio-servings-btn" data-mult="3">3×</button>
        </div>
        <div class="p-ratio-burn-calories">
          <span class="p-ratio-burn-value">${nutrition.calories}</span>
          <span class="p-ratio-burn-unit">kcal</span>
          <span class="p-ratio-burn-label">if you eat this</span>
        </div>
        <div class="p-ratio-burn-actions">
          <div class="p-ratio-burn-row">
            <span class="p-ratio-burn-icon">🏃</span>
            <span class="p-ratio-burn-desc">${runningText}</span>
          </div>
          <div class="p-ratio-burn-row">
            <span class="p-ratio-burn-icon">🏋️</span>
            <span class="p-ratio-burn-desc">${weightText}</span>
          </div>
          <div class="p-ratio-burn-row">
            <span class="p-ratio-burn-icon">🚴</span>
            <span class="p-ratio-burn-desc">${cyclingText}</span>
          </div>
        </div>
        <div class="p-ratio-burn-subtitle">${subtitle}</div>
        ${nutrition.ingredientsHidden ? '<div class="p-ratio-burn-ingredients-note">Expand Ingredients to verify veg status.</div>' : ''}
        <div class="p-ratio-burn-disclaimer">${BURN_DISCLAIMER}</div>
        <button type="button" class="p-ratio-burn-copy">📋 Copy summary</button>
      </div>
    </div>
  `;

  Object.assign(badge.style, {
    position: 'absolute',
    bottom: '12px',
    left: '50%',
    transform: 'translateX(-50%)',
    zIndex: '99999',
    margin: '0',
    padding: '0',
    boxSizing: 'border-box',
  });

  const compactView = badge.querySelector('.p-ratio-badge-compact-view') as HTMLElement;
  if (compactView) {
    Object.assign(compactView.style, {
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      padding: '8px 14px',
      borderRadius: '24px',
      background: `${result.color}dd`,
      color: 'white',
      fontSize: '13px',
      fontWeight: '700',
      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4), 0 0 0 3px rgba(255, 255, 255, 0.5)',
      backdropFilter: 'blur(12px) saturate(180%)',
      cursor: 'pointer',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
      whiteSpace: 'nowrap',
    });
  }

  const expandedView = badge.querySelector('.p-ratio-badge-expanded-view') as HTMLElement;
  if (expandedView) {
    Object.assign(expandedView.style, {
      position: 'absolute',
      bottom: '100%',
      left: '50%',
      transform: 'translateX(-50%) translateY(-12px)',
      background: isDark ? '#1f2937' : 'white',
      color: isDark ? '#f3f4f6' : 'inherit',
      borderRadius: '16px',
      padding: '16px',
      minWidth: '280px',
      maxWidth: '360px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.25)',
      border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
      marginBottom: '8px',
      opacity: '0',
      pointerEvents: 'none',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      transformOrigin: 'bottom center',
      zIndex: '100000',
    });
  }

  imageContainer.appendChild(badge);

  let servingMult = 1;
  const valueEl = badge.querySelector('.p-ratio-burn-value') as HTMLElement;
  const descEls = badge.querySelectorAll('.p-ratio-burn-desc');
  const goalEl = badge.querySelector('.p-ratio-burn-goal') as HTMLElement | null;

  function updateForMultiplier(mult: number) {
    servingMult = mult;
    const cal = nutrition.calories * mult;
    const proteinMult = nutrition.protein * mult;
    const burn = caloriesToBurn(cal, burnEstimate.weightKg);
    const { runningText, weightText, cyclingText } = formatBurnForDisplay(burn);
    if (valueEl) valueEl.textContent = String(cal);
    const texts = [runningText, weightText, cyclingText];
    descEls.forEach((el, i) => {
      if (texts[i] != null) el.textContent = texts[i];
    });
    if (goalEl && proteinGoal != null && proteinGoal > 0) {
      const pct = Math.min(100, Math.round((proteinMult / proteinGoal) * 100));
      goalEl.textContent = `This ≈ ${pct}% of your ${proteinGoal}g goal`;
    }
    badge.querySelectorAll('.p-ratio-servings-btn').forEach(btn => {
      (btn as HTMLElement).classList.toggle('active', parseInt((btn as HTMLElement).getAttribute('data-mult')!, 10) === mult);
    });
  }

  badge.querySelectorAll('.p-ratio-servings-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const mult = parseInt((e.currentTarget as HTMLElement).getAttribute('data-mult')!, 10);
      updateForMultiplier(mult);
    });
  });

  const copyBtn = badge.querySelector('.p-ratio-burn-copy') as HTMLElement;
  if (copyBtn) {
    copyBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const cal = nutrition.calories * servingMult;
      const burn = caloriesToBurn(cal, burnEstimate.weightKg);
      const proteinMult = Math.round(nutrition.protein * servingMult);
      const text = formatCopySummary(nutrition.productName, cal, proteinMult, result.ratio, burn);
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = '✓ Copied!';
        setTimeout(() => { copyBtn.textContent = '📋 Copy summary'; }, 2000);
      } catch {
        copyBtn.textContent = 'Copy failed';
        setTimeout(() => { copyBtn.textContent = '📋 Copy summary'; }, 2000);
      }
    });
  }

  function closePanel() {
    if (!expandedView) return;
    expandedView.style.opacity = '0';
    expandedView.style.transform = 'translateX(-50%) translateY(-12px) scale(0.95)';
    expandedView.style.pointerEvents = 'none';
    setTimeout(() => {
      expandedView.style.display = 'none';
    }, 300);
    document.removeEventListener('keydown', onEscape);
  }

  function onEscape(e: KeyboardEvent) {
    if (e.key === 'Escape') closePanel();
  }

  function applyThemeAndShowPanel() {
    if (!expandedView) return;
    chrome.storage.sync.get('pRatio_settings', (result) => {
      const settings = result?.pRatio_settings || {};
      const theme = (settings.theme || 'auto').toLowerCase();
      const isDark =
        theme === 'dark' ||
        (theme !== 'light' && typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches);
      expandedView.classList.toggle('p-ratio-burn-it-view--dark', isDark);
      if (isDark) {
        expandedView.style.setProperty('background', '#1f2937');
        expandedView.style.setProperty('color', '#f3f4f6');
        expandedView.style.setProperty('border', '1px solid #374151');
      } else {
        expandedView.style.setProperty('background', '#fff', 'important');
        expandedView.style.setProperty('color', '#1f2937');
        expandedView.style.setProperty('border', '1px solid #e5e7eb');
      }
      expandedView.style.display = 'block';
      document.addEventListener('keydown', onEscape);
      requestAnimationFrame(() => {
        expandedView.style.opacity = '1';
        expandedView.style.transform = 'translateX(-50%) translateY(-12px) scale(1)';
        expandedView.style.pointerEvents = 'auto';
      });
    });
  }

  if (compactView) {
    compactView.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      if (!expandedView) return;
      const isExpanded = expandedView.style.display !== 'none' && expandedView.style.opacity !== '0';
      if (isExpanded) {
        closePanel();
      } else {
        applyThemeAndShowPanel();
      }
    });
  }

  const closeBtn = badge.querySelector('.p-ratio-expand-close') as HTMLElement;
  if (closeBtn && expandedView) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closePanel();
    });
  }

  setTimeout(() => {
    const closeOnOutside = (e: MouseEvent) => {
      if (!badge.contains(e.target as Node) && expandedView && expandedView.style.display !== 'none') {
        closePanel();
        document.removeEventListener('click', closeOnOutside);
      }
    };
    document.addEventListener('click', closeOnOutside);
  }, 100);

  requestAnimationFrame(() => {
    badge.style.opacity = '1';
  });

  return badge;
}

function findImageContainer(element: HTMLElement): HTMLElement | null {
  if (element.tagName === 'BODY') {
    const mainImageSelectors = [
      '[class*="product-image"]',
      '[class*="ProductImage"]',
      '[class*="main-image"]',
      'img[alt*="product"]',
    ];
    for (const selector of mainImageSelectors) {
      const img = document.querySelector(selector);
      if (img && img instanceof HTMLImageElement) {
        const rect = img.getBoundingClientRect();
        if (rect.width > 200 && rect.height > 200) {
          return img.parentElement || img;
        }
      }
    }
    const allImages = Array.from(document.querySelectorAll('img'));
    if (allImages.length > 0) {
      const largestImg = allImages.reduce((largest, img) => {
        const largestRect = largest.getBoundingClientRect();
        const imgRect = img.getBoundingClientRect();
        return (imgRect.width * imgRect.height) > (largestRect.width * largestRect.height) ? img : largest;
      });
      return largestImg.parentElement || largestImg;
    }
  }
  const imageSelectors = ['img', '[class*="image"]', '[class*="Image"]'];
  for (const selector of imageSelectors) {
    const img = element.querySelector(selector);
    if (img) {
      return img.parentElement || element;
    }
  }
  return element;
}
