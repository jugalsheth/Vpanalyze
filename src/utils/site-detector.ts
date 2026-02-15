/**
 * Detect which site parser to use based on URL
 */
export function detectSite(url: string): 'wholefoods' | 'instacart' | 'myfitnesspal' | 'amazon' | 'generic' {
  const hostname = new URL(url).hostname.toLowerCase();

  if (hostname.includes('wholefoodsmarket.com')) {
    return 'wholefoods';
  }
  if (hostname.includes('instacart.com')) {
    return 'instacart';
  }
  if (hostname.includes('myfitnesspal.com')) {
    return 'myfitnesspal';
  }
  if (hostname.includes('amazon.com') || hostname.includes('amazonfresh.com')) {
    return 'amazon';
  }

  return 'generic';
}

/**
 * Check if URL is a supported site
 */
export function isSupportedSite(url: string): boolean {
  const site = detectSite(url);
  return site !== 'generic';
}
