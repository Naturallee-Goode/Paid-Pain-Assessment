import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { build } from 'esbuild'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = path.join(root, 'src')
const output = path.join(root, 'dist', 'pain-assessment-bigcommerce.html')

// Keep EmailJS identifiers out of the repository. The generated HTML fails
// clearly until approved values are supplied in a local deployment copy.
const deploymentConfig = `
const EMAILJS_CONFIG = {
  publicKey: 'REPLACE_WITH_APPROVED_PUBLIC_KEY',
  serviceId: 'REPLACE_WITH_APPROVED_SERVICE_ID',
  templateId: 'REPLACE_WITH_APPROVED_TEMPLATE_ID',
}
const CALENDLY_URLS = {
  'quick-check': 'https://calendly.com/goode-naturalleegoode/ortho-pain-assessment-call',
  'movement-relief': 'https://calendly.com/goode-naturalleegoode/pain-and-movement-discovery-session',
  'full-assessment': 'https://calendly.com/goode-naturalleegoode/30min',
}
// Existing original-developer host; verify it loads before deploying.
const MODEL_URL = 'https://SamBillante.github.io/Paid-Pain-Assessment/assets/human-body2.glb'
export { EMAILJS_CONFIG, CALENDLY_URLS, MODEL_URL }
`

const bundle = await build({
  stdin: {
    contents: "import './script.js'; import './body-map-app.mjs';",
    resolveDir: src,
    sourcefile: 'bigcommerce-entry.mjs',
    loader: 'js',
  },
  bundle: true,
  splitting: false,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  external: ['three', 'three/*'],
  write: false,
  outfile: 'bigcommerce-bundle.js',
  plugins: [{
    name: 'deployment-config',
    setup(build) {
      build.onLoad({ filter: /[\\/]app-config\.mjs$/ }, () => ({ contents: deploymentConfig, loader: 'js' }))
    },
  }],
})

if (bundle.outputFiles.length !== 1) throw new Error('Expected exactly one JavaScript bundle')
const javascript = bundle.outputFiles[0].text
if (/<\/script/i.test(javascript)) throw new Error('Bundled JavaScript would close the inline script tag')

const [template, styles, controls] = await Promise.all([
  readFile(path.join(src, 'index.html'), 'utf8'),
  readFile(path.join(src, 'styles.css'), 'utf8'),
  readFile(path.join(src, 'body-area-controls.css'), 'utf8'),
])
const replaceOnce = (input, pattern, replacement, label) => {
  const matches = input.match(new RegExp(pattern.source, 'g')) || []
  if (matches.length !== 1) throw new Error(`Expected one ${label}; found ${matches.length}`)
  return input.replace(pattern, replacement)
}

let html = template
html = replaceOnce(html, /<link rel="stylesheet" href="styles\.css">/, `<style>\n${styles}\n${controls}\n</style>`, 'main stylesheet')
html = replaceOnce(html, /\s*<link rel="stylesheet" href="body-area-controls\.css">/, '', 'body-area stylesheet')
html = replaceOnce(html, /<script type="module" src="script\.js"><\/script>\s*<script type="module" src="body-map-app\.mjs\?v=\d+"><\/script>/, `<script type="module">\n${javascript}\n</script>`, 'module entries')
html = replaceOnce(html, /href="upperbodyscan\.html"/, 'href="/upper-body-scan/"', 'upper scanner link')
html = replaceOnce(html, /href="lowerbodyscan\.html"/, 'href="/lower-body-scan/"', 'lower scanner link')
html = replaceOnce(html, /info@naturalleegoode\.com/, 'goode@naturalleegoode.com', 'public contact address')
html = html.replace(/^[ \t]+$/gm, '')

await mkdir(path.dirname(output), { recursive: true })
await writeFile(output, html)
console.log(`Built ${path.relative(root, output)} (${Buffer.byteLength(html)} bytes)`)
