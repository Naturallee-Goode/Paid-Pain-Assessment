import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const htmlPath = path.join(root, 'dist', 'pain-assessment-bigcommerce.html')
const sdkTag = '<script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js"></script>'
const demoSdk = `<script>
// Local presentation demo only: no email is sent and no intake values are stored.
window.emailjs = { init() {}, async send() { return { status: 200 } } };
</script>`
const banner = `<div role="status" style="position:sticky;top:0;z-index:99999;background:#4b2d15;color:white;padding:12px 16px;text-align:center;font:bold 16px system-ui,sans-serif">DEMO MODE — No email will be sent. Use synthetic answers only.</div>`

const source = await readFile(htmlPath, 'utf8')
if (source.split(sdkTag).length !== 2) throw new Error('Expected exactly one EmailJS SDK tag in the generated HTML')
if (!source.includes('<body>')) throw new Error('Expected a body tag in the generated HTML')
const demo = source
  .replace(sdkTag, demoSdk)
  .replace('REPLACE_WITH_APPROVED_PUBLIC_KEY', 'demo-public-key')
  .replace('REPLACE_WITH_APPROVED_SERVICE_ID', 'demo-service-id')
  .replace('REPLACE_WITH_APPROVED_TEMPLATE_ID', 'demo-template-id')
  .replace('<body>', `<body>\n${banner}`)
const port = Number(process.env.DEMO_PORT || 4000)

createServer((request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname
  if (pathname !== '/' && pathname !== '/pain-assessment-bigcommerce.html') {
    response.writeHead(404).end('Not found')
    return
  }
  response.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
  }).end(demo)
}).listen(port, '127.0.0.1', () => {
  console.log(`Demo preview: http://127.0.0.1:${port}/`)
})
