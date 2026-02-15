import { NutritionData, PRatioResult } from '../../types';
import { BurnEstimate, caloriesToBurn, formatBurnForDisplay, formatCopySummary } from '../../utils/calorie-burn';
import { getSettings } from '../../utils/storage-manager';

const BURN_DISCLAIMER = 'Estimates vary by person. Use as a guide.';

const TOOLTIP_ID = 'p-ratio-tooltip';
let currentTooltip: HTMLElement | null = null;

/**
 * Create and show tooltip with nutrition details and "Burn it" estimate
 */
export async function showTooltip(
  element: HTMLElement,
  nutrition: NutritionData,
  result: PRatioResult,
  isNonVeg: boolean = false
): Promise<void> {
  hideTooltip();

  const tooltip = document.createElement('div');
  tooltip.id = TOOLTIP_ID;
  tooltip.className = 'p-ratio-tooltip';

  let burnEstimate: BurnEstimate | null = null;

  if (isNonVeg) {
    tooltip.innerHTML = `
      <div class="p-ratio-tooltip-header">
        <span class="p-ratio-tooltip-icon">🚫</span>
        <span class="p-ratio-tooltip-title">Non-Vegetarian Product</span>
      </div>
      <div class="p-ratio-tooltip-body">
        <p>This product contains meat or animal products.</p>
      </div>
    `;
  } else {
    const proteinPerCalorie = (nutrition.protein / nutrition.calories).toFixed(3);
    let recommendation = '';
    let recommendationIcon = '';
    if (result.grade === 'elite') {
      recommendation = 'Excellent protein efficiency!';
      recommendationIcon = '⭐';
    } else if (result.grade === 'good') {
      recommendation = 'Good choice for protein goals';
      recommendationIcon = '👍';
    } else if (result.grade === 'average') {
      recommendation = 'Consider higher protein options';
      recommendationIcon = '💡';
    } else {
      recommendation = 'Low protein efficiency';
      recommendationIcon = '⚠️';
    }

    const settings = await getSettings();
    burnEstimate = caloriesToBurn(nutrition.calories, settings?.weightKg);
    const { runningText, weightText, cyclingText, subtitle } = formatBurnForDisplay(burnEstimate);

    tooltip.innerHTML = `
      <div class="p-ratio-tooltip-header">
        <span class="p-ratio-tooltip-score" style="color: ${result.color}">
          ${result.ratio.toFixed(1)}%
        </span>
        <span class="p-ratio-tooltip-grade">${result.label}</span>
      </div>
      <div class="p-ratio-tooltip-body">
        <div class="p-ratio-tooltip-row">
          <span>Protein:</span>
          <strong>${nutrition.protein}g</strong>
        </div>
        <div class="p-ratio-tooltip-row">
          <span>Calories:</span>
          <strong>${nutrition.calories}</strong>
        </div>
        <div class="p-ratio-tooltip-row">
          <span>P-Ratio:</span>
          <strong>${result.ratio.toFixed(1)}%</strong>
        </div>
        <div class="p-ratio-tooltip-row" style="border-top: 1px solid rgba(0,0,0,0.1); margin-top: 8px; padding-top: 8px;">
          <span>Protein/Cal:</span>
          <strong>${proteinPerCalorie}g</strong>
        </div>
        ${nutrition.calories > 0 ? `
        <div class="p-ratio-tooltip-row">
          <span>Per 100 kcal:</span>
          <strong>${(Math.round((nutrition.protein / nutrition.calories) * 1000) / 10).toFixed(1)}g protein</strong>
        </div>
        ` : ''}
        <div class="p-ratio-tooltip-burn-it">
          <div class="p-ratio-tooltip-burn-title">Burn it</div>
          <div class="p-ratio-tooltip-burn-row"><span class="p-ratio-tooltip-burn-icon">🏃</span> ${runningText}</div>
          <div class="p-ratio-tooltip-burn-row"><span class="p-ratio-tooltip-burn-icon">🏋️</span> ${weightText}</div>
          <div class="p-ratio-tooltip-burn-row"><span class="p-ratio-tooltip-burn-icon">🚴</span> ${cyclingText}</div>
          <div class="p-ratio-tooltip-burn-sub">${subtitle}</div>
          <div class="p-ratio-tooltip-burn-disclaimer">${BURN_DISCLAIMER}</div>
        </div>
        <div class="p-ratio-tooltip-recommendation" style="margin-top: 8px; padding: 8px; background: ${result.color}15; border-radius: 6px; font-size: 12px;">
          ${recommendationIcon} ${recommendation}
        </div>
      </div>
      <div class="p-ratio-tooltip-footer">
        <button class="p-ratio-tooltip-button" data-action="copy">📋 Copy summary</button>
        <button class="p-ratio-tooltip-button" data-action="track">📊 Add to Tracking</button>
      </div>
    `;
  }

  // Style tooltip
  tooltip.style.position = 'absolute';
  tooltip.style.backgroundColor = 'rgba(255, 255, 255, 0.98)';
  tooltip.style.backdropFilter = 'blur(10px)';
  tooltip.style.borderRadius = '12px';
  tooltip.style.padding = '12px';
  tooltip.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.15)';
  tooltip.style.zIndex = '10001';
  tooltip.style.minWidth = '200px';
  tooltip.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  tooltip.style.fontSize = '13px';
  tooltip.style.color = '#111827';
  tooltip.style.border = '1px solid rgba(0, 0, 0, 0.1)';
  tooltip.style.opacity = '0';
  tooltip.style.transform = 'translateY(8px)';
  tooltip.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
  tooltip.style.pointerEvents = 'auto';

  // Position tooltip
  const rect = element.getBoundingClientRect();
  const scrollX = window.scrollX || window.pageXOffset;
  const scrollY = window.scrollY || window.pageYOffset;

  tooltip.style.left = `${rect.right + scrollX + 12}px`;
  tooltip.style.top = `${rect.top + scrollY}px`;

  // Adjust if tooltip goes off screen
  document.body.appendChild(tooltip);
  const tooltipRect = tooltip.getBoundingClientRect();
  if (tooltipRect.right > window.innerWidth) {
    tooltip.style.left = `${rect.left + scrollX - tooltipRect.width - 12}px`;
  }
  if (tooltipRect.bottom > window.innerHeight) {
    tooltip.style.top = `${rect.bottom + scrollY - tooltipRect.height}px`;
  }

  // Animate in
  requestAnimationFrame(() => {
    tooltip.style.opacity = '1';
    tooltip.style.transform = 'translateY(0)';
  });

  const copyButton = tooltip.querySelector('[data-action="copy"]');
  if (copyButton && burnEstimate) {
    copyButton.addEventListener('click', async () => {
      const text = formatCopySummary(nutrition.productName, nutrition.calories, nutrition.protein, result.ratio, burnEstimate!);
      try {
        await navigator.clipboard.writeText(text);
        copyButton.textContent = '✓ Copied!';
        setTimeout(() => { copyButton.textContent = '📋 Copy summary'; }, 2000);
      } catch {
        copyButton.textContent = 'Copy failed';
        setTimeout(() => { copyButton.textContent = '📋 Copy summary'; }, 2000);
      }
    });
  }

  const trackButton = tooltip.querySelector('[data-action="track"]');
  if (trackButton) {
    trackButton.addEventListener('click', () => {
      chrome.runtime.sendMessage({
        type: 'ADD_TO_HISTORY',
        data: {
          ...nutrition,
          pRatio: result.ratio,
          grade: result.grade,
          timestamp: Date.now(),
          id: `${Date.now()}-${Math.random()}`,
        },
      });
      trackButton.textContent = '✓ Added!';
      setTimeout(() => hideTooltip(), 1000);
    });
  }

  currentTooltip = tooltip;

  // Hide on click outside
  const hideOnClick = (e: MouseEvent) => {
    if (!tooltip.contains(e.target as Node)) {
      hideTooltip();
      document.removeEventListener('click', hideOnClick);
    }
  };
  setTimeout(() => {
    document.addEventListener('click', hideOnClick);
  }, 100);
}

/**
 * Hide and remove tooltip
 */
export function hideTooltip(): void {
  if (currentTooltip) {
    currentTooltip.style.opacity = '0';
    currentTooltip.style.transform = 'translateY(8px)';
    setTimeout(() => {
      if (currentTooltip && currentTooltip.parentNode) {
        currentTooltip.parentNode.removeChild(currentTooltip);
      }
      currentTooltip = null;
    }, 200);
  }
}
