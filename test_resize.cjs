const { chromium } = require('playwright');

async function run() {
  const browser = await chromium.launch({ headless: true });

  // Test resize behavior
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1
  });
  const page = await context.newPage();

  await page.goto('http://localhost:8000/site/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1000);

  // Initial state at 1920x1080
  let state = await page.evaluate(() => ({
    width: window.innerWidth,
    wheelDisplay: window.getComputedStyle(document.querySelector('.wheel')).display,
    wheelWidth: document.querySelector('.wheel').getBoundingClientRect().width,
    bufferWidth: document.querySelector('.buffer').getBoundingClientRect().width,
    editorGrid: window.getComputedStyle(document.querySelector('.editor')).gridTemplateColumns,
    mq899: window.matchMedia('(max-width: 899px)').matches,
    switchDisplay: window.getComputedStyle(document.querySelector('.switch')).display
  }));
  console.log('Initial 1920x1080:', state);

  // Resize to 800x600 (narrow)
  await page.setViewportSize({ width: 800, height: 600 });
  await page.waitForTimeout(500);
  state = await page.evaluate(() => ({
    width: window.innerWidth,
    wheelDisplay: window.getComputedStyle(document.querySelector('.wheel')).display,
    wheelWidth: document.querySelector('.wheel').getBoundingClientRect().width,
    bufferWidth: document.querySelector('.buffer').getBoundingClientRect().width,
    editorGrid: window.getComputedStyle(document.querySelector('.editor')).gridTemplateColumns,
    mq899: window.matchMedia('(max-width: 899px)').matches,
    switchDisplay: window.getComputedStyle(document.querySelector('.switch')).display
  }));
  console.log('After resize to 800x600:', state);

  // Resize back to 1200x800 (wide)
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.waitForTimeout(500);
  state = await page.evaluate(() => ({
    width: window.innerWidth,
    wheelDisplay: window.getComputedStyle(document.querySelector('.wheel')).display,
    wheelWidth: document.querySelector('.wheel').getBoundingClientRect().width,
    bufferWidth: document.querySelector('.buffer').getBoundingClientRect().width,
    editorGrid: window.getComputedStyle(document.querySelector('.editor')).gridTemplateColumns,
    mq899: window.matchMedia('(max-width: 899px)').matches,
    switchDisplay: window.getComputedStyle(document.querySelector('.switch')).display
  }));
  console.log('After resize to 1200x800:', state);

  // Resize to 1280x600 (wide but short - the problematic case)
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.waitForTimeout(500);
  state = await page.evaluate(() => ({
    width: window.innerWidth,
    wheelDisplay: window.getComputedStyle(document.querySelector('.wheel')).display,
    wheelWidth: document.querySelector('.wheel').getBoundingClientRect().width,
    bufferWidth: document.querySelector('.buffer').getBoundingClientRect().width,
    editorGrid: window.getComputedStyle(document.querySelector('.editor')).gridTemplateColumns,
    mq899: window.matchMedia('(max-width: 899px)').matches,
    switchDisplay: window.getComputedStyle(document.querySelector('.switch')).display
  }));
  console.log('After resize to 1280x600:', state);

  // Resize to 1024x768 (wide)
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.waitForTimeout(500);
  state = await page.evaluate(() => ({
    width: window.innerWidth,
    wheelDisplay: window.getComputedStyle(document.querySelector('.wheel')).display,
    wheelWidth: document.querySelector('.wheel').getBoundingClientRect().width,
    bufferWidth: document.querySelector('.buffer').getBoundingClientRect().width,
    editorGrid: window.getComputedStyle(document.querySelector('.editor')).gridTemplateColumns,
    mq899: window.matchMedia('(max-width: 899px)').matches,
    switchDisplay: window.getComputedStyle(document.querySelector('.switch')).display
  }));
  console.log('After resize to 1024x768:', state);

  await browser.close();
  console.log('\nResize behavior test complete!');
}

run().catch(console.error);