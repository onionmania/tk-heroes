const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => { newGame('shu', 'normal'); show('map'); refreshMap(); recruitFlow([GENERALS.lvbu, GENERALS.zhangliao], false); });
  await p.waitForTimeout(900); await p.screenshot({ path: '/tmp/pz.png' });
  await b.close();
})();
