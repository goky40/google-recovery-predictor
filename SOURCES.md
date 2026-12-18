# Sources and rule provenance

Reviewed: 2026-11-30. Official Google Help pages are treated as the policy baseline. Google Account Community / Product Expert posts are labeled as community observations and are not converted into official rules.

## Official Google sources

| Topic | Source | Used for |
|---|---|---|
| Account recovery and attempt count | https://support.google.com/accounts/answer/7682439 | Wrong guesses do not end the process; no limit to account-recovery attempts; personal vs organization accounts; child account recovery |
| Familiar device/location | https://support.google.com/accounts/answer/7299973 | Familiar device, browser and location recommendations |
| 2-Step Verification recovery | https://support.google.com/accounts/answer/185834 | Lost phone alternatives, trusted device, security key, passkey and possible 3–5 business-day verification; a passkey created on another device is listed as a backup option; "use a device you marked as trusted and go to account recovery" |
| Security Hold | https://support.google.com/accounts/answer/9412469 | Hold may last hours or days; actual displayed hold takes precedence |
| Age requirements | https://support.google.com/accounts/answer/1350409 | Country-specific minimum age; Egypt 15+, default 13+ for countries not listed |
| Age disablement | https://support.google.com/accounts/answer/1333913 | 14-day grace period; 30 days after disablement before account information deletion; ID / credit-card methods |
| Family Link supervision | https://support.google.com/families/answer/9055704 | Parent supervision and stopping supervision; under-18 parent approval |
| Deleted account | https://support.google.com/accounts/answer/6236295 | Recently deleted account may be recoverable; no guaranteed day count |
| Inactive account | https://support.google.com/accounts/answer/12418290 | Two-year inactivity policy for personal accounts |
| Recovery information | https://support.google.com/accounts/answer/183723 | Previous recovery info may receive codes for 7 days; new recovery phone may take up to 7 days; selfie video and recovery contact |
| Recovery contacts | https://support.google.com/accounts/answer/16590793 | 7-day invitation validity and 7-day post-acceptance wait |
| Recovery selfie video | https://support.google.com/accounts/answer/16675622 | Must be preconfigured; availability exclusions and conditions |
| Passkeys | https://support.google.com/accounts/answer/13548313 | A passkey does not change or remove existing factors; `Try another way` returns to earlier sign-in choices; a suspicious passkey is disabled with a 30-day confirmation window |
| Hacked account | https://support.google.com/accounts/answer/6294825 | Changed account information, account recovery, security review, suspicious method warning window |

## Community observations

| Topic | Source | Treatment |
|---|---|---|
| Recovery cooldown anecdotes | https://support.google.com/accounts/community-guide/464986128 | Community guidance only; some contributors suggest waiting several days after specific errors. It is not a universal Google policy and the predictor does not automatically impose that wait. |
| Recent hacked-account case | https://support.google.com/mail/thread/465097452/my-google-account-has-been-hacked-and-compromised | Example of Product Expert guidance; not proof that every account receives the same recovery options. |

## Critical distinctions in the engine

- Account recovery attempt count is not used to calculate a lockout. Google explicitly says there is no limit to account-recovery attempts.
- A visible error such as “too many attempts” is recorded as a user-observed restriction, but the engine does not invent a universal cooldown.
- The 3–5 business-day duration is only presented for the specific lost-2SV/no-alternative-factor context described by Google; it is not converted to a calendar deadline because business-day calendars and actual review start can vary.
- Security Hold is calculated only from the date/time Google actually displays.
- Age verification and account ownership verification are separate.
- The 14-day age grace period and 30-day post-disablement data deletion period are separate from deleted-account recovery.
- Device, browser, network and country are context signals, not deterministic allow/deny rules.
- A passkey that lived on a device that was reset or replaced is not treated as an available factor. Google still counts "a passkey created on another device" when it is synced through a credential manager, so that route is described, not ruled out.
- A method Google is asking the user to insert (a security key, for example) is not treated as a method the user holds.