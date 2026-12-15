# Pain Assessment test plan

Written by: Girwan Dhakal

Check that clients can complete the intake, describe pain on the body map, and reach the right booking page. Use synthetic data for every submission.

## Setup and automated checks

Use Node.js 24 and run these commands from the repository root.

```sh
npm ci
npm run lint:html
npm run test:body-map
npx playwright install chromium
npm run test:browser
npm run test:intake
```

| Command | Expected result |
| --- | --- |
| `npm run lint:html` | The intake and both scanner pages pass HTML validation. |
| `npm run test:body-map` | Unit and DOM checks pass for selection, search, reset, and submission fields. |
| `npm run test:browser` | Chromium checks pass for body-map interactions, keyboard controls, and different screen widths. |
| `npm run test:intake` | The confirmation matches the body-area, muscle, and side fields sent to the EmailJS mock. |

Both browser suites start a local server. Run `test:intake` separately from the [CI workflow](../../.github/workflows/static-site-ci.yml).

## Manual checks

Use the local preview for layout and keyboard checks. Open the site over HTTP and wait for the 3D model to load. See the [development guide](../development-guide/Development.md).

| Check | Steps | Expected result |
| --- | --- | --- |
| Desktop and phone | Complete an area-only intake on desktop and a detailed intake on a phone. | Controls remain readable and usable. The page fits the screen without horizontal scrolling. |
| Keyboard | Tab through the form. Select an area, use muscle search, and clear the selection without a mouse. | Focus stays visible. The controls work with the keyboard. |
| Body map | Select an area without a muscle or side. In advanced view, select a muscle, then change areas. Rotate the model and select Clear Selection. | Muscle results match the current area. Changing areas clears the previous muscle and side. Clear Selection resets the map and camera and preserves other answers. |
| Required fields | Try to submit with a required field blank. Repeat with consent unchecked. | The form remains open and prompts for the missing field or consent. |
| Submission and retry | In a test environment, block requests to `api.emailjs.com` in browser DevTools. Submit the form, unblock requests, and retry. | The form shows an error and keeps the answers. A successful retry shows the confirmation with the correct selections. |
| Live email | Send one synthetic intake from the deployed form. Check the intended inbox with its owner. | The message arrives. Its intake details match the confirmation. |
| Booking | Submit once per consultation option. Open each calendar and check the event name and duration. | Quick Pain Check opens the 15-minute event. Movement & Relief opens the 30-minute event. Full Wellness Assessment opens the 60-minute event. |

## Evidence and results

- [Body-map layout and search](pbi-92-advanced-search-layout.md) and [model-load failure checks](issue-82.md)
- [Intake submission and confirmation](issue-86.md)
- [Earlier Calendly screenshots](evidence/pbi-107) and [deployment update](https://github.com/Naturallee-Goode/Paid-Pain-Assessment/issues/40)

Record the commit, date, device, browser, and result for each check. A check passes when it meets the expected result. Link a screenshot or log for failures and mark any skipped checks.
