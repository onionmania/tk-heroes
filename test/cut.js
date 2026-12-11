const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message, e.stack));
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(300);
  await p.evaluate(() => { newGame('shu', 'normal'); G.tutorial = true; show('map'); refreshMap(); openDeploy('xiangyang', 'attack'); });
  await p.waitForTimeout(300); await p.click('#btn-go'); await p.waitForTimeout(2500);
  const id = process.argv[2] || 'guanyu';
  await p.evaluate(id => { const u = alive('P').find(u=>u.gen.id===id) || alive('P')[0]; window.__p = cutIn(u, u.gen.skill[0]); }, id);
  for (const ms of [150, 300, 350, 150, 200, 400]) { await p.waitForTimeout(ms); await p.screenshot({ path: `test/cut-${ms}-${Date.now()%1000}.png` }); }
  await b.close();
})();
