# Legacy multi-file deployment notes

For the current single-file BigCommerce handoff, use [BigCommerce.md](BigCommerce.md). The instructions below describe the older static-host layout and do not build the pasteable page.

# Deployment Documentation - Paid Pain Assessment by Noah Bradley

## Project Overview

This is a **static web application** — no backend server, no database, no build step. It consists of HTML, CSS, and JavaScript files that are served directly to the browser.

**What it does:**
- Presents a multi-section pain consultation intake form
- Links to webcam-based upper and lower body movement scanners (MediaPipe)
- Embeds a 3D anatomical body map (Three.js, loads a `.glb` model) for body part selection
- On submission, sends form data as an email via EmailJS
- Shows a confirmation screen with a Calendly booking widget

Because it is fully static, deployment is simple: put the files on any web server or static hosting provider and point a browser at them.

---

## External Resources & APIs

### Three.js — 3D Body Viewer
- **What:** Renders the interactive 3D anatomical model
- **Source:** CDN importmap in `index.html`
- **CDN:** `https://cdn.jsdelivr.net/npm/three@0.158.0/`
- **Cost:** Free, open source (MIT)
- **Requires account:** No

### EmailJS — Form Submission Emails
- **What:** Sends form submission data to `goode@naturalleegoode.com` when a user submits the form
- **Source:** CDN script tag in `index.html`
- **CDN:** `https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js`
- **Cost:**
  - Free tier: 200 emails/month, 2 email templates
  - Personal tier ($15/month): 1,000 emails/month
  - Professional tier ($35/month): 5,000 emails/month
- **Requires account:** Yes — see EmailJS Setup
- **Requires API keys:** Yes — 3 values needed (publicKey, serviceId, templateId)

### MediaPipe — Webcam Body Scanners
- **What:** Powers the joint angle detection in `upperbodyscan.html` and `lowerbodyscan.html`
- **Source:** CDN script tags in each scan page
- **CDN:** `https://cdn.jsdelivr.net/npm/@mediapipe/`
- **Cost:** Free, open source (Apache 2.0)
- **Requires account:** No
- **Privacy note:** All processing happens locally in the browser. No video is sent to any server.

### Calendly — Booking Widget
- **What:** Embedded booking calendar shown on the confirmation screen after form submission
- **Source:** Dynamically injected via `script.js` after form submission
- **URL hardcoded in script.js:** `https://calendly.com/goode-naturalleegoode/ortho-pain-assessment-call`
- **Cost:**
  - Free tier: Basic scheduling, limited features
  - Standard ($10/user/month): Customization, reminders, integrations
  - Teams ($16/user/month): Team scheduling features
- **Requires account:** Yes — the Calendly account belongs to the business owner
- **Requires API keys:** No — the widget embeds via a public URL. No code changes needed unless the Calendly URL changes.

### GLB Model File
- **What:** `assets/human-body2.glb` — the 3D anatomical model (~26 MB)
- **Source:** Stored locally in the repo under `assets/`
- **Cost:** N/A (already in the repo)
- **Note:** This file must be present and served alongside the other files. It is not loaded from a CDN.

---

## Running Locally

### Requirements
- A terminal
- Node.js installed (any version ≥ 14) **or** Python 3

Check if Node is installed:
```bash
node -v
```

If not installed:
```bash
brew install node        # macOS
# or download from https://nodejs.org
```

### Steps

**1. Clone the repository**
```bash
git clone https://github.com/Naturallee-Goode/Paid-Pain-Assessment.git
cd Paid-Pain-Assessment
```

**2. Start a local server**

With Node (recommended):
```bash
npx serve .
```

With Python:
```bash
python3 -m http.server 8080
```

**3. Open in browser**
```
http://localhost:3000    # npx serve
http://localhost:8080    # python
```

> **Why not just open index.html directly?**
> The 3D viewer loads a `.glb` file via a network request. Browsers block this when using `file://` protocol. A local server is required.

---

## EmailJS Setup

see [Deployment.docx](Deployment.docx)

---

## Deploying to a Live Environment

see [BigCommerce.md](BigCommerce.md)

---

## Environment Checklist

Use this checklist when setting up a new deployment:

**Required — Core Functionality**
- [ ] All files present. Currently: `animation-timing.mjs`, `area-muscle-search.mjs`, `body-area-config.mjs`, `body-area-controls.css`, `body-area-controls.mjs`, `body-area-focus.mjs`, `body-areas.js`, `body-map-app.mjs`, `body-map-store.mjs`, `body-side-filter.mjs`, `form-submission.mjs`, `index.html`, `lowerbodyscan.html`, `muscle-area-assignments.mjs`, `muscle-area-mapping.mjs`, `muscle-catalog.js`, `muscle-diagnoses.mjs`, `muscle-options.mjs`, `possible-issues-data.mjs`, `possible-issues.mjs`, `script.js`, `side-controls.mjs`, `styles.css`, `upperbodyscan.html`, `viewer.js`
- [ ] `assets/human-body2.glb` in Github (fetched by site at runtime)
- [ ] Files served via HTTPS (not `file://` protocol)
- [ ] HTTPS enabled (required for webcam access on mobile browsers)

**Required — Email Submissions**
- [ ] EmailJS account created at emailjs.com
- [ ] Email service connected (Gmail OAuth completed in EmailJS dashboard)
- [ ] Email template created with correct variable names
- [ ] `script.js` updated with real `publicKey`, `serviceId`, `templateId`

---
## Troubleshooting
 
**3D body map shows a black screen or never finishes loading**\
The `assets/human-body2.glb` file is grabbed from the previous github: 
https://SamBillante.github.io/Paid-Pain-Assessment/assets/human-body2.glb
If necessary, change the link to point to the current github page
