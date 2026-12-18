## 0.2.0 — 2026-12-18

- Read a screenshot of the Google screen on the device (vendored tesseract.js,
  Arabic + English, no upload, no API key) and name the state it shows.
- Score the recognised text against per-screen signature phrases, with a
  confidence, the phrases that matched, and the closest candidates when nothing
  matches well enough.
- Show the manual entry path for the matched state and open it in the existing
  chooser in one tap.
- Typed descriptions run the same matcher; a pasted description of several
  screens still resolves to what is blocking right now, with the attempt block
  winning and the underlying cause named.
- The OCR text is editable and can be re-analysed.
- New tests: `tests/identify.test.js`.

# Changelog

## 0.1.0 — 2026-11-30

- Initial standalone bilingual MVP.
- Rule engine, conditional recovery routes, age and Family Link branches.
- Device, browser, network and country context.
- Separate attempt timeline and explicit deadline fields.
- What-if simulator.
- Browser localStorage plus local SQLite persistence.
- Official/community source registry.
- 21 rule-engine scenarios passing.

## 0.1.1 — 2026-11-30

- Added a separate Live Google response panel without removing existing Predictor sections.
- Added a Chrome Manifest V3 companion extension with a user-click-only visible-message reader.
- Added source-host validation, visible-text classification, and local extension-storage handoff.
- Added optional case-field mapping and timeline entry after user review.
- Added privacy boundaries: no form values, passwords, verification codes, cookies, or network inspection.

## 0.1.2 — 2026-11-30

- Added a self-contained JavaScript bookmarklet that transfers a structured visible-page report to the Predictor.
- Added detected account-status classifications, visible headings, matched evidence and visible email identifiers.
- Added account-identifier field and optional selection from visible page identifiers.
- Added an explicit user prompt to confirm the Google account email or username included in the captured report.
- Added URL-fragment import with validation and immediate hash removal.
- Preserved the Chrome extension as an optional alternative.
- Added a signed-in Google Account settings signal when account settings content is visibly present on myaccount.google.com.
- Improved bilingual status labels and clarified the visible-page capture scope.

- Added a prominent account-status code copy button, direct drag-to-bookmarks link, and bilingual one-time setup instructions.
