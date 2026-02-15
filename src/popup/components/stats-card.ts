import { StatsData } from '../../types';

/**
 * Render stats card component
 */
export function renderStatsCard(stats: StatsData): string {
  const { today } = stats;

  let bestWorstHtml = '';
  if (today.bestItem && today.worstItem) {
    bestWorstHtml = `
      <div class="best-worst">
        <div class="best-worst-item">
          <strong>🏆 Best</strong>
          <span>${today.bestItem.productName.substring(0, 20)}${today.bestItem.productName.length > 20 ? '...' : ''}</span>
          <span style="color: #10b981; font-weight: 600;">${today.bestItem.pRatio.toFixed(1)}%</span>
        </div>
        <div class="best-worst-item">
          <strong>📉 Worst</strong>
          <span>${today.worstItem.productName.substring(0, 20)}${today.worstItem.productName.length > 20 ? '...' : ''}</span>
          <span style="color: #ef4444; font-weight: 600;">${today.worstItem.pRatio.toFixed(1)}%</span>
        </div>
      </div>
    `;
  }

  return `
    <div class="stat-value" id="avg-ratio">${today.averagePRatio > 0 ? today.averagePRatio.toFixed(1) + '%' : '--'}</div>
    <div class="stat-value" id="total-scans">${today.totalScans}</div>
    ${bestWorstHtml}
  `;
}
