/**
 * Content Script — injected into every page.
 * Receives messages from the background service worker and
 * uses fieldDetector + domInteractor to interact with the page.
 */
import { detectFields, findBestMatch } from './fieldDetector';
import { fillField, readPageAloud, scrollPage, submitForm } from './domInteractor';
import { ExtensionMessage } from '../shared/intentTypes';

let fieldCache: ReturnType<typeof detectFields> | null = null;
let cacheExpiry = 0;

function getFields() {
  const now = Date.now();
  if (!fieldCache || now > cacheExpiry) {
    fieldCache = detectFields();
    cacheExpiry = now + 3000; // cache for 3 seconds
  }
  return fieldCache;
}

function handleMessage(
  msg: ExtensionMessage,
  _sender: chrome.runtime.MessageSender,
  sendResponse: (resp: unknown) => void
): boolean {
  switch (msg.type) {

    case 'EXECUTE_ACTION': {
      if (!msg.intent) { sendResponse({ success: false, message: 'No intent provided' }); return true; }
      const { intent, field, value, direction } = msg.intent;

      if (intent === 'SCROLL') {
        scrollPage(direction ?? 'down');
        sendResponse({ success: true, message: `Scrolled ${direction}.` });
        return true;
      }

      if (intent === 'READ_PAGE') {
        const text = readPageAloud();
        sendResponse({ success: true, message: text, data: text });
        return true;
      }

      if (intent === 'SUBMIT_FORM') {
        const result = submitForm();
        sendResponse(result);
        return true;
      }

      if ((intent === 'FILL_FIELD' || intent === 'UPDATE_FIELD') && field && value !== undefined) {
        const fields = getFields();
        const best = findBestMatch(field, fields);
        if (!best) {
          sendResponse({ success: false, message: `Could not find field "${field}" on this page.` });
          return true;
        }
        const result = fillField(best, value);
        // Also notify the page via window message (React forms listen for this)
        window.postMessage({ type: 'AIKNA_FILL_FIELD', field, value }, '*');
        fieldCache = null; // invalidate cache after fill
        sendResponse(result);
        return true;
      }

      sendResponse({ success: false, message: `Unhandled intent: ${intent}` });
      return true;
    }

    case 'GET_PAGE_FIELDS': {
      const fields = getFields();
      const summary: Record<string, { label: string; type: string; currentValue: string; score: number }> = {};
      for (const [key, candidates] of fields.entries()) {
        if (candidates.length > 0) {
          const best = candidates[0];
          summary[key] = {
            label: best.label,
            type:  best.type,
            currentValue: (best.element as HTMLInputElement).value ?? '',
            score: best.score,
          };
        }
      }
      sendResponse({ success: true, fields: summary, url: window.location.href });
      return true;
    }

    default:
      return false;
  }
}

chrome.runtime.onMessage.addListener(handleMessage);

// Notify that content script is ready
chrome.runtime.sendMessage({ type: 'CONTENT_SCRIPT_READY', url: window.location.href }).catch(() => {
  // Background may not be listening yet — ignore
});

console.log('[AIK NA] Content script loaded on', window.location.href);
