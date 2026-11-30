(function () {
  'use strict';
  const REQUEST = 'GRA_EXTENSION_GET_LATEST_GOOGLE_CAPTURE';
  const RESPONSE = 'GRA_EXTENSION_LATEST_GOOGLE_CAPTURE';
  const CLEAR = 'GRA_EXTENSION_CLEAR_LATEST_GOOGLE_CAPTURE';
  const STORAGE_KEY = 'graLatestGoogleCapture';
  window.addEventListener('message', (event) => {
    if (event.source !== window || event.origin !== location.origin || !event.data) return;
    if (event.data.type === REQUEST) {
      const requestId = String(event.data.requestId || '').slice(0, 80);
      chrome.storage.local.get(STORAGE_KEY, (data) => {
        window.postMessage({ type: RESPONSE, requestId, report: data[STORAGE_KEY] || null }, location.origin);
      });
    }
    if (event.data.type === CLEAR) chrome.storage.local.remove(STORAGE_KEY);
  });
})();