const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message, e.stack));
  p.on('console', m => { if (m.type() === 'error' && !/TUNNEL/.test(m.text())) console.log('ERR', m.text()); });
  await p.goto('file:///home/claude/samgukji/dist/index.html'); await p.waitForTimeout(300);
  const shot = n => p.screenshot({ path: `test/${n}.png` });
  await p.evaluate(() => {
    newGame('shu', 'normal'); G.tutorial = true; G.roster.push('huangzhong', 'zhugeliang', 'machao'); show('map'); refreshMap();
    openDeploy('xiangyang', 'attack');
  });
  await p.waitForTimeout(300); await shot('h01-deploy');
  await p.click('#btn-go'); await p.waitForTimeout(1600); await shot('h02-board');
  const tapU = async (sel) => { const xy = await p.evaluate(s => { const u = eval(s); return [u.x, u.y - 30]; }, sel); await p.mouse.click(xy[0], xy[1]); };
  await tapU("alive('P').find(u=>u.gen.id==='guanyu')"); await p.waitForTimeout(250); await shot('h03-select');
  // move guanyu to farthest reachable hex toward enemy
  const tgt = await p.evaluate(() => { let best=null; B.opts.reach.forEach(s => { if (!best || s.c > best.c) best = s; }); return hexXY(best.c, best.r); });
  await p.mouse.click(tgt[0], tgt[1]); await p.waitForTimeout(1200); await shot('h04-moved');
  await tapU("alive('P').find(u=>u.gen.id==='huangzhong')"); await p.waitForTimeout(250); await shot('h05-archer');
  await tapU("alive('E')[0]"); await p.waitForTimeout(500); await shot('h06-shoot'); await p.waitForTimeout(900);
  await p.click('#bend'); await p.waitForTimeout(5000); await shot('h07-enemy');
  for (let i=0;i<12;i++){ await p.waitForTimeout(1500); const s = await p.evaluate(()=>({w:!!(B&&B.waitTurn), b:B&&B.busy})); if (s.w && !s.b) break; }
  await shot('h08-round2');
  // try melee attack with any unit that has targets
  const ok = await p.evaluate(() => { for (const u of alive('P')) { if (u.acted) continue; select(u); if (B.opts.targets.size) { const [e] = [...B.opts.targets.keys()]; return [e.x, e.y - 30, u.gen.name]; } } deselect(); return null; });
  console.log('melee', ok);
  if (ok) { await p.mouse.click(ok[0], ok[1]); for (const ms of [500, 120, 120, 300]) { await p.waitForTimeout(ms); await shot('h09-melee-' + ms); } }
  await p.waitForTimeout(2500); await shot('h10');
  await b.close();
})();
