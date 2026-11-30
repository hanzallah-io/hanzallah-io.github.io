const { chromium } = require('playwright');

const viewports = [
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: '1600x900', width: 1600, height: 900 },
  { name: '1366x768', width: 1366, height: 768 },
  { name: '1280x600', width: 1280, height: 600 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '375x812', width: 375, height: 812 }
];

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', err => {
    consoleErrors.push(err.message);
  });

  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('http://localhost:8000/site/', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);

    console.log(`${vp.name}: ${consoleErrors.length} errors`);
    if (consoleErrors.length > 0) {
      consoleErrors.forEach(e => console.log('  -', e));
    }

    // Also check #whoami
    await page.goto('http://localhost:8000/site/#whoami', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(500);
    console.log(`${vp.name} #whoami: ${consoleErrors.length} errors`);
    if (consoleErrors.length > 0) {
      consoleErrors.forEach(e => console.log('  -', e));
    }

    consoleErrors.length = 0; // Clear for next viewport
  }

  await browser.close();
  console.log('\nAll console error checks complete!');
}

run().catch(console.error);