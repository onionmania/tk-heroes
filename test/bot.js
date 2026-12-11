const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const [,, nation, diff, kid, fill] = process.argv; const FILL = +(fill || 0.9);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } });
  let errs = 0;
  p.on('pageerror', e => { errs++; console.log('PAGEERROR', e.message, e.stack); });
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(300);
  
  await p.click('#btn-new'); await p.waitForTimeout(100);
  await p.click(`.ncard[data-id=${nation}]`); await p.click('#diff-' + diff); await p.click('#btn-start'); await p.waitForTimeout(100);
  const log = []; let failP = 0, okP = 0, lost = 0, won = 0, sent = 0, lostSol = 0, pre = 0;
  for (let step = 0; step < 12000; step++) {
    const st = await p.evaluate(() => {
      const m = document.getElementById('modal');
      return { scene, modal: m.classList.contains('on'), h2: m.querySelector('h2') ? m.querySelector('h2').textContent : '',
        gold: G ? G.gold : 0, sol: G ? G.soldiers : 0, cities: G ? myCities().length : 0, turn: G ? G.turn : 0, won: G ? G.won : false, roster: G ? G.roster.length : 0,
        pool: G ? G.pool.length : 0, fought: G ? G.fought : false, forge: G ? (G.forge || 0) : 0, fc: G ? forgeCost() : 0, sc: G ? scoutCost() : 0,
        att: G ? Object.keys(CITIES).filter(attackable).sort((a, b) => cityLevel(a) - cityLevel(b)) : [],
        need: G ? G.roster.map(id => capOf(GENERALS[id])).sort((a, b) => b - a).slice(0, 5).reduce((a, b) => a + b, 0) : 0 };
    });
    if (st.won && !st.modal) { console.log(`WON ${nation}/${diff} at turn ${st.turn} (${184 + Math.floor(st.turn / 12)}년), battles won ${won}, lost ${lost}, roster ${st.roster}, gold ${st.gold}, forge ${st.forge}`); break; }
    if (st.modal) {
      if (/설득 실패/.test(st.h2) && !st.seen) failP++;
      if (/설득 성공/.test(st.h2)) okP++;
      if (/졌어요|빼앗겼/.test(st.h2)) { lost++; console.log(`t${st.turn} LOSE ${st.h2} sol ${pre}->${st.sol}`); }
      if (/이겼다|지켰다/.test(st.h2)) { won++; console.log(`t${st.turn} win  cities ${st.cities} sol ${pre}->${st.sol} gold ${st.gold} roster ${st.roster} forge ${st.forge}`); }
      await p.evaluate(() => { const bs = document.querySelectorAll('#modal .btn'); if (bs.length) bs[bs.length - 1].click(); }); await p.waitForTimeout(60);
    } else if (st.scene === 'map') {
      if (st.sol < st.need * FILL && st.gold >= 100) await p.click('#btn-recruit');
      else if (st.forge < 12 && st.gold >= st.fc && st.sol >= st.need * 0.7) await p.click('#btn-forge');
      else if (!st.fought && st.att.length && st.sol >= st.need * FILL) await p.evaluate(id => openDeploy(id, 'attack'), st.att[0]);
      else if (st.pool && st.gold >= st.sc + 100) await p.click('#btn-scout');
      else if (st.forge < 12 && st.gold >= st.fc + 200) await p.click('#btn-forge');
      else await p.click('#btn-next');
    } else if (st.scene === 'deploy') {
      pre = st.sol; await p.click('#btn-go'); await p.evaluate(() => { speed = 40; });
    } else if (st.scene === 'battle') {
      await p.evaluate(() => { if (B && !B.over) { if (!B.auto) setAuto(true); speed = 40; } });
      await p.waitForTimeout(40);
    }
    await p.waitForTimeout(8);
    if (step === 11999) console.log('TIMEOUT', JSON.stringify(st));
  }
  console.log(log.join('\n')); console.log('persuade ok', okP, 'fail', failP); console.log('errors', errs);
  await b.close();
})();
