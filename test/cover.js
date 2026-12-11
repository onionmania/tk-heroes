const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => { newGame('shu', 'normal'); G.tutorial = true; show('map'); refreshMap(); CITIES.xiangyang.terrain = 'plain'; openDeploy('xiangyang', 'attack'); });
  await p.waitForTimeout(400); await p.click('#btn-go'); await p.waitForTimeout(3000);
  const r = await p.evaluate(async () => {
    for (const k in B.cells) { B.cells[k].block = 0; B.cells[k].bush = false; }
    const archer = alive('E').find(u => u.type === 'A'), me = alive('P')[0];
    me.c = 5; me.r = 3; [me.x, me.y] = hexXY(5, 3); archer.c = 8; archer.r = 3; [archer.x, archer.y] = hexXY(8, 3);
    const open = coverOf(archer, me);
    B.cells[hkey(6, 3)].block = 1; const rock = coverOf(archer, me);
    B.cells[hkey(6, 3)].block = 0; B.cells[hkey(5, 3)].bush = true; const bush = coverOf(archer, me);
    B.cells[hkey(5, 3)].bush = false; B.cells[hkey(4, 3)].block = 2; const behindWrong = coverOf(archer, me);
    const dOpen = calcDmg(archer, me, 1, true); B.cells[hkey(6, 3)].block = 1; const dRock = calcDmg(archer, me, 1, true);
    await strike(archer, me, {});
    return { open, rock, bush, behindWrong, dOpen, dRock, pops: B.pops.map(x => x.text) };
  });
  console.log(JSON.stringify(r));
  await p.screenshot({ path: '/tmp/cov.png' });
  await b.close();
})();
