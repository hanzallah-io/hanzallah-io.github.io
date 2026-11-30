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

const pages = [
  { name: 'site', path: '/site/' },
  { name: 'site-whoami', path: '/site/#whoami' }
];

const outputDir = 'test-output';
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

async function run() {
  const browser = await chromium.launch({ headless: true });
  const results = [];

  for (const vp of viewports) {
    for (const page of pages) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1
      });
      const pageObj = await context.newPage();

      // Capture console errors
      const consoleErrors = [];
      pageObj.on('console', msg => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      pageObj.on('pageerror', err => {
        consoleErrors.push(err.message);
      });

      await pageObj.goto(`http://localhost:8000${page.path}`, { waitUntil: 'networkidle', timeout: 30000 });
      await pageObj.waitForTimeout(1000); // Wait for animations/layout

      // Get layout info
      const info = await pageObj.evaluate(() => {
        const editor = document.querySelector('.editor');
        const wheel = document.querySelector('.wheel');
        const buffer = document.querySelector('.buffer');
        const bar = document.querySelector('.bar');
        const frameTop = document.querySelector('.frame-top');
        const switchNav = document.querySelector('.switch');
        const brand = document.querySelector('.brand');

        // Check media queries
        const mq899 = window.matchMedia('(max-width: 899px)').matches;
        const mq900 = window.matchMedia('(min-width: 900px)').matches;
        const mqPointerFine = window.matchMedia('(pointer: fine)').matches;
        const mqHover = window.matchMedia('(hover: hover)').matches;

        // Check body classes
        const bodyClasses = document.body.className;
        const editorClasses = editor ? editor.className : '';

        // Get computed styles
        const editorStyle = editor ? window.getComputedStyle(editor) : null;
        const wheelStyle = wheel ? window.getComputedStyle(wheel) : null;
        const bufferStyle = buffer ? window.getComputedStyle(buffer) : null;
        const barStyle = bar ? window.getComputedStyle(bar) : null;

        return {
          viewport: { innerWidth: window.innerWidth, innerHeight: window.innerHeight, devicePixelRatio: window.devicePixelRatio },
          mediaQueries: { mq899, mq900, mqPointerFine, mqHover },
          bodyClasses,
          editorClasses,
          editorGridTemplateColumns: editorStyle ? editorStyle.gridTemplateColumns : null,
          wheelDisplay: wheelStyle ? wheelStyle.display : null,
          wheelWidth: wheel ? wheel.getBoundingClientRect().width : null,
          wheelHeight: wheel ? wheel.getBoundingClientRect().height : null,
          wheelOpacity: wheelStyle ? wheelStyle.opacity : null,
          bufferWidth: buffer ? buffer.getBoundingClientRect().width : null,
          bufferHeight: buffer ? buffer.getBoundingClientRect().height : null,
          barWidth: bar ? bar.getBoundingClientRect().width : null,
          frameTopWidth: frameTop ? frameTop.getBoundingClientRect().width : null,
          switchDisplay: switchNav ? window.getComputedStyle(switchNav).display : null,
          brandWidth: brand ? brand.getBoundingClientRect().width : null
        };
      });

      // Take screenshot
      const screenshotPath = `${outputDir}/${vp.name}_${page.name}.png`;
      await pageObj.screenshot({ path: screenshotPath, fullPage: true });

      results.push({ viewport: vp.name, page: page.name, ...info });
      console.log(`Done: ${vp.name} - ${page.name}`);
      console.log(`  MQ(899): ${info.mediaQueries.mq899}, MQ(900): ${info.mediaQueries.mq900}`);
      console.log(`  Editor grid: ${info.editorGridTemplateColumns}`);
      console.log(`  Wheel display: ${info.wheelDisplay}, opacity: ${info.wheelOpacity}, width: ${info.wheelWidth}`);
      console.log(`  Buffer width: ${info.bufferWidth}`);
      console.log(`  Switch display: ${info.switchDisplay}`);
      console.log(`  Errors: captured separately`);

      await context.close();
    }
  }

  await browser.close();

  // Save results
  fs.writeFileSync(`${outputDir}/results.json`, JSON.stringify(results, null, 2));
  console.log('\nAll tests complete. Results saved to test-output/results.json');

  // Print summary
  console.log('\n=== SUMMARY ===');
  for (const r of results) {
    const isWide = r.viewport.innerWidth >= 900;
    const wheelVisible = r.wheelDisplay !== 'none' && r.wheelOpacity !== '0';
    const twoCol = r.editorGridTemplateColumns && r.editorGridTemplateColumns.includes('minmax');
    console.log(`${r.viewport} (${r.page}): wide=${isWide}, twoCol=${twoCol}, wheelVisible=${wheelVisible}, switch=${r.switchDisplay}, errors=${r.consoleErrors.length}`);
  }
}

run().catch(console.error);