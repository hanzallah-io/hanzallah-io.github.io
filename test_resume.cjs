const { chromium } = require('playwright');

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  // Test resume link from intro page
  await page.goto('http://localhost:8000/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(500);

  const resumeLink = await page.$('a[href="/assets/resume.pdf"]');
  if (resumeLink) {
    const [response] = await Promise.all([
      page.waitForEvent('response', r => r.url().includes('resume.pdf')),
      resumeLink.click()
    ]);
    console.log('Intro page -> Resume:');
    console.log('  Status:', response.status());
    console.log('  Content-Type:', response.headers()['content-type']);
    console.log('  URL:', response.url());
  } else {
    console.log('No resume link found on intro page');
  }

  // Test resume link from site page
  await page.goto('http://localhost:8000/site/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(500);

  const resumeLink2 = await page.$('a[href="/assets/resume.pdf"]');
  if (resumeLink2) {
    const [response] = await Promise.all([
      page.waitForEvent('response', r => r.url().includes('resume.pdf')),
      resumeLink2.click()
    ]);
    console.log('\nSite page -> Resume:');
    console.log('  Status:', response.status());
    console.log('  Content-Type:', response.headers()['content-type']);
    console.log('  URL:', response.url());
  } else {
    console.log('No resume link found on site page');
  }

  await browser.close();
}

run().catch(console.error);