const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const [,, url, out, w, h] = process.argv;
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: +w || 1280, height: +h || 720 } });
  p.on('console', m => console.log('console:', m.text()));
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto(url); await p.waitForTimeout(600);
  await p.screenshot({ path: out });
  await b.close();
})();
