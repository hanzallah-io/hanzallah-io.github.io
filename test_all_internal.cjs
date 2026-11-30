const { chromium } = require('playwright');

const internalPaths = [
  // From root
  '/assets/resume.pdf',
  '/assets/logo.png?v=3',
  '/favicon-32.png?v=3',
  '/favicon-48.png?v=3',
  '/favicon.ico?v=3',
  '/apple-touch-icon.png?v=3',
  '/intros/shared/frame.css',
  '/glimpse.css',
  '/glimpse.js',

  // From /site/
  '/site/assets/themes/blackmoney.svg',
  '/site/assets/themes/paper.svg',
  '/site/assets/themes/sora.svg',
  '/site/assets/themes/circuit.svg',
  '/site/assets/themes/amber.svg',
  '/site/assets/themes/indigo.svg',
  '/site/assets/themes/crimson.svg',
  '/site/assets/themes/slate.svg',
  '/site/shots/architecture.png',
  '/site/shots/wazuh-detection.png',
  '/site/shots/suricata-alert.png',
  '/site/shots/forensic-analysis.png',
  '/site/shots/homelab-pihole-dashboard.png',
  '/site/shots/homelab-pihole-query-log.png',
  '/site/shots/homelab-nas-smb-conf.png',
  '/site/shots/homelab-nas-windows-share.png',
  '/site/shots/homelab-backups-job.png',
  '/site/shots/homelab-pvesm-status.png',
  '/site/shots/homelab-reverse-proxy-lab-https.png',
  '/site/shots/homelab-reverse-proxy-nginx-log.png',
  '/site/shots/homelab-tailscale-status.png',
  '/site/shots/homelab-tailscale-machines.png',

  // API endpoints
  '/api/seen'
];

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  console.log('=== Testing all internal paths ===\n');
  let has404 = false;

  for (const path of internalPaths) {
    try {
      const response = await page.request.get(`http://localhost:8000${path}`);
      const status = response.status();
      const icon = status === 200 ? '✅' : '❌';
      if (status === 404) has404 = true;
      console.log(`  ${icon} [${status}] ${path}`);
    } catch (e) {
      console.log(`  ❌ [ERROR] ${path} - ${e.message}`);
      has404 = true;
    }
  }

  await browser.close();
  console.log('\n=== Summary ===');
  if (!has404) {
    console.log('✅ All internal paths return 200!');
  } else {
    console.log('❌ Some paths returned 404 - see above');
  }
}

run().catch(console.error);