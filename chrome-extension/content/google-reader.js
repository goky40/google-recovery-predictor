(function () {
  'use strict';
  const STORAGE_KEY = 'graLatestGoogleCapture';
  const SELECTORS = [
    '[role="alert"]', '[role="status"]', '[aria-live="assertive"]', '[aria-live="polite"]',
    'main h1', 'main h2', 'main h3', '#headingText', '#headingSubtext',
    '.o6cuMc', '.Ekjuhf'
  ];
  function isVisible(element) {
    if (!element || !element.isConnected) return false;
    const style = getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden' && element.getClientRects().length > 0;
  }
  function collectVisibleMessage() {
    const seen = new Set();
    const lines = [];
    for (const selector of SELECTORS) {
      for (const element of document.querySelectorAll(selector)) {
        if (!isVisible(element)) continue;
        if (element.closest('form') || element.matches('input,textarea,[contenteditable="true"]')) continue;
        const text = (element.innerText || element.textContent || '').trim();
        if (!text || seen.has(text)) continue;
        seen.add(text);
        lines.push(text);
      }
    }
    return globalThis.GRA_GOOGLE_CLASSIFIER.redact(lines.join('\\n')).slice(0, 1400);
  }
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (!message || message.type !== 'GRA_READ_VISIBLE_RESPONSE') return false;
    try {
      const text = collectVisibleMessage();
      const classification = globalThis.GRA_GOOGLE_CLASSIFIER.classify(text);
      const report = {
        schema: 'gra-google-visible-response-v1',
        capturedAt: new Date().toISOString(),
        sourceHost: location.hostname,
        sourcePath: location.pathname,
        classification,
        visibleMessage: text,
        privacy: {
          formValuesRead: false,
          passwordsRead: false,
          verificationCodesRead: false,
          cookiesRead: false,
          networkRequestsInspected: false
        }
      };
      chrome.storage.local.set({ [STORAGE_KEY]: report }, () => sendResponse({ ok: true, report }));
      return true;
    } catch (error) {
      sendResponse({ ok: false, error: 'Unable to read the visible Google message.' });
      return false;
    }
  });
})();