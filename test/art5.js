const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(600);
  await p.evaluate(() => {
    newGame('shu', 'normal'); G.tutorial = false; G.horses = ['guanyu'];
    G.roster = ['liubei','guanyu','zhangfei','zhaoyun','zhugeliang'];
    show('map'); refreshMap();
    startBattle({ title: '시험 전투', terrain: 'plain', mine: G.roster.map(id => ({ gen: GENERALS[id], troops: 100 })),
      foe: ['zhaoyun','liubei','caocao','zhangliao'].map(id => ({ gen: GENERALS[id], troops: 100 })), sent: 500, castleSide: 'N', foeColor: '#3060c0', onEnd: () => {} });
  });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: 'test/b0.png' });
  // 걷기 + 공격 + 맞기
  await p.evaluate(() => {
    const a = alive('P').find(u => u.gen.id === 'zhangfei'), t = alive('E').find(u => u.gen.id === 'zhaoyun');
    window.__a = a; t.c = 3; t.r = a.r; [t.x, t.y] = hexXY(3, a.r);
    walk(a, reachMap(a), hkey(2, a.r)).then(() => strike(a, t, { mult: 1, ranged: false }));
  });
  for (let i = 0; i < 10; i++) { await p.waitForTimeout(90); await p.screenshot({ path: `test/b${i+1}.png`, clip: { x: 60, y: 120, width: 520, height: 330 } }); }
  await p.waitForTimeout(1500);
  p.evaluate(() => endBattle(true));
  for (let i=0;i<4;i++){ await p.waitForTimeout(150); await p.screenshot({ path: `test/bwin${i}.png` }); }
  await b.close();
})();
