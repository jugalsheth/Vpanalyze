import { ScanHistoryItem } from '../types';
import { addToHistory } from '../utils/storage-manager';

/**
 * Background service worker for P-Ratio extension
 */

// Initialize context menu on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'analyze-nutrition',
    title: 'Analyze Nutrition with P-Ratio',
    contexts: ['selection'],
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'analyze-nutrition' && info.selectionText && tab?.id) {
    // Extract nutrition data from selected text
    const nutrition = parseNutritionFromText(info.selectionText);
    
    if (nutrition) {
      // Send message to content script to show result
      chrome.tabs.sendMessage(tab.id, {
        type: 'SHOW_NUTRITION_RESULT',
        data: nutrition,
      });
    }
  }
});

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'ADD_TO_HISTORY') {
    const item = message.data as ScanHistoryItem;
    addToHistory(item).then(() => {
      sendResponse({ success: true });
    });
    return true; // Keep channel open for async response
  }

  if (message.type === 'GET_SETTINGS') {
    chrome.storage.sync.get('pRatio_settings').then((result) => {
      sendResponse(result.pRatio_settings || null);
    });
    return true;
  }

  return false; // Not handled
});

/**
 * Parse nutrition data from selected text
 */
function parseNutritionFromText(text: string): { protein: number; calories: number } | null {
  // Try various patterns
  const patterns = [
    // "150 cal, 20g protein"
    /(\d+)\s*(?:cal|calories|kcal).*?(\d+(?:\.\d+)?)\s*g\s*protein/i,
    // "Calories: 150 | Protein: 20g"
    /cal(?:ories)?[:\s]*(\d+).*?protein[:\s]*(\d+(?:\.\d+)?)\s*g/i,
    // "Energy 150kcal, Protein 20g"
    /energy[:\s]*(\d+)\s*(?:cal|kcal).*?protein[:\s]*(\d+(?:\.\d+)?)\s*g/i,
    // "20g protein, 150 calories"
    /(\d+(?:\.\d+)?)\s*g\s*protein.*?(\d+)\s*(?:cal|calories|kcal)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const calories = parseInt(match[1] || match[2], 10);
      const protein = parseFloat(match[2] || match[1]);
      if (calories > 0 && protein > 0) {
        return { protein, calories };
      }
    }
  }

  return null;
}
