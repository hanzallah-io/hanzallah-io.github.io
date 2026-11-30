const { chromium } = require('playwright');

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  // Test resume link from site/#whoami (ls links/ output)
  await page.goto('http://localhost:8000/site/#whoami', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);

  // Find the resume link in the ls links output
  const resumeLink = await page.$('a[href="/assets/resume.pdf"]');
  if (resumeLink) {
    const [response] = await Promise.all([
      page.waitForEvent('response', r => r.url().includes('resume.pdf')),
      resumeLink.click()
    ]);
    console.log('Site #whoami -> Resume:');
    console.log('  Status:', response.status());
    console.log('  Content-Type:', response.headers()['content-type']);
    console.log('  URL:', response.url());
  } else {
    console.log('No resume link found on site #whoami');
  }

  await browser.close();
}

run().catch(console.error);