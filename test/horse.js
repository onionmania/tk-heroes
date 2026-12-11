const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(600);
  await p.evaluate(() => { newGame('shu', 'normal'); G.tutorial = false; show('map'); refreshMap(); window.__h = horseReward(1); });
  await p.waitForTimeout(400); await p.screenshot({ path: 'test/horse.png' });
  console.log(await p.evaluate(() => JSON.stringify([G.roster, G.horses, G.spareHorse])));
  await b.close();
})();
