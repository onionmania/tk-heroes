const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(500);
  await p.evaluate(() => { newGame('shu', 'normal'); G.tutorial = false; show('map'); refreshMap(); openDeploy('xiapi', 'attack'); });
  await p.waitForTimeout(300); await p.click('#btn-go'); await p.waitForTimeout(1600);
  // 관우를 적 바로 옆으로 옮기고 실제 공격 동작을 시킨다
  await p.evaluate(() => {
    const a = alive('P').find(u => u.gen.id === 'guanyu'), t = alive('E')[0];
    window.__a = a; window.__t = t;
    window.__run = strike(a, t, { mult: 1, ranged: false });
  });
  const shots = [];
  for (let i = 0; i < 14; i++) {
    await p.waitForTimeout(70);
    const pos = await p.evaluate(() => [__a.x + __a.dx, __a.y + __a.dy]);
    await p.screenshot({ path: `test/art-atk${i}.png`, clip: { x: Math.max(0, pos[0] - 150), y: Math.max(0, pos[1] - 200), width: 360, height: 260 } });
  }
  await b.close();
})();
