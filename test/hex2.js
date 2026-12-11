const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message, e.stack));
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(400);
  await p.screenshot({ path: 'test/k01-title.png' });
  await p.evaluate(() => { newGame('wei', 'normal'); G.tutorial = true; G.roster.push('zhangliao', 'simayi', 'dianwei'); show('map'); refreshMap(); openDeploy('xiapi', 'attack'); });
  await p.click('#btn-go'); await p.waitForTimeout(1500);
  const xy = await p.evaluate(() => { const u = alive('P').find(u => u.gen.id === 'zhangliao') || alive('P')[0]; return [u.x, u.y - 30]; });
  await p.mouse.click(xy[0], xy[1]); await p.waitForTimeout(300);
  await p.screenshot({ path: 'test/k02-board.png' });
  await p.evaluate(() => { G.roster = Object.keys(GENERALS); startEnding(); }); await p.waitForTimeout(2500);
  await p.screenshot({ path: 'test/k03-ending.png' });
  await b.close();
})();
