const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(500);
  await p.evaluate(() => { newGame('shu', 'normal'); G.tutorial = false; show('map'); refreshMap(); openDeploy('xiapi', 'attack'); });
  await p.waitForTimeout(300); await p.click('#btn-go'); await p.waitForTimeout(1600);
  // 6칸 시험: 관우 4칸을 6칸처럼 늘려서 오류 없이 도는지만 확인
  await p.evaluate(() => { const s = genSprite(GENERALS.guanyu); s.frames = [0,1,1,2,2,0].map(i => s.frames[i]); s.wframes = null; genWhite(GENERALS.guanyu); const a = alive('P').find(u => u.gen.id === 'guanyu'); window.__r = strike(a, alive('E')[0], { mult: 1, ranged: false }); });
  await p.waitForTimeout(2500); console.log('ok');
  await b.close();
})();
