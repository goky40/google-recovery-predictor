# Google Response Reader (Chrome extension)

Companion extension for [Google Recovery Predictor](https://goky40.github.io/google-recovery-predictor/).

## Install (unpacked)

1. Download and extract the project repository ZIP.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode**.
4. Select **Load unpacked** and choose the `chrome-extension` folder.
5. Pin **Google Recovery Predictor — Response Reader** to the toolbar.

## Use

1. Open the Google sign-in or account-recovery page in Chrome.
2. Continue manually until Google displays a message or challenge.
3. Click the extension icon, then **Read visible Google response**.
4. Return to the Predictor website and open **Live Google response**.
5. Select **Import from Chrome**. Review the detected result. Only click **Apply to current case** when the interpretation matches what Google displayed.

The extension does not enter the account identifier, submit forms, click Google challenges, or bypass authentication. It only reads a limited set of visible headings and alert/status elements after the user presses the read button.

## Scope and privacy

- Access is limited to `accounts.google.com`, `myaccount.google.com`, and this Predictor GitHub Pages site.
- It does not read form values, password fields, OTP fields, backup codes, cookies, browser history, or network traffic.
- Email addresses and phone-like/long numeric sequences found in message text are redacted before storage.
- The report remains in Chrome's local extension storage and is transferred to the Predictor only when the user presses Import.
- Do not treat a generic “account not found” message as proof that an account was deleted. The extension classifies messages, not account ownership or Google's private account state.

## Development

Manifest V3. No remote code, external services, analytics, or third-party libraries.