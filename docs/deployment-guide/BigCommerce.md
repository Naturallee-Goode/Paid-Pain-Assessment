# BigCommerce pain-assessment handoff

The main assessment is a raw-HTML BigCommerce web page at `/pain-assessment`. Its source is modular under `src/`; the pasteable page is generated from that source. The upper- and lower-body scanner pages remain separate BigCommerce pages.

## Build and preview

From the repository root, with Node.js 24 or newer:

```sh
npm ci
npm run build:bigcommerce
python3 -m http.server 8000 --directory dist
```

Open <http://localhost:8000/pain-assessment-bigcommerce.html>. The output is `dist/pain-assessment-bigcommerce.html`. The generated `dist/` folder is ignored by Git and is not included in the PR. The HTML contains the main form's CSS and project JavaScript inline. It still loads Three.js and EmailJS from CDNs, the Calendly widget, and the 26.6 MB anatomy model from the original developer's GitHub Pages URL. The model is not copied into BigCommerce or hosted again by this build.

The build script is `scripts/build-bigcommerce.mjs`. Its deployment configuration contains EmailJS placeholders and three client Calendly links. The public booking pages display 15 minutes for `/ortho-pain-assessment-call`, 30 minutes for `/pain-and-movement-discovery-session`, and 1 hour for `/30min`. The obsolete `?month=2026-11` suffix remains removed. Set approved EmailJS identifiers only in a local deployment copy of the generated HTML; do not commit or push that configured copy.

The EmailJS template sets the recipient on the EmailJS side. The browser payload does not include a recipient field. The sponsor must test that her connected email service can send; a 412 response is an EmailJS service or account issue that cannot be repaired by bundling the page. A failed send leaves the intake visible and does not show the success screen.

## Local presentation demo

If the EmailJS service is unavailable, run `npm run demo:bigcommerce` and open <http://127.0.0.1:4000/>. This local server serves the generated page with a visible **DEMO MODE** banner and replaces the EmailJS SDK with a mock that returns success without sending or storing an email. Use synthetic answers only. The mock is never written into the pasteable HTML file.

## Production handoff

1. Back up the entire existing BigCommerce Page Content for the `Schedule with me` page, including its settings.
2. Keep the page type as **Contain raw HTML entered in the text area below** and the URL as `/pain-assessment`.
3. Test the generated file locally over HTTP, including the model, body-area controls, form validation, reset, scanner links, and both booking destinations. Use only synthetic submissions with a working approved EmailJS service.
4. Prefer a separate BigCommerce test page before replacing the live page.
5. After client approval, paste the full contents of `dist/pain-assessment-bigcommerce.html` into the raw HTML editor. Recheck the public page. Restore the backup if anything fails.

The repository build does not publish to BigCommerce or GitHub Pages. The separate scanner pages and production credentials are outside this build.
