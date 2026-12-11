const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message, e.stack));
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(400);
  const shot = n => p.screenshot({ path: `test/${n}.png` });
  const tap = async (x, y) => { const r = await p.evaluate(() => { const r = document.getElementById('stage').getBoundingClientRect(); return [r.left, r.top, r.width / 1280]; }); await p.mouse.click(r[0] + x * r[2], r[1] + y * r[2]); };
  await p.click('#btn-new'); await p.waitForTimeout(200); await shot('b02-pick');
  await p.click('#btn-start'); await p.waitForTimeout(300);
  await p.click('#modal .btn'); await p.waitForTimeout(300); await shot('b04-deploy');
  await p.click('#btn-go'); await p.waitForTimeout(1700);
  let shots = 0;
  for (let i = 0; i < 80; i++) {
    const st = await p.evaluate(() => ({ input: !!(B && B.input), ready: !document.getElementById('bskill').disabled, scene, cut: !!(B && B.cut) }));
    if (st.scene !== 'battle') break;
    if (st.cut && shots < 1) { await shot('b08-cutin'); shots++; }
    if (st.input) {
      if (st.ready) { await shot('b07-ready'); await p.click('#bskill'); await p.waitForTimeout(420); await shot('b08b-cut'); const st2 = await p.evaluate(() => !!(B && B.input)); if (st2) { await shot('b08c-target'); const ys = await p.evaluate(() => alive('E').map(e => e.y)); await tap(950, ys[0] - 60); await p.waitForTimeout(500); await shot('b08d'); } await p.waitForTimeout(1100); await shot('b09-fx'); }
      else { const ys = await p.evaluate(() => alive('E').map(e => e.y)); await tap(950, ys[ys.length - 1] - 60); }
    }
    await p.waitForTimeout(300);
  }
  await p.waitForTimeout(1600);
  await p.click('#modal .btn'); await p.waitForTimeout(300); await shot('b11-help');
  await p.click('#modal .btn'); await p.waitForTimeout(300); await shot('b12-map');
  await tap(300, 565); await p.waitForTimeout(300); await shot('b13-city');
  await p.click('#citypanel [data-act=attack]'); await p.waitForTimeout(300); await shot('b14-deploy');
  await p.click('#btn-depback'); await p.waitForTimeout(200);
  await p.click('#btn-dex'); await p.waitForTimeout(300); await shot('b15-dex');
  await p.click('#btn-dexclose');
  await p.click('#btn-scout'); await p.waitForTimeout(600); await shot('b16-scout');
  await b.close();
})();
