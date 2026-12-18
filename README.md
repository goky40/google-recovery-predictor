# Google Recovery Predictor — MVP 0.1.2

A bilingual (Arabic/English), standalone decision-support prototype for Google Account recovery scenarios. It is **not affiliated with Google**, does not connect to Google sign-in systems, and cannot inspect account state or predict Google's internal risk decisions.

## Run locally

Requirements: Python 3.9+ (standard library only), modern browser.

```bash
python server.py
```

Open http://127.0.0.1:8765. The server binds to localhost by default and stores data in `data/predictor.sqlite3`. Browser localStorage is also used. To use a different port: `GRA_PORT=9000 python server.py`.

For a static-only local session, open `index.html`; browser localStorage works, but SQLite sync is unavailable.

## Public website (GitHub Pages)

Expected public URL: https://goky40.github.io/google-recovery-predictor/ (available after enabling Pages in repository Settings). In Settings → Pages, select **Deploy from a branch**, then choose **main** and **/(root)** and save.

The public website is a static deployment. Each visitor's case and timeline are saved only in that visitor's browser using localStorage; they are not uploaded to a shared database and are not visible to other visitors. Clearing browser site data removes that local copy, so users should export important cases as JSON.

The Python + SQLite server remains for a private, single-machine local installation. It is intentionally not exposed as a public API. A shared multi-user database would require a separate authenticated backend and access controls before deployment.

## Reading a screenshot or a description

The public page opens with two inputs that share one engine:

- **From a screenshot.** The image is read in the browser by tesseract.js
  (Arabic + English models, fetched from its public CDN on first use). The
  screenshot itself is never uploaded, there is no API key and no server call:
  the file never leaves the device. The recognised text
  is scored against the signature phrases of every known screen
  (`assets/screen-signatures.js`), the winning screen is resolved through the
  same rule engine the manual chooser uses, and the page shows the state, a
  confidence, what matched, and the manual entry path.
- **From a description.** Typed text runs the same matcher plus the original
  rule extraction, so a description written in the user's own words lands on the
  same states as a screenshot of the same problem.

When the text does not match any screen well enough, the page says so and lists
the closest candidates instead of guessing. Every result can be corrected: the
OCR text is editable, and "Open this state in the app" fills the manual chooser.

Known limits: OCR needs a reasonably sharp screenshot of the visible message;
the reader cannot see a screen the user has not captured, cannot read a locked
or dark screenshot, and confidence is a match score, not a guarantee. The
engine's rule caveats in `SOURCES.md` still apply to every result.

The OCR engine and models are loaded from jsDelivr and from the tesseract.js
model host; only the library and the language data come over the network, never
the image.

## Included

- Arabic and English UI.
- Rule-based engine with conditional routes, timing notes, age thresholds, Family Link, device/browser/network context, 2SV factors, deleted/disabled/compromised/workspace branches.
- What-if simulator operating on a copy of the case.
- Separate attempt timeline for recovery, verification, holds, method events, age/family events and account-status changes.
- JSON export.
- LocalStorage + SQLite snapshot/event persistence.
- Rule registry with source type, source URL and review date.
- Automated tests for 21 engine scenarios.

## Accuracy boundaries

- Google states there is no limit to the number of account-recovery attempts. Attempt count alone never creates a lockout in this engine.
- A specific “too many attempts” message is recorded as a displayed restriction, but no generic cooldown is invented. Community suggestions are labeled anecdotal.
- A 3–5 business-day period is shown only as a possible Google verification duration for missing 2-Step Verification alternatives, not as a universal timer.
- Security Hold uses the deadline shown by Google. Without a displayed deadline, the engine describes the official range only as hours to days.
- Age rules: Egypt 15+, default 13+ for countries not listed by Google. Age grace period: 14 days; after disablement, account information is deleted after 30 days if unresolved. Dates are calculated from the specific date fields entered.
- Deleted-account recovery has no guaranteed universal day limit.
- Device, browser, network and country are contextual signals only, never automatic rejection rules.
- The app does not request passwords, OTPs, backup codes, ID numbers or identity-document uploads.

## Persistence and privacy

The local server has no authentication and is intended for localhost use only. Do not bind it to a public interface or expose it to the internet. SQLite and localStorage contain the case profile and event history; avoid entering identifying or sensitive notes. JSON export is user-initiated.

See [SOURCES.md](SOURCES.md) for the source-by-source rule provenance and [CHANGELOG.md](CHANGELOG.md) for version history.

## Test

```bash
node tests/status.test.js      # free text and screen choice -> one state (70 checks)
node tests/identify.test.js    # OCR text and descriptions -> state, confidence, entry path (25 checks)
node tests/engine.test.js      # legacy rule-engine smoke test
```

## Next development steps

1. Expand country age rules from Google's complete country table and add a source-version checker.
2. Add per-factor attempt records and method-specific visible cooldown timestamps.
3. Add case CRUD and encrypted-at-rest storage if multi-user/cloud deployment is required.
4. Add accessibility and browser/device compatibility testing.
5. Review the source registry periodically; official Help pages can change.

## Chrome response reader

The repository also contains a companion Manifest V3 extension in `chrome-extension/`. It reads only selected visible headings and alert/status messages from Google sign-in/recovery pages after the user clicks the extension action. It does not read input values, passwords, one-time codes, backup codes, cookies, browser history, or network traffic. Email addresses and phone-like numeric sequences in captured text are redacted.

Install it by downloading this repository ZIP, extracting it, opening `chrome://extensions`, enabling **Developer mode**, choosing **Load unpacked**, and selecting the extracted `chrome-extension` folder. Reload any Google tab that was already open before extension installation.

To use the bridge, capture a message on `accounts.google.com` or `myaccount.google.com`, then return to the Predictor's **Live Google response** tab and choose **Import from Chrome**. The extension stores the report locally and transfers it only when the user requests import.

The classification is heuristic, not an official Google account-status API. A generic “account not found” message is not proof that an account was deleted; a password or 2-Step Verification challenge is not proof of successful sign-in. Users must review the actual Google message before applying findings to a case.

## One-click bookmarklet

The website includes a self-contained bookmarklet builder in the **Live Google response** panel. Copy the generated code, create a new Chrome bookmark, paste the code into its URL field, and save it as **Google Recovery Reader**. While viewing a Google account/sign-in/recovery page, click the bookmark. It opens the Predictor in a new tab with the captured report.

The bookmarklet asks you to confirm the account email or username in a prompt (pre-filled with the first visible email when available). The report includes that user-confirmed identifier, visible page text (bounded to a short excerpt), title/path/language, visible headings and alerts, email addresses rendered as visible page text, and matching status signals. Phone-like numbers and long numeric strings are redacted. No form values, password/OTP/backup-code inputs, cookies, hidden account metadata, or network traffic are read. The report is transferred in the target site's URL fragment, which is removed immediately after import.

When Google Account settings content is visible on myaccount.google.com, the reader can report a signed-in session as visible evidence.

Only visible evidence is classified. A message such as “Couldn't find your Google Account” is not proof of deletion; a password or second-step challenge is not proof of full access. Review the captured text before applying anything to the case. The tool does not bypass Google's security challenges or query private account state by username.


## Add the bookmarklet from the website

In the Predictor's **Live Google response** panel, click **Copy account-status checker code**. For a simpler setup, drag the adjacent **Drag this to the bookmarks bar** link directly onto Chrome's bookmarks bar. Chrome does not allow a website to silently write a bookmark into a user's profile, so the user must perform this one-time drag or create/paste step. After it is saved, the bookmark runs with one click on a Google account page.
