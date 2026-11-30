const { chromium } = require('playwright');

const pages = [
  { name: 'intro', path: '/' },
  { name: 'site', path: '/site/' },
  { name: 'site-whoami', path: '/site/#whoami' }
];

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  const results = [];

  for (const pg of pages) {
    await page.goto(`http://localhost:8000${pg.path}`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(500);

    // Get all links and images
    const resources = await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('a[href]')).map(a => ({
        type: 'link',
        href: a.getAttribute('href'),  // Get raw href attribute, not resolved
        text: a.textContent?.trim().slice(0, 50)
      }));
      const images = Array.from(document.querySelectorAll('img[src]')).map(img => ({
        type: 'image',
        src: img.getAttribute('src'),  // Get raw src attribute
        alt: img.alt
      }));
      const linkTags = Array.from(document.querySelectorAll('link[href]')).map(l => ({
        type: 'link-tag',
        href: l.getAttribute('href'),
        rel: l.rel
      }));
      const scripts = Array.from(document.querySelectorAll('script[src]')).map(s => ({
        type: 'script',
        src: s.getAttribute('src')
      }));
      const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map(s => ({
        type: 'stylesheet',
        href: s.getAttribute('href')
      }));
      return [...links, ...images, ...linkTags, ...scripts, ...styles];
    });

    // Check each resource
    for (const res of resources) {
      const url = res.href || res.src;
      if (!url || url.startsWith('mailto:') || url.startsWith('https://github.com/') || url.startsWith('https://linkedin.com/')) {
        // Skip external links
        results.push({ page: pg.name, ...res, status: 'skipped', note: 'external or mailto' });
        continue;
      }

      try {
        const response = await page.request.get(`http://localhost:8000${url}`);
        results.push({ page: pg.name, ...res, status: response.status() });
      } catch (e) {
        results.push({ page: pg.name, ...res, status: 'error', error: e.message });
      }
    }
  }

  await browser.close();

  // Group and display results
  console.log('\n=== LINK/RESOURCE CHECK RESULTS ===\n');
  const byPage = {};
  for (const r of results) {
    if (!byPage[r.page]) byPage[r.page] = [];
    byPage[r.page].push(r);
  }

  let has404 = false;
  for (const [page, resources] of Object.entries(byPage)) {
    console.log(`\n--- ${page} (${resources.length} resources) ---`);
    for (const r of resources) {
      const statusStr = r.status === 'skipped' ? 'SKIP' : (typeof r.status === 'number' ? r.status : 'ERR');
      const icon = r.status === 200 ? '✅' : (r.status === 'skipped' ? '⏭️' : '❌');
      if (r.status === 404) has404 = true;
      console.log(`  ${icon} [${statusStr}] ${r.type}: ${r.href || r.src}`);
      if (r.text) console.log(`      Text: "${r.text}"`);
    }
  }

  console.log('\n=== SUMMARY ===');
  if (!has404) {
    console.log('✅ No 404s found!');
  } else {
    console.log('❌ Found 404s - see above');
  }

  // Save detailed results
  const fs = require('fs');
  fs.writeFileSync('test-output/link-check.json', JSON.stringify(results, null, 2));
  console.log('\nDetailed results saved to test-output/link-check.json');
}

run().catch(console.error);