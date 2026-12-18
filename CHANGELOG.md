# Changelog

## 0.5.0 — 2026-12-18

- Restructured the status page around facts instead of phrase-to-case matching. The free text fills a fact model: password known; which second steps the account has (passkey, security key, authenticator, SMS, prompt, backup codes, recovery email, recovery phone, recovery contact, a signed-in device); whether each is usable or gone; whether the device was reset; whether the phone was lost; whether the network is trusted; whether Google shows an attempt block; the account status; and what "Try another way" offers.
- The state is derived from those facts. A method that is registered but unusable (a passkey on a reset phone, an SMS code to a lost phone, a security key Google asks you to insert) is no longer counted as a way in.
- New entry point: the page asks what Google shows when you try to sign in, and lists the real screen messages (too many attempts, could not verify, a second step, the Try another way list, disabled, deleted, account information changed, security hold, wrong password). Picking a screen sets the facts; the card shows the state. Free text stays as the fallback.
- When a fact is missing and it changes the answer, the card becomes one question with answer buttons (account status, password, which method Google asks for, what Try another way lists, whether the device is still in hand). The old "not enough detail" state is gone: the page asks instead.
- `tests/status.test.js` is now 51 scenarios: the fact model, the questions and their answers, the screens, and a messy multi-sentence description.

## 0.4.0 — 2026-12-18

- Simplified every state to one short sentence per row, and added an "all states" list (16 states) inside the details, each with what happens in it.
- Recognised Google's "too many attempts" block from its own wording (`تعذّر إتمام محاولات كثيرة`, `غير متاح نتيجة إخفاق العديد من المحاولات`, `بعد بضع ساعات`) and rewrote that state: it is a temporary block, every attempt before the wait ends returns the same message, and the option to send a code to the same Gmail only helps if another device can open that inbox.
- The details panel now shows the state-specific guidance and the official sources for that state only, instead of the engine's long English routes and notes list. `assets/engine.js` is no longer loaded by `status.html`.
- Added the block example to the one-tap examples. `tests/status.test.js` is now 27 scenarios.

## 0.3.0 — 2026-12-18

- Added the state `passkey_lost`: 2-Step Verification with a passkey only, the device that held the passkey factory reset or replaced, `Try another way` showing no other method, and Google not trusting the network. One card: what is happening now, what will happen (Google's 3–5 business-day estimate for a missing second step, explicitly not a promise), the timing, and the next step with the official recovery page.
- The free-text intake now reads that description as written, in Egyptian Arabic and English: `اتفرمط` / `فورمات` / `ضبط المصنع` / `factory reset`, `التحقق الثانوي` / `2-Step`, `Try another way` / `مفيش طريقة تانية`, `مش وثقين في الشبكة` / `network not trusted`, `معايا الباسورد`.
- A passkey on a device that was reset or replaced is no longer counted as a way in, and a security key Google is asking you to insert is no longer counted as a key you hold. Before this, the reported case resolved to "a way in is available", which was wrong.
- Added two correction toggles (device reset, `Try another way` shows nothing) and a state-specific list of what helps in the recovery form, inside the collapsed details.
- Committed `scripts/build-preview.js` (regenerates `status-preview.html`) and extended `tests/status.test.js` to 24 intake scenarios, including the reported case verbatim.
- `main` is unchanged; this sits on the `status-typing` branch.

## 0.2.0 — 2026-12-18

- Added `status.html`: type what is happening and get one clear state — what is happening now, what will happen, the timing, and the next step — instead of a long multi-section result.
- Added a bilingual free-text intake (Arabic and English, Arabic-Indic digits, relative dates such as "من 3 أيام") that maps to the existing rule engine. Text it cannot interpret resolves to an explicit "not enough detail" state, never a guessed one.
- Added a short "correct it" panel for the four load-bearing fields; the full form, what-if simulator, timeline, source registry and Live Google response stay on `index.html`.
- Added `tests/status.test.js` covering the intake and the one-state mapping.
- Known pre-existing issue, untouched by this change: `tests/engine.test.js` expects a 13+ default for countries missing from the age table, which `assets/engine.js` does not implement, so that suite fails on main.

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
