const $ = (selector) => document.querySelector(selector);
const labels = {
  disabled: 'Account disabled', deleted_explicit: 'Account deletion message', age_family: 'Age / Family Link',
  account_not_found: 'Account not found message', security_hold: 'Security hold / wait message',
  recovery_not_verified: 'Recovery verification not completed', two_step_challenge: '2-Step Verification / Passkey challenge',
  password_challenge: 'Password / sign-in challenge', suspicious_activity: 'Security warning',
  no_message: 'No message detected', unclassified: 'Unclassified response'
};
$('#readButton').addEventListener('click', async () => {
  const button = $('#readButton');
  button.disabled = true;
  $('#status').textContent = 'Checking the active tab…';
  $('#result').classList.add('hidden');
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) throw new Error('No active tab found.');
    const response = await chrome.tabs.sendMessage(tab.id, { type: 'GRA_READ_VISIBLE_RESPONSE' });
    if (!response?.ok) throw new Error(response?.error || 'The page did not return a response.');
    const report = response.report;
    $('#category').textContent = labels[report.classification.category] || 'Unclassified response';
    $('#summary').textContent = report.classification.summary;
    $('#message').textContent = report.visibleMessage || '(No supported visible message found.)';
    $('#confidence').textContent = `Confidence: ${report.classification.confidence} · Captured: ${new Date(report.capturedAt).toLocaleString()}`;
    $('#result').classList.remove('hidden');
    $('#status').textContent = 'Response read and saved locally. Return to the predictor website to import it.';
  } catch (error) {
    $('#status').textContent = 'Could not read this tab. Open accounts.google.com or myaccount.google.com first, then try again.';
  } finally {
    button.disabled = false;
  }
});

// Save the bookmarklet only after an explicit user click and Chrome permission prompt.
$('#addBookmarkButton').addEventListener('click', async () => {
  const button = $('#addBookmarkButton');
  button.disabled = true;
  try {
    const granted = await chrome.permissions.request({ permissions: ['bookmarks'] });
    if (!granted) {
      $('#status').textContent = 'Bookmark permission was not granted. Nothing was saved.';
      return;
    }
    const url = window.GRA_BOOKMARKLET_CODE;
    if (!url || !url.startsWith('javascript:')) throw new Error('Bookmarklet code is unavailable.');
    await chrome.bookmarks.create({ title: 'Google Recovery Status Checker', url });
    $('#status').textContent = 'Bookmark added. Open a Google sign-in or recovery page, then click the saved bookmark.';
  } catch (error) {
    $('#status').textContent = 'Could not add the bookmark. Try again from the extension popup.';
  } finally {
    button.disabled = false;
  }
});
