const { chromium } = require('playwright');

async function run() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1
  });
  const page = await context.newPage();

  await page.goto('http://localhost:8000/site/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  // Debug: get all styles for wheel and editor
  const debug = await page.evaluate(() => {
    const wheel = document.querySelector('.wheel');
    const editor = document.querySelector('.editor');
    const pane = document.querySelector('.pane');
    const buffer = document.querySelector('.buffer');

    // Get all CSS rules that match .wheel
    const wheelStyles = window.getComputedStyle(wheel);
    const editorStyles = window.getComputedStyle(editor);
    const paneStyles = window.getComputedStyle(pane);
    const bufferStyles = window.getComputedStyle(buffer);

    // Check all stylesheets for .wheel rules
    const matchingRules = [];
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules || []) {
          if (rule.selectorText && rule.selectorText.includes('.wheel')) {
            matchingRules.push({
              selector: rule.selectorText,
              cssText: rule.cssText,
              media: rule.media ? rule.media.mediaText : 'all'
            });
          }
        }
      } catch (e) {
        // Cross-origin stylesheet
      }
    }

    return {
      wheel: {
        display: wheelStyles.display,
        opacity: wheelStyles.opacity,
        position: wheelStyles.position,
        width: wheelStyles.width,
        height: wheelStyles.height,
        minHeight: wheelStyles.minHeight,
        gridColumn: wheelStyles.gridColumn,
        gridRow: wheelStyles.gridRow,
        rect: wheel.getBoundingClientRect()
      },
      editor: {
        display: editorStyles.display,
        gridTemplateColumns: editorStyles.gridTemplateColumns,
        gridTemplateRows: editorStyles.gridTemplateRows,
        rect: editor.getBoundingClientRect()
      },
      pane: {
        display: paneStyles.display,
        gridColumn: paneStyles.gridColumn,
        gridRow: paneStyles.gridRow,
        rect: pane.getBoundingClientRect()
      },
      buffer: {
        display: bufferStyles.display,
        width: bufferStyles.width,
        rect: buffer.getBoundingClientRect()
      },
      matchingRules,
      mediaQueries: {
        mq899: window.matchMedia('(max-width: 899px)').matches,
        mq900: window.matchMedia('(min-width: 900px)').matches
      }
    };
  });

  console.log('=== DEBUG OUTPUT ===');
  console.log(JSON.stringify(debug, null, 2));

  await browser.close();
}

run().catch(console.error);