const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } });
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') { errs.push(m.text()); console.log('console.error:', m.text()); } });
  p.on('pageerror', e => { errs.push(e.message); console.log('PAGEERROR', e.message, e.stack); });
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(500);
  const shot = n => p.screenshot({ path: `test/${n}.png` });
  await shot('01-title');
  await p.click('#btn-new'); await p.waitForTimeout(300); await shot('02-pick');
  await p.click('#btn-start'); await p.waitForTimeout(400); await shot('03-intro');
  await p.click('#modal .btn'); await p.waitForTimeout(400); await shot('04-deploy-tut');
  await p.click('#btn-go'); await p.waitForTimeout(1800); await shot('05-battle');
  // tap an enemy (stage coords -> page coords)
  const tap = async (x, y) => { const r = await p.evaluate(() => { const r = document.getElementById('stage').getBoundingClientRect(); return [r.left, r.top, r.width / 1280]; }); await p.mouse.click(r[0] + x * r[2], r[1] + y * r[2]); };
  await tap(950, 200); await p.waitForTimeout(450); await shot('06-attack');
  await p.waitForTimeout(900);
  await shot('07-after');
  // use skill if ready
  for (let i = 0; i < 40; i++) {
    const st = await p.evaluate(() => ({ over: !B || B.over, input: !!(B && B.input), ready: !document.getElementById('bskill').disabled, scene }));
    if (st.scene !== 'battle') break;
    if (st.input) {
      if (st.ready) { await p.click('#bskill'); await p.waitForTimeout(500); await shot('08-skill'); const st2 = await p.evaluate(() => !!(B && B.input)); if (st2) await tap(950, 380); await p.waitForTimeout(700); await shot('09-skillfx'); }
      else { const ys = await p.evaluate(() => alive('E').map(e => e.y)); await tap(950, ys[0] - 60); }
    }
    await p.waitForTimeout(500);
  }
  await p.waitForTimeout(1500); await shot('10-result');
  console.log('scene', await p.evaluate(() => scene), 'errors', errs.length);
  await b.close();
})();
