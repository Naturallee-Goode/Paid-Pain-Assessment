const { chromium } = require('playwright')

async function main() {
  process.stdout.write('Launching Chromium\n')
  const browser = await chromium.launch({ headless: true })
  process.stdout.write('Chromium launched\n')
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  page.setDefaultTimeout(10000)
  const diagnostics = { console: [], pageErrors: [], failedRequests: [], badResponses: [] }
  page.on('console', message => {
    if (['warning', 'error'].includes(message.type())) diagnostics.console.push(`${message.type()}: ${message.text()}`)
  })
  page.on('pageerror', error => diagnostics.pageErrors.push(error.message))
  page.on('requestfailed', request => diagnostics.failedRequests.push(`${request.url()}: ${request.failure()?.errorText}`))
  page.on('response', response => {
    if (response.status() >= 400) diagnostics.badResponses.push(`${response.status()} ${response.url()}`)
  })

  try {
    const response = await page.goto('http://127.0.0.1:4000/', { waitUntil: 'domcontentloaded', timeout: 10000 })
    process.stdout.write(`Page responded ${response.status()}\n`)
    await page.locator('[role="status"]').filter({ hasText: 'DEMO MODE' }).waitFor({ timeout: 10000 })
    process.stdout.write('Demo banner visible\n')
    await page.locator('#fullName').fill('Demo Client')
    process.stdout.write('Name filled\n')
    await page.locator('#email').fill('demo@example.test')
    await page.locator('#phone').fill('3125550123')
    await page.locator('[data-area="shoulder"]').evaluate(button => button.click())
    process.stdout.write('Area selected\n')
    await page.locator('input[name="wellnessGoal"]').first().check()
    await page.locator('input[name="consultationPreference"][value="quick-check"]').check()
    await page.locator('input[name="disclaimerAgreement"]').check()
    await page.locator('#intakeForm').evaluate(form => form.requestSubmit())
    process.stdout.write('Form submitted to local mock\n')
    const confirmation = await page.locator('#thankYouMessage').isVisible()
    const alert = await page.locator('.alert').first().textContent().catch(() => '')
    const bookingUrl = await page.locator('#calendlyContainer [data-url]').getAttribute('data-url').catch(() => null)
    const result = {
      httpStatus: response.status(),
      confirmation,
      alert,
      bookingUrl,
      diagnostics,
    }
    process.stdout.write(JSON.stringify(result, null, 2) + '\n')
    if (!confirmation || bookingUrl !== 'https://calendly.com/goode-naturalleegoode/ortho-pain-assessment-call') process.exitCode = 1
    await page.close()

    const modelPage = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    const modelDiagnostics = { console: [], pageErrors: [], failedRequests: [], badResponses: [] }
    modelPage.on('console', message => {
      if (['warning', 'error'].includes(message.type())) modelDiagnostics.console.push(`${message.type()}: ${message.text()}`)
    })
    modelPage.on('pageerror', error => modelDiagnostics.pageErrors.push(error.message))
    modelPage.on('requestfailed', request => modelDiagnostics.failedRequests.push(`${request.url()}: ${request.failure()?.errorText}`))
    modelPage.on('response', response => {
      if (response.status() >= 400) modelDiagnostics.badResponses.push(`${response.status()} ${response.url()}`)
    })
    await modelPage.goto('http://127.0.0.1:4000/', { waitUntil: 'domcontentloaded', timeout: 10000 })
    let modelLoaded = false
    try {
      await modelPage.locator('#loadingOverlay').waitFor({ state: 'hidden', timeout: 60000 })
      modelLoaded = true
    } catch {}
    process.stdout.write(`Model check: ${JSON.stringify({ modelLoaded, diagnostics: modelDiagnostics })}\n`)
    if (!modelLoaded || modelDiagnostics.pageErrors.length || modelDiagnostics.badResponses.length) process.exitCode = 1
    await modelPage.close()

    const failurePage = await browser.newPage()
    failurePage.setDefaultTimeout(10000)
    await failurePage.goto('http://127.0.0.1:4000/', { waitUntil: 'domcontentloaded', timeout: 10000 })
    await failurePage.evaluate(() => {
      window.emailjs.send = async () => { throw { status: 412, text: 'simulated permission failure' } }
    })
    await failurePage.locator('#fullName').fill('Demo Client')
    await failurePage.locator('#email').fill('demo@example.test')
    await failurePage.locator('#phone').fill('3125550123')
    for (const selector of ['input[name="wellnessGoal"]', 'input[name="consultationPreference"][value="full-assessment"]', 'input[name="disclaimerAgreement"]']) {
      await failurePage.locator(selector).first().evaluate(input => {
        input.checked = true
        input.dispatchEvent(new Event('change', { bubbles: true }))
      })
    }
    await failurePage.locator('#intakeForm').evaluate(form => form.requestSubmit())
    await failurePage.locator('.alert-error').waitFor({ state: 'visible' })
    const failureResult = {
      confirmation: await failurePage.locator('#thankYouMessage').isVisible(),
      formVisible: await failurePage.locator('#intakeForm').isVisible(),
      alert: await failurePage.locator('.alert-error').textContent(),
    }
    process.stdout.write(`Simulated 412: ${JSON.stringify(failureResult)}\n`)
    if (failureResult.confirmation || !failureResult.formVisible) process.exitCode = 1
  } finally {
    await browser.close()
  }
}

main().catch(error => {
  process.stderr.write(`${error.stack}\n`)
  process.exitCode = 1
})
