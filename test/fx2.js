const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => { newGame('shu', 'normal'); G.tutorial = true; show('map'); refreshMap(); CITIES.xiangyang.terrain = 'plain'; openDeploy('xiangyang', 'attack'); });
  await p.waitForTimeout(400); await p.click('#btn-go'); await p.waitForTimeout(2500);
  await p.evaluate(() => { const e = B.units.filter(u => u.side === 'E'), m = B.units.filter(u => u.side === 'P'); addFx('dust', e[0].x, e[0].y + 30, 4000); addFx('smoke', e[1].x, e[1].y + 24, 4000); addFx('splash', e[2].x, e[2].y + 30, 4000); addFx('wind', m[0].x + 110, m[0].y - 50, 4000, { dir: 1 }); });
  await p.waitForTimeout(1500); await p.screenshot({ path: '/tmp/fy.png' });
  await b.close();
})();
