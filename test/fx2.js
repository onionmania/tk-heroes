const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => { newGame('shu', 'normal'); G.tutorial = true; show('map'); refreshMap(); CITIES.xiangyang.terrain = 'plain'; openDeploy('xiangyang', 'attack'); });
  await p.waitForTimeout(400); await p.click('#btn-go'); await p.waitForTimeout(2500);
  await p.evaluate(() => { const e = B.units.filter(u => u.side === 'E'), m = B.units.filter(u => u.side === 'P'); addFx('chain', e[0].x, e[0].y - 50, 4000); addFx('charm', e[1].x, e[1].y - 50, 4000); addFx('heal', m[0].x + 110, m[0].y - 50, 4000); addFx('buff', m[1].x + 110, m[1].y - 50, 4000); addFx('guard', m[2].x + 110, m[2].y - 50, 4000); });
  await p.waitForTimeout(1900); await p.screenshot({ path: '/tmp/fy.png' });
  await b.close();
})();
