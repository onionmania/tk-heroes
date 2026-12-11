const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message, e.stack));
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(300);
  const shot = n => p.screenshot({ path: `test/${n}.png` });
  await p.click('#btn-new'); await p.click('#diff-hard'); await p.waitForTimeout(150); await shot('d01-pick');
  await p.evaluate(() => {
    newGame('shu', 'normal'); G.tutorial = true; show('map'); refreshMap();
    const mine = ['guanyu', 'zhangfei', 'zhaoyun'].map(id => ({ gen: GENERALS[id], troops: 120 }));
    const foe = ['lvbu', 'gaoshun', 'chengong'].map(id => ({ gen: GENERALS[id], troops: 130 }));
    startBattle({ title: '하비 전투', terrain: 'river', mine, foe, sent: 360, castleSide: 'R', foeColor: FACTIONS.lvbu.color, onEnd: () => {} });
  });
  await p.waitForTimeout(1500);
  const tap = async (x, y) => { const r = await p.evaluate(() => { const r = document.getElementById('stage').getBoundingClientRect(); return [r.left, r.top, r.width / 1280]; }); await p.mouse.click(r[0] + x * r[2], r[1] + y * r[2]); };
  await tap(950, 340);
  for (const ms of [240, 120, 70, 60, 90, 150]) { await p.waitForTimeout(ms); await shot('d02-swing-' + ms); }
  await p.waitForTimeout(1500);
  await p.evaluate(() => { B.over = true; });
  await p.evaluate(() => { show('map'); recruitFlow([GENERALS.lvbu, GENERALS.chengong], false); });
  await p.waitForTimeout(300); await shot('d03-persuade');
  await p.evaluate(() => { const bs = document.querySelectorAll('#modal .btn'); bs[1].click(); });
  await p.waitForTimeout(500); await shot('d04-talking');
  await p.waitForTimeout(1200); await shot('d05-result');
  await p.evaluate(() => { G.roster = Object.keys(GENERALS); startEnding(); });
  await p.waitForTimeout(400); await shot('d06-ending-a');
  await p.waitForTimeout(2600); await shot('d07-ending-b');
  await b.close();
})();
