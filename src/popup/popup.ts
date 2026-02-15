import { getTodayStats, getHistory, clearHistory, exportHistoryAsCSV, getSettings, getStreak } from '../utils/storage-manager';
import { renderHistoryList, setupHistoryListeners } from './components/history-list';

/**
 * Popup dashboard main script
 */
function isContextInvalidated(e: unknown): boolean {
  const msg = e instanceof Error ? e.message : String(e);
  return /Extension context invalidated/i.test(msg);
}

function applyPopupTheme(theme: string | undefined) {
  const t = (theme || 'auto').toLowerCase();
  document.body.classList.remove('popup-theme-light', 'popup-theme-dark');
  if (t === 'light') document.body.classList.add('popup-theme-light');
  else if (t === 'dark') document.body.classList.add('popup-theme-dark');
}

class PopupDashboard {
  async init() {
    try {
      const settings = await getSettings();
      applyPopupTheme(settings?.theme);
    } catch {
      applyPopupTheme('auto');
    }
    await this.loadStats();
    await this.loadHistory();
    this.setupEventListeners();
    this.setupExplainer();
    setupHistoryListeners();

    document.addEventListener('history-updated', () => {
      this.loadHistory();
      this.loadStats();
    });
  }

  private async loadStats() {
    try {
      const [stats, settings] = await Promise.all([getTodayStats(), getSettings()]);
      if (settings?.theme) applyPopupTheme(settings.theme);
      
      const avgRatioEl = document.getElementById('avg-ratio');
      const totalScansEl = document.getElementById('total-scans');
      const proteinTodayEl = document.getElementById('protein-today');
      const proteinGoalProgressEl = document.getElementById('protein-goal-progress');
      const bestWorstEl = document.getElementById('best-worst-container');

      if (avgRatioEl) {
        avgRatioEl.textContent = stats.today.averagePRatio > 0 
          ? `${stats.today.averagePRatio.toFixed(1)}%` 
          : '--';
      }

      if (totalScansEl) {
        totalScansEl.textContent = stats.today.totalScans.toString();
      }

      if (proteinTodayEl) {
        proteinTodayEl.textContent = (stats.today.proteinToday ?? 0).toString();
      }

      if (proteinGoalProgressEl) {
        const goal = settings?.proteinGoal;
        const today = stats.today.proteinToday ?? 0;
        if (goal != null && goal > 0) {
          const toGo = Math.max(0, goal - today);
          const pct = Math.min(100, Math.round((today / goal) * 100));
          proteinGoalProgressEl.textContent = toGo === 0 ? `✓ Goal reached!` : `${toGo} g to go (${pct}%)`;
          proteinGoalProgressEl.style.display = 'block';
        } else {
          proteinGoalProgressEl.textContent = '';
          proteinGoalProgressEl.style.display = 'none';
        }
      }

      const streakEl = document.getElementById('streak-line');
      if (streakEl) {
        const { streakDays } = await getStreak();
        if (streakDays > 0) {
          streakEl.textContent = `${streakDays}-day scan streak`;
          streakEl.style.display = 'block';
        } else {
          streakEl.textContent = '';
          streakEl.style.display = 'none';
        }
      }

      if (bestWorstEl) {
        if (stats.today.bestItem && stats.today.worstItem) {
          bestWorstEl.innerHTML = `
            <div class="best-worst">
              <div class="best-worst-item">
                <strong>🏆 Best</strong>
                <span class="best-worst-name">${this.escapeHtml(stats.today.bestItem.productName)}</span>
                <span class="best-worst-pct" style="color: #10b981;">${stats.today.bestItem.pRatio.toFixed(1)}%</span>
              </div>
              <div class="best-worst-item">
                <strong>📉 Worst</strong>
                <span class="best-worst-name">${this.escapeHtml(stats.today.worstItem.productName)}</span>
                <span class="best-worst-pct" style="color: #ef4444;">${stats.today.worstItem.pRatio.toFixed(1)}%</span>
              </div>
            </div>
          `;
        } else {
          bestWorstEl.innerHTML = '';
        }
      }
    } catch (error) {
      if (!isContextInvalidated(error)) console.error('Error loading stats:', error);
    }
  }

  private async loadHistory() {
    try {
      const history = await getHistory();
      const sortBy = (document.getElementById('history-sort') as HTMLSelectElement)?.value || 'newest';
      const sorted =
        sortBy === 'pRatio'
          ? [...history].sort((a, b) => b.pRatio - a.pRatio)
          : sortBy === 'protein'
            ? [...history].sort((a, b) => b.protein - a.protein)
            : history;
      const historyListEl = document.getElementById('history-list');
      if (historyListEl) {
        historyListEl.innerHTML = renderHistoryList(sorted);
      }
    } catch (error) {
      if (!isContextInvalidated(error)) console.error('Error loading history:', error);
    }
  }

  private setupExplainer() {
    const trigger = document.getElementById('what-is-pratio');
    const panel = document.getElementById('pratio-explainer');
    const closeBtn = document.getElementById('explainer-close');
    if (trigger && panel) {
      trigger.addEventListener('click', () => {
        const isOpen = !panel.hidden;
        panel.hidden = isOpen;
        trigger.setAttribute('aria-expanded', String(!isOpen));
      });
    }
    if (closeBtn && panel) {
      closeBtn.addEventListener('click', () => {
        panel.hidden = true;
        const t = document.getElementById('what-is-pratio');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
    }
  }

  private setupEventListeners() {
    // Open full dashboard (options page = more space)
    const openFullBtn = document.getElementById('open-full-btn');
    if (openFullBtn) {
      openFullBtn.addEventListener('click', () => {
        chrome.runtime.openOptionsPage();
      });
    }

    // Settings: open options
    const settingsBtn = document.getElementById('settings-btn');
    if (settingsBtn) {
      settingsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        chrome.runtime.openOptionsPage();
      });
    }

    // Clear history button
    const clearBtn = document.getElementById('clear-history-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', async () => {
        if (confirm('Are you sure you want to clear all scan history?')) {
          await clearHistory();
          await this.loadHistory();
          await this.loadStats();
        }
      });
    }

    const sortSelect = document.getElementById('history-sort');
    if (sortSelect) {
      sortSelect.addEventListener('change', () => this.loadHistory());
    }

    // Export CSV button
    const exportBtn = document.getElementById('export-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', async () => {
        try {
          const csv = await exportHistoryAsCSV();
          const blob = new Blob([csv], { type: 'text/csv' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `p-ratio-history-${new Date().toISOString().split('T')[0]}.csv`;
          a.click();
          URL.revokeObjectURL(url);
        } catch (error) {
          console.error('Error exporting CSV:', error);
          alert('Failed to export history. Please try again.');
        }
      });
    }
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new PopupDashboard().init();
  });
} else {
  new PopupDashboard().init();
}
