const { chromium } = require('playwright');
const fs = require('fs');

const viewports = [
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: '1600x900', width: 1600, height: 900 },
  { name: '1366x768', width: 1366, height: 768 },
  { name: '1280x600', width: 1280, height: 600 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '375x812', width: 375, height: 812 }
];

const outputDir = 'test-output/after-fix';
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await context.newPage();

  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('http://localhost:8000/site/', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${outputDir}/${vp.name}_site.png`, fullPage: true });

    await page.goto('http://localhost:8000/site/#whoami', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${outputDir}/${vp.name}_site-whoami.png`, fullPage: true });

    console.log(`Captured ${vp.name}`);
  }

  await browser.close();
  console.log('\nAll screenshots saved to', outputDir);
}

run().catch(console.error);