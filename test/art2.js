const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(500);
  await p.evaluate(() => { newGame('shu', 'normal'); G.tutorial = false; show('map'); refreshMap(); openDeploy('xiapi', 'attack'); });
  await p.waitForTimeout(300); await p.click('#btn-go'); await p.waitForTimeout(1600);
  const pos = await p.evaluate(() => { const u = alive('P').find(u => u.gen.id === 'guanyu'); window.__gy = u; return [u.x, u.y]; });
  console.log(pos);
  const angs = [0, -0.9, -1.6, 0.8, 2.1];
  for (let i = 0; i < angs.length; i++) {
    await p.evaluate(a => { window.__gy.wa = a; window.__gy.dx = 0; }, angs[i]);
    await p.waitForTimeout(120);
    await p.screenshot({ path: `test/art-wa${i}.png`, clip: { x: pos[0] - 130, y: pos[1] - 190, width: 330, height: 230 } });
  }
  await b.close();
})();
