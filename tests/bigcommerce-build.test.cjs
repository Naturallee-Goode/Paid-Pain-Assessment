const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { JSDOM } = require('jsdom')

test('BigCommerce output is one self-contained application document with reviewed deployment settings', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'dist', 'pain-assessment-bigcommerce.html'), 'utf8')
  const document = new JSDOM(html).window.document
  const modules = [...document.querySelectorAll('script[type="module"]')]

  assert.equal(modules.length, 1)
  assert.equal(modules[0].hasAttribute('src'), false)
  assert.match(modules[0].textContent, /REPLACE_WITH_APPROVED_PUBLIC_KEY/)
  assert.match(modules[0].textContent, /REPLACE_WITH_APPROVED_SERVICE_ID/)
  assert.match(modules[0].textContent, /REPLACE_WITH_APPROVED_TEMPLATE_ID/)
  assert.match(html, /goode@naturalleegoode\.com/)
  assert.match(modules[0].textContent, /pain-and-movement-discovery-session/)
  assert.match(modules[0].textContent, /ortho-pain-assessment-call/)
  assert.equal(document.querySelectorAll('input[name="consultationPreference"]').length, 3)
  assert.deepEqual([...document.querySelectorAll('.session-duration')].map(node => node.textContent), ['15 minutes', '30 minutes', '60 minutes'])
  assert.match(modules[0].textContent, /goode-naturalleegoode\/30min/)
  assert.doesNotMatch(html, /to_email|SUBMISSION_RECIPIENT|month=2026-11/)
  assert.match(modules[0].textContent, /https:\/\/SamBillante\.github\.io\/Paid-Pain-Assessment\/assets\/human-body2\.glb/)
  assert.doesNotMatch(html, /griffen-bon|service_[A-Za-z0-9]+|template_[A-Za-z0-9]+/)
  assert.equal(document.querySelector('a[href="/upper-body-scan/"]')?.textContent.trim(), 'Upper Body Scan')
  assert.equal(document.querySelector('a[href="/lower-body-scan/"]')?.textContent.trim(), 'Lower Body Scan')
  assert.equal(document.querySelectorAll('link[rel="stylesheet"]').length, 0)
  assert.equal(document.querySelectorAll('style').length, 1)
  assert.match(document.querySelector('style').textContent, /\.session-duration/)
  assert.doesNotMatch(html, /src="(?:script\.js|body-map-app\.mjs)|href="(?:styles\.css|body-area-controls\.css)/)
  assert.deepEqual(JSON.parse(document.querySelector('script[type="importmap"]').textContent).imports.three,
    'https://cdn.jsdelivr.net/npm/three@0.158.0/build/three.module.js')
})
