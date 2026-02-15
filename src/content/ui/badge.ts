import { PRatioResult, NutritionData } from '../../types';

const BADGE_ID_PREFIX = 'p-ratio-badge-';
let badgeCounter = 0;

/**
 * Create and inject a compact, actionable P-Ratio badge
 */
export function createBadge(
  element: HTMLElement,
  result: PRatioResult,
  nutrition: NutritionData,
  isNonVeg: boolean = false
): HTMLElement | null {
  // Remove existing badge if present
  const existing = element.querySelector(`[id^="${BADGE_ID_PREFIX}"]`);
  if (existing) {
    existing.remove();
  }

  // Find the product image or container to attach badge to
  const imageContainer = findImageContainer(element);
  if (!imageContainer) {
    return null;
  }

  const badgeId = `${BADGE_ID_PREFIX}${badgeCounter++}`;
  const badge = document.createElement('div');
  badge.id = badgeId;
  badge.className = 'p-ratio-badge-compact';
  
  // Set position relative on container if needed
  const containerStyle = window.getComputedStyle(imageContainer);
  if (containerStyle.position === 'static') {
    imageContainer.style.position = 'relative';
  }
  
  // CRITICAL: Ensure badge is not cut off
  // Force overflow visible and ensure badge can render outside container if needed
  imageContainer.style.overflow = 'visible';
  imageContainer.style.overflowX = 'visible';
  imageContainer.style.overflowY = 'visible';
  
  // Also check parent containers
  let parent = imageContainer.parentElement;
  let depth = 0;
  while (parent && depth < 3) {
    const parentStyle = window.getComputedStyle(parent);
    if (parentStyle.overflow === 'hidden' || parentStyle.overflowX === 'hidden') {
      // Try to make parent visible, but be careful
      if (parent.tagName !== 'BODY' && parent.tagName !== 'HTML') {
        (parent as HTMLElement).style.overflow = 'visible';
        (parent as HTMLElement).style.overflowX = 'visible';
      }
    }
    parent = parent.parentElement;
    depth++;
  }

  // Compact badge design - single line with icon + number
  if (isNonVeg) {
    badge.innerHTML = `<span class="p-ratio-badge-icon">🚫</span><span>Non-Veg</span>`;
    badge.style.backgroundColor = '#6b7280';
  } else {
    // Show icon + percentage + protein grams in compact format
    const icon = result.grade === 'elite' ? '⭐' : result.grade === 'good' ? '✓' : result.grade === 'average' ? '•' : '⚠';
    badge.innerHTML = `
      <span class="p-ratio-badge-icon">${icon}</span>
      <span class="p-ratio-badge-score">${result.ratio.toFixed(0)}%</span>
      <span class="p-ratio-badge-protein">${nutrition.protein}g</span>
    `;
    badge.style.backgroundColor = result.color;
  }

  badge.style.color = '#ffffff';
  badge.style.position = 'absolute';
  
  // FORCE center-bottom positioning - always use this
  badge.style.bottom = '12px';
  badge.style.left = '50%';
  badge.style.right = 'auto';
  badge.style.top = 'auto';
  badge.style.transform = 'translateX(-50%) translateY(4px) scale(0.95)';
  badge.style.margin = '0';
  badge.style.marginLeft = '0';
  badge.style.marginRight = '0';
  
  // Ensure badge is not clipped
  badge.style.overflow = 'visible';
  badge.style.whiteSpace = 'nowrap';
  
  badge.style.padding = '8px 14px';
  badge.style.borderRadius = '24px';
  badge.style.fontSize = '13px';
  badge.style.fontWeight = '700';
  badge.style.zIndex = '99999'; // Very high z-index
  badge.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.4), 0 0 0 3px rgba(255, 255, 255, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.2)';
  badge.style.display = 'flex';
  badge.style.alignItems = 'center';
  badge.style.justifyContent = 'center';
  badge.style.gap = '6px';
  badge.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  badge.style.lineHeight = '1.2';
  badge.style.pointerEvents = 'auto';
  badge.style.cursor = 'pointer';
  badge.style.transition = 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)';
  badge.style.opacity = '0';
  badge.style.backdropFilter = 'blur(12px) saturate(180%)';
  (badge.style as CSSStyleDeclaration & { webkitBackdropFilter?: string }).webkitBackdropFilter = 'blur(12px) saturate(180%)';
  badge.style.backgroundColor = `${result.color}dd`; // Add transparency
  badge.style.minWidth = 'fit-content';
  badge.style.width = 'auto';
  badge.style.maxWidth = 'none';
  badge.setAttribute('data-nutrition', JSON.stringify({ ...nutrition, pRatio: result.ratio, grade: result.grade }));

  // Add hover effect - ALWAYS preserve center positioning
  badge.addEventListener('mouseenter', () => {
    badge.style.transform = 'translateX(-50%) translateY(0) scale(1.08)';
    badge.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.5), 0 0 0 4px rgba(255, 255, 255, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.3)';
    badge.style.backgroundColor = result.color; // Full opacity on hover
  });

  badge.addEventListener('mouseleave', () => {
    badge.style.transform = 'translateX(-50%) translateY(0) scale(1)';
    badge.style.boxShadow = '0 4px 16px rgba(0, 0, 0, 0.4), 0 0 0 3px rgba(255, 255, 255, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.2)';
    badge.style.backgroundColor = `${result.color}dd`; // Back to transparent
  });

  // Add animation
  imageContainer.appendChild(badge);
  
  // Trigger animation - ALWAYS use center positioning
  requestAnimationFrame(() => {
    badge.style.opacity = '1';
    badge.style.transform = 'translateX(-50%) translateY(0) scale(1)';
    
    // Double-check positioning after render
    setTimeout(() => {
      const rect = badge.getBoundingClientRect();
      const containerRect = imageContainer.getBoundingClientRect();
      
      // If badge is cut off on left, adjust
      if (rect.left < containerRect.left) {
        badge.style.left = `${(rect.width / 2) + 8}px`;
      }
      
      // If badge is cut off on right, adjust
      if (rect.right > containerRect.right) {
        badge.style.left = `${containerRect.width - (rect.width / 2) - 8}px`;
      }
    }, 50);
  });

  return badge;
}

/**
 * Remove badge from element
 */
export function removeBadge(element: HTMLElement): void {
  const badge = element.querySelector(`[id^="${BADGE_ID_PREFIX}"]`);
  if (badge) {
    badge.remove();
  }
}

/**
 * Find the image container in a product element
 */
function findImageContainer(element: HTMLElement): HTMLElement | null {
  // On product detail pages (body element), find the main product image
  if (element.tagName === 'BODY') {
    // Look for main product image on Instacart
    const mainImageSelectors = [
      '[class*="product-image"]',
      '[class*="ProductImage"]',
      '[class*="main-image"]',
      'img[alt*="product"]',
      'img[alt*="Product"]',
      // Instacart specific: look for large product images
      'img[src*="product"]',
    ];
    
    for (const selector of mainImageSelectors) {
      const img = document.querySelector(selector);
      if (img && img instanceof HTMLImageElement) {
        // Check if it's a reasonably large image (likely the main product image)
        const rect = img.getBoundingClientRect();
        if (rect.width > 200 && rect.height > 200) {
          return img.parentElement || img;
        }
      }
    }
    
    // Fallback: find largest image on page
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
  
  // For product cards, use existing logic
  const imageSelectors = [
    'img',
    '[class*="image"]',
    '[class*="Image"]',
    '[class*="product-image"]',
    '[class*="thumbnail"]',
  ];

  for (const selector of imageSelectors) {
    const img = element.querySelector(selector);
    if (img) {
      return img.parentElement || element;
    }
  }

  // Fallback to element itself
  return element;
}
