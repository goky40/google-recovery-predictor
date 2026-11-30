# Google Recovery Predictor — MVP 0.1.0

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
node tests/engine.test.js
```

## Next development steps

1. Expand country age rules from Google's complete country table and add a source-version checker.
2. Add per-factor attempt records and method-specific visible cooldown timestamps.
3. Add case CRUD and encrypted-at-rest storage if multi-user/cloud deployment is required.
4. Add accessibility and browser/device compatibility testing.
5. Review the source registry periodically; official Help pages can change.
