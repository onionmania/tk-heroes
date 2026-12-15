const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const T of (process.env.TS||'desert,river').split(',')) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on('pageerror', e => console.log('PAGEERROR', e.message));
    await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(800);
    await p.evaluate(t => { newGame('shu', 'normal'); G.tutorial = true; show('map'); refreshMap(); CITIES.xiangyang.terrain = t; openDeploy('xiangyang', 'attack'); }, T);
    await p.waitForTimeout(400); await p.click('#btn-go'); await p.waitForTimeout(2500);
    await p.screenshot({ path: '/tmp/bg_' + T + '.png' }); await p.close();
  }
  await b.close();
})();
