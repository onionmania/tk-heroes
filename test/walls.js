const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const [T, side] of [['desert', 'R'], ['river', 'L'], ['forest', 'N']]) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on('pageerror', e => console.log('PAGEERROR', e.message));
    await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(800);
    await p.evaluate(([t, s]) => { newGame('shu', 'normal'); G.tutorial = true; show('map'); refreshMap(); CITIES.xiangyang.terrain = t; openDeploy('xiangyang', 'attack'); window.__s = s; }, [T, side]);
    await p.waitForTimeout(300); await p.click('#btn-go'); await p.waitForTimeout(600);
    await p.evaluate(s => { B.bg = paintBattle(B.terrain, '#2f9e52', '#c9382e', s); }, side);
    await p.waitForTimeout(500);
    await p.screenshot({ path: '/tmp/w_' + side + '.png' }); await p.close();
  }
  await b.close();
})();
