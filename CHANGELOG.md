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
