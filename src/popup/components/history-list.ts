import { ScanHistoryItem } from '../../types';
import { removeFromHistory } from '../../utils/storage-manager';

/**
 * Render history list component
 */
export function renderHistoryList(items: ScanHistoryItem[]): string {
  if (items.length === 0) {
    return '<div class="empty-state">No scans yet. Start browsing grocery sites!</div>';
  }

  return items
    .slice(0, 20) // Show last 20 items
    .map(item => {
      const date = new Date(item.timestamp);
      const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      // Get color based on grade
      const colors: Record<string, string> = {
        elite: '#10b981',
        good: '#84cc16',
        average: '#f59e0b',
        poor: '#ef4444',
        'non-veg': '#6b7280',
      };
      const color = colors[item.grade] || '#6b7280';

      const safeUrl = escapeHtml(item.productUrl || '');
      return `
        <div class="history-item" data-id="${item.id}" data-url="${safeUrl}">
          <div class="history-item-info">
            <div class="history-item-name">${escapeHtml(item.productName)}</div>
            <div class="history-item-meta">${item.site || 'Unknown'} • ${dateStr} ${timeStr}</div>
          </div>
          <div class="history-item-ratio" style="color: ${color}">
            ${item.pRatio.toFixed(1)}%
          </div>
          <button class="history-item-delete" data-id="${item.id}" title="Delete">
            ✕
          </button>
        </div>
      `;
    })
    .join('');
}

/**
 * Setup history list event listeners
 */
export function setupHistoryListeners(): void {
  // Delete button clicks
  document.addEventListener('click', async (e) => {
    const target = e.target as HTMLElement;
    if (target.classList.contains('history-item-delete')) {
      const id = target.getAttribute('data-id');
      if (id) {
        await removeFromHistory(id);
        // Reload history
        const event = new CustomEvent('history-updated');
        document.dispatchEvent(event);
      }
    }
  });

  // Item clicks to open product page in new tab
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target.classList.contains('history-item-delete')) return;
    const item = target.closest('.history-item');
    if (!item) return;
    const url = (item as HTMLElement).getAttribute('data-url');
    if (url) chrome.tabs.create({ url });
  });
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
