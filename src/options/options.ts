import { getSettings, saveSettings, clearHistory, exportHistoryAsCSV, getOnboardingWeightSeen, setOnboardingWeightSeen } from '../utils/storage-manager';
import type { UserSettings } from '../types';

/**
 * Options page main script
 */
class OptionsPage {
  private settings: UserSettings | null = null;

  async init() {
    await this.loadSettings();
    await this.maybeShowOnboardingNudge();
    this.setupEventListeners();
  }

  private async loadSettings() {
    this.settings = await getSettings();

    // Populate form fields
    (document.getElementById('auto-scan') as HTMLInputElement).checked = this.settings.autoScan;
    (document.getElementById('animations') as HTMLInputElement).checked = this.settings.animations;
    (document.getElementById('theme') as HTMLSelectElement).value = this.settings.theme || 'auto';

    const weightInput = document.getElementById('weight-kg') as HTMLInputElement;
    if (weightInput) {
      weightInput.value = this.settings.weightKg != null && this.settings.weightKg > 0
        ? this.settings.weightKg.toString()
        : '';
    }
    const proteinGoalInput = document.getElementById('protein-goal') as HTMLInputElement;
    if (proteinGoalInput) {
      proteinGoalInput.value = this.settings.proteinGoal != null && this.settings.proteinGoal > 0
        ? this.settings.proteinGoal.toString()
        : '';
    }

    (document.getElementById('threshold-elite') as HTMLInputElement).value = this.settings.thresholds.elite.toString();
    (document.getElementById('threshold-good') as HTMLInputElement).value = this.settings.thresholds.good.toString();
    (document.getElementById('threshold-average') as HTMLInputElement).value = this.settings.thresholds.average.toString();

    (document.getElementById('site-wholefoods') as HTMLInputElement).checked = this.settings.enabledSites.wholefoods;
    (document.getElementById('site-instantcart') as HTMLInputElement).checked = this.settings.enabledSites.instacart;
    (document.getElementById('site-myfitnesspal') as HTMLInputElement).checked = this.settings.enabledSites.myfitnesspal;
    (document.getElementById('site-amazon') as HTMLInputElement).checked = this.settings.enabledSites.amazon;

    const keywordsText = (this.settings.meatKeywords || []).join(', ');
    (document.getElementById('meat-keywords') as HTMLTextAreaElement).value = keywordsText;
  }

  private setupEventListeners() {
    // Save settings button
    const saveBtn = document.getElementById('save-settings');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => this.saveAllSettings());
    }

    // Save keywords button
    const saveKeywordsBtn = document.getElementById('save-keywords');
    if (saveKeywordsBtn) {
      saveKeywordsBtn.addEventListener('click', () => this.saveKeywords());
    }

    // Export data button
    const exportBtn = document.getElementById('export-data');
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

    // Clear data button
    const clearBtn = document.getElementById('clear-data');
    if (clearBtn) {
      clearBtn.addEventListener('click', async () => {
        if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
          await clearHistory();
          alert('All data has been cleared.');
        }
      });
    }

    const onboardingDismiss = document.getElementById('onboarding-weight-dismiss');
    if (onboardingDismiss) {
      onboardingDismiss.addEventListener('click', async () => {
        await setOnboardingWeightSeen();
        const nudge = document.getElementById('onboarding-weight-nudge');
        if (nudge) nudge.style.display = 'none';
      });
    }
  }

  private async maybeShowOnboardingNudge() {
    const seen = await getOnboardingWeightSeen();
    const nudge = document.getElementById('onboarding-weight-nudge');
    if (nudge && !seen) nudge.style.display = 'flex';
  }

  private async saveAllSettings() {
    const weightEl = document.getElementById('weight-kg') as HTMLInputElement;
    const weightVal = weightEl?.value?.trim();
    const weightKg = weightVal ? parseInt(weightVal, 10) : undefined;
    const proteinGoalEl = document.getElementById('protein-goal') as HTMLInputElement;
    const proteinGoalVal = proteinGoalEl?.value?.trim();
    const proteinGoal = proteinGoalVal ? parseInt(proteinGoalVal, 10) : undefined;
    const updated: Partial<UserSettings> = {
      autoScan: (document.getElementById('auto-scan') as HTMLInputElement).checked,
      animations: (document.getElementById('animations') as HTMLInputElement).checked,
      theme: (document.getElementById('theme') as HTMLSelectElement).value as UserSettings['theme'],
      weightKg: weightKg != null && !isNaN(weightKg) && weightKg > 0 ? weightKg : undefined,
      proteinGoal: proteinGoal != null && !isNaN(proteinGoal) && proteinGoal > 0 ? proteinGoal : undefined,
      thresholds: {
        elite: parseInt((document.getElementById('threshold-elite') as HTMLInputElement).value, 10),
        good: parseInt((document.getElementById('threshold-good') as HTMLInputElement).value, 10),
        average: parseInt((document.getElementById('threshold-average') as HTMLInputElement).value, 10),
      },
      enabledSites: {
        wholefoods: (document.getElementById('site-wholefoods') as HTMLInputElement).checked,
        instacart: (document.getElementById('site-instantcart') as HTMLInputElement).checked,
        myfitnesspal: (document.getElementById('site-myfitnesspal') as HTMLInputElement).checked,
        amazon: (document.getElementById('site-amazon') as HTMLInputElement).checked,
      },
    };

    await saveSettings(updated);
    this.showSaveStatus('Settings saved!');
  }

  private async saveKeywords() {
    const keywordsText = (document.getElementById('meat-keywords') as HTMLTextAreaElement).value;
    const keywords = keywordsText
      .split(',')
      .map(k => k.trim())
      .filter(k => k.length > 0);

    await saveSettings({ meatKeywords: keywords });
    this.showSaveStatus('Keywords saved!');
  }

  private showSaveStatus(message: string) {
    const statusEl = document.getElementById('save-status');
    if (statusEl) {
      statusEl.textContent = message;
      statusEl.classList.add('visible');
      setTimeout(() => {
        statusEl.classList.remove('visible');
      }, 3000);
    }
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new OptionsPage().init();
  });
} else {
  new OptionsPage().init();
}
