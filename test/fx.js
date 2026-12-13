const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => { newGame('shu', 'normal'); G.tutorial = true; show('map'); refreshMap(); CITIES.xiangyang.terrain = 'plain'; openDeploy('xiangyang', 'attack'); });
  await p.waitForTimeout(400); await p.click('#btn-go'); await p.waitForTimeout(2500);
  await p.evaluate(() => { const e = B.units.filter(u => u.side === 'E'); window.__e = e; addFx('arrow', e[0].x, e[0].y - 50, 3000); addFx('firesea', e[1].x, e[1].y - 50, 3000); addFx('fire', e[2].x, e[2].y - 50, 3000); const pr = { kind: 'p-orb', x: 300, y: 300, t0: T, ms: 1e9, dir: 1 }; B.fx.push(pr); window.__pr = pr; const pa = { kind: 'p-arrow', x: 300, y: 450, t0: T, ms: 1e9, dir: 1 }; B.fx.push(pa); window.__pa = pa; });
  for (let i = 0; i < 4; i++) {
    await p.evaluate(() => { __pr.x += 120; __pr.y += 10; __pa.x += 120; __pa.y -= 20; });
    await p.waitForTimeout(700); await p.screenshot({ path: '/tmp/fx' + i + '.png' });
  }
  await b.close();
})();
