const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message, e.stack));
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(300);
  const shot = n => p.screenshot({ path: `test/${n}.png` });
  await p.evaluate(() => {
    newGame('wu', 'normal'); G.tutorial = true; G.roster.push('zhugeliang', 'huangzhong', 'liubei', 'caocao', 'lvbu', 'diaochan', 'simayi'); G.gold = 900; G.fought = false;
    show('map'); refreshMap();
  });
  await p.waitForTimeout(200); await shot('c01-map');
  // battle with mixed types
  await p.evaluate(() => {
    const mine = ['zhugeliang', 'huangzhong', 'liubei'].map(id => ({ gen: GENERALS[id], troops: 120 }));
    const foe = ['dongzhuo', 'huaxiong', 'jiaxu'].map(id => ({ gen: GENERALS[id], troops: 150 }));
    startBattle({ title: '낙양 전투', terrain: 'plain', mine, foe, sent: 360, castleSide: 'R', foeColor: FACTIONS.dong.color, onEnd: () => { show('map'); refreshMap(); } });
    B.units.forEach(u => u.gauge = 100);
  });
  await p.waitForTimeout(1500); await shot('c02-battle');
  await p.click('#bskill'); await p.waitForTimeout(1500); await shot('c03-fireall');
  await p.waitForTimeout(1500);
  // huangzhong: skill strike needs target
  await p.click('#bskill'); await p.waitForTimeout(200); await shot('c04-skilltarget');
  const tap = async (x, y) => { const r = await p.evaluate(() => { const r = document.getElementById('stage').getBoundingClientRect(); return [r.left, r.top, r.width / 1280]; }); await p.mouse.click(r[0] + x * r[2], r[1] + y * r[2]); };
  await tap(950, 200); await p.waitForTimeout(1400); await shot('c05-arrow');
  await p.waitForTimeout(1200);
  await p.click('#bskill'); await p.waitForTimeout(1250); await shot('c06-heal');
  await p.waitForTimeout(2600); await shot('c07-foeturn');
  await p.waitForTimeout(1200); await shot('c08-foeturn2');
  await p.evaluate(() => { B.auto = true; speed = 30; if (B.input) { const i = B.input; B.input = null; i.res(autoChoice(i.u)); } });
  await p.waitForTimeout(3000);
  await p.evaluate(() => { G.fought = true; refreshMap(); openCity('xiapi'); });
  await p.waitForTimeout(200); await shot('c09-fought');
  await p.evaluate(() => { closeCity(); openDex('map'); dexSel = 'lvbu'; renderDex(); });
  await p.waitForTimeout(200); await shot('c10-dex');
  await p.evaluate(() => { show('map'); showEnding(); }); await p.waitForTimeout(300); await shot('c11-ending');
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(300); await shot('c12-phone');
  await b.close();
})();
