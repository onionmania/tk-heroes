const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message, e.stack));
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(300);
  await p.evaluate(() => { newGame('wu', 'hard'); G.tutorial = true; G.turn = 20; G.roster = Object.keys(GENERALS).filter(id => Math.random() < .7 || GENERALS[id].f === 'wu'); startEnding(); });
  await p.waitForTimeout(3200); await p.screenshot({ path: 'test/e01.png' });
  await b.close();
})();
