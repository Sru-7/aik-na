/**
 * Background Service Worker (MV3)
 * Routes messages between the side panel and content scripts.
 * Handles side panel registration and tab management.
 */
import { ExtensionMessage } from '../shared/intentTypes';

// Open side panel when the extension icon is clicked
chrome.action.onClicked.addListener(async (tab) => {
  if (tab.id) {
    await chrome.sidePanel.open({ tabId: tab.id });
  }
});

// Keep side panel available for all URLs
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(console.error);

// ── Message routing ───────────────────────────────────────────────────────────
chrome.runtime.onMessage.addListener((
  msg: ExtensionMessage & { type: string },
  sender,
  sendResponse
) => {
  // Forward actions from side panel → content script on the active tab
  if (msg.type === 'EXECUTE_ACTION' || msg.type === 'GET_PAGE_FIELDS') {
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      const tabId = tabs[0]?.id;
      if (!tabId) {
        sendResponse({ success: false, message: 'No active tab found.' });
        return;
      }
      try {
        const result = await chrome.tabs.sendMessage(tabId, msg);
        sendResponse(result);
      } catch (err) {
        // Content script might not be injected yet — try scripting API
        try {
          await chrome.scripting.executeScript({
            target: { tabId },
            files: ['content.js'],
          });
          const result = await chrome.tabs.sendMessage(tabId, msg);
          sendResponse(result);
        } catch (err2) {
          sendResponse({ success: false, message: `Content script not available: ${String(err2)}` });
        }
      }
    });
    return true; // keep channel open for async response
  }

  if (msg.type === 'CONTENT_SCRIPT_READY') {
    console.log('[AIK NA BG] Content script ready on', (msg as any).url);
    return false;
  }

  return false;
});

console.log('[AIK NA] Background service worker started.');
