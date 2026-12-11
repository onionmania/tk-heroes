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
    const a = alive('P').find(u => u.gen.id === 'zhugeliang'), t = alive('E')[0];
    window.__poses = []; const iv = setInterval(() => { const v = a.pose || 0; if (__poses[__poses.length-1] !== v) __poses.push(v); }, 15);
    strike(a, t, { mult: 1, ranged: true }).then(() => { clearInterval(iv); __poses.push(a.pose); });
  });
  await p.waitForTimeout(300); await p.screenshot({ path: '/home/claude/ranged.png' });
  await p.waitForTimeout(2000); console.log(await p.evaluate(() => JSON.stringify(__poses)));
  await b.close();
})();
