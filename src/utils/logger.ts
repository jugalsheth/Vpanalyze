/**
 * Development-only logger. Debug logs are silenced in production.
 * Set window.__PRATIO_DEBUG = true in DevTools to enable debug logs.
 */
declare global {
  interface Window {
    __PRATIO_DEBUG?: boolean;
  }
}

function isDebugEnabled(): boolean {
  try {
    if (typeof window !== 'undefined' && window.__PRATIO_DEBUG) return true;
    if (typeof process !== 'undefined' && (process as NodeJS.Process).env?.NODE_ENV === 'development') return true;
  } catch {
    /* ignore */
  }
  return false;
}

export function debug(...args: unknown[]): void {
  if (isDebugEnabled()) {
    console.log('[P-Ratio]', ...args);
  }
}

export function warn(...args: unknown[]): void {
  console.warn('[P-Ratio]', ...args);
}

export function error(...args: unknown[]): void {
  console.error('[P-Ratio]', ...args);
}
