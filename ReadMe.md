# Paid Pain Assessment

Paid Pain Assessment is a browser-based wellness intake form for Naturallee Goode. It helps prospective clients describe where they feel discomfort, share their wellness goals, and book a consultation. The intake gives the provider context before the appointment.

- **Sponsor:** Mia Miller, Naturallee Goode
- **CS 495 team:** Griffen Bon, Girwan Dhakal, Jay Roy, and Lily Oswald

## Delivered features

- A guided intake form for pain details, daily triggers, wellness goals, consultation preferences, and consent.
- An interactive 3D body map with body-area selection and optional side and provider-assisted muscle selection.
- Optional upper- and lower-body movement scans for wellness education.
- EmailJS intake submission, a confirmation summary, and Calendly consultation booking.
- A printable QR code that points clients to the assessment.

## Deployment status

The [production assessment form](https://naturalleegoode.com/pain-assessment) is available on the Naturallee Goode website. See the [deployment guide](docs/deployment-guide/Deployment.md) for configuration details.

**QR code:** [PNG for digital use](assets/qr-codes/project-qr-code.png) · [SVG for print](assets/qr-codes/project-qr-code.svg) · [QR code verification](docs/qr-code-generation.md)

## Handoff documentation

| Document | What it covers |
| --- | --- |
| [User guide](docs/user-guide/README.md) | Completing the intake, using the body map and optional scans, and scheduling a consultation |
| [Development guide](docs/development-guide/Development.md) | Code structure, local setup, and maintenance |
| [BigCommerce deployment guide](docs/deployment-guide/BigCommerce.md) | Building and checking the pasteable page |
| [EmailJS setup](docs/deployment-guide/EMAILJS_SETUP.md) | Configuring intake email delivery |
| [Deployment costs](docs/deployment-guide/costs.md) | Hosting and third-party service costs |
| [Testing guide](docs/development-guide/Testing.md) and [test plan](docs/testing/test-plan.md) | Running checks and verifying the intake, submission, and booking flows |
| [Handoff FAQ](docs/faq/README.md) | Account ownership, data handling, service limits, and troubleshooting |
| [Cybersecurity assessment](docs/security/security-assessment.md) | Intake data flow, safeguards, and open risks |
| [Security maintenance checklist](docs/security/maintenance-checklist.md) | Recurring security checks and incident response |

## Project and Iteration 3 records

- [GitHub Project](https://github.com/orgs/Naturallee-Goode/projects/1) · [Remaining Backlog](https://github.com/orgs/Naturallee-Goode/projects/1/views/12)
- [Iteration 3 planning](course/iterations/iteration-3/planning.md) · [Review](course/iterations/iteration-3/review.md) · [Retrospective](course/iterations/iteration-3/retrospective.md)
- [Iteration 3 presentation PDF](course/presentations/iteration-3-presentation.pdf)
- [Final demo video](https://youtu.be/lbzOq0-Rc1g)

## BigCommerce handoff build

The updated main form can be generated as one HTML file for BigCommerce. The build combines `src/index.html`, the two CSS files, and the project's JavaScript modules into `dist/pain-assessment-bigcommerce.html`. The generated `dist/` folder is ignored by Git. The scanner pages remain separate, and the 26.6 MB anatomy model stays on the original developer's external host. See the [BigCommerce deployment guide](docs/deployment-guide/BigCommerce.md) for the complete handoff.

```sh
npm ci
npm run build:bigcommerce
python3 -m http.server 8000 --directory dist
```

Preview <http://localhost:8000/pain-assessment-bigcommerce.html> over HTTP. The generated file contains EmailJS placeholders and three client-provided Calendly links for 15-, 30-, and 60-minute sessions. Their displayed durations were checked on the public Calendly pages. Set approved EmailJS values in a local deployment copy only; do not commit that copy. The recipient is fixed in the EmailJS template, never supplied by the browser. The sponsor's EmailJS service must be connected and tested before real submissions will work.

For a presentation with no email delivery, run `npm run demo:bigcommerce` and open <http://127.0.0.1:4000/>. A visible banner marks the demo, and the local server simulates EmailJS success without sending or storing intake answers. Use synthetic answers only. This demo behavior is separate from the pasteable production HTML.

The build and demo commands live in `scripts/build-bigcommerce.mjs` and `scripts/serve-bigcommerce-demo.mjs`. Rebuild after any source or deployment configuration changes. Back up the existing BigCommerce page content and test the generated page before replacing `/pain-assessment`; this repository does not publish or alter the production page.
