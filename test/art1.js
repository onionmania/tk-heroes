const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message, e.stack));
  p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(500);
  await p.evaluate(() => { newGame('shu', 'normal'); G.tutorial = false; show('map'); refreshMap(); openDeploy('xiapi', 'attack'); });
  await p.waitForTimeout(400);
  await p.screenshot({ path: 'test/art-deploy.png' });
  await p.click('#btn-go'); await p.waitForTimeout(1600);
  await p.screenshot({ path: 'test/art-battle.png' });
  // 관우를 골라 적 가까이로 이동 후 공격하는 장면
  await p.evaluate(() => { window.__gy = alive('P').find(u => u.gen.id === 'guanyu'); });
  const has = await p.evaluate(() => !!window.__gy);
  console.log('guanyu in battle', has);
  await b.close();
})();
