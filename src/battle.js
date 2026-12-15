/* ===== 전투: 육각형 칸 ===== */
let B = null;
const HC = 13, HR = 9;                 // 가로 13칸, 세로 9칸
const WB = 88, HHB = 66, PS0 = 0.9;   // 칸 너비, 칸 높이(벌집처럼 딱 붙게 줄 간격은 높이의 3/4), 맨 위 줄 캐릭터 크기(원근)
const BY = 137;                       // 전장 맨 위 (땅이 시작되는 곳)
const P0 = HHB * 0.75;
const YROW = r => BY + HHB / 2 + P0 * r;
const Y0 = YROW(0), Y1 = YROW(HR - 1);
/* 원근: 위쪽(먼 곳)은 작게, 아래쪽(가까운 곳)은 크게 */
const persp = y => PS0 + (1 - PS0) * Math.max(0, Math.min(1, (y - Y0) / (Y1 - Y0)));
const US = 0.79;                       // 장수 크기
const MOVE = { C: 4, S: 3, A: 2, M: 2 };
const FAST = { zhaoyun: 1, machao: 1, lvbu: 1, zhangliao: 1, sunce: 1, gongsunzan: 1, pangde: 1, xiahouyuan: 1 };

/* 말: 적 장수는 말을 탈 수 있으면 처음부터 타고, 우리 장수는 말을 얻어야 타요. 말을 타면 4칸(빠른 장수 5칸) */
function horseOn(id, side) { return HORSE_CAP.includes(id) && (side === 'E' || ((G && G.horses) || []).includes(id)); }
/* 말을 안 탄 장수는 보병이에요 (이동·상성 모두). 말을 타면 기병이에요. */
function typeOf(gen, side) { return horseOn(gen.id, side || 'P') ? 'C' : gen.type === 'C' ? 'S' : gen.type; }
function moveOf(gen, mounted, type) { return MOVE[type] + (FAST[gen.id] && (mounted || !HORSE_CAP.includes(gen.id)) ? 1 : 0); }
function hexXY(c, r) { const y = YROW(r); return [640 + (c - (HC - 1) / 2 - 0.25 + (r & 1 ? 0.5 : 0)) * WB, y]; }
function cube(c, r) { const x = c - (r - (r & 1)) / 2; return [x, r, -x - r]; }
function hexDist(a, b) { const A = cube(a.c, a.r), C = cube(b.c, b.r); return Math.max(Math.abs(A[0] - C[0]), Math.abs(A[1] - C[1]), Math.abs(A[2] - C[2])); }
function nbrs(c, r) {
  const d = r & 1 ? [[1, 0], [-1, 0], [0, -1], [1, -1], [0, 1], [1, 1]] : [[1, 0], [-1, 0], [-1, -1], [0, -1], [-1, 1], [0, 1]];
  return d.map(([dc, dr]) => ({ c: c + dc, r: r + dr })).filter(h => h.c >= 0 && h.c < HC && h.r >= 0 && h.r < HR);
}
const hkey = (c, r) => c + r * HC;
function hexAt(x, y) {
  let best = null, bd = 1e9;
  for (let r = 0; r < HR; r++) for (let c = 0; c < HC; c++) {
    const [hx, hy] = hexXY(c, r), d = ((hx - x) / (WB / 2)) ** 2 + ((hy - y) / (HHB / 2)) ** 2;
    if (d < bd) { bd = d; best = { c, r }; }
  }
  return bd < 1.5 ? best : null;
}
function hexPath(cx, cy, s) {
  const rx = WB / 2 * s, ry = HHB / 2 * s;
  g.beginPath(); g.moveTo(cx, cy - ry); g.lineTo(cx + rx, cy - ry / 2); g.lineTo(cx + rx, cy + ry / 2);
  g.lineTo(cx, cy + ry); g.lineTo(cx - rx, cy + ry / 2); g.lineTo(cx - rx, cy - ry / 2); g.closePath();
}

function unitPower(gen) {
  const [L, W, I] = gen.st;
  return { atk: gen.type === 'M' ? I * 0.7 + L * 0.3 : W * 0.65 + L * 0.35, def: L * 0.6 + Math.max(W, I) * 0.2 + 16 };
}
const isRanged = u => u.type === 'A' || u.type === 'M';
const isThrust = u => ['spear', 'snake', 'halberd'].includes(u.gen.look.weapon);   // 창·극은 찔러요
const counterOn = () => !B.tutorial && G.diff !== 'easy';

/* 장애물 그림 */
let ROCK = null, TREE = null, BUSH = null, POND = null;
let PROPS = null;
function fitProp(im, w) { const h = Math.round(im.height * w / im.width), c = mk(w, h), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h); return c; }
function obstacleSprites() {
  if (!PROPS && PROPIMG.rock1) PROPS = { rock: propList('rock').map(i => fitProp(i, 80)), tree: propList('tree').map(i => fitProp(i, 82)), bush: propList('bush').map(i => fitProp(i, 82)), pond: propList('pond').map(i => fitProp(i, 104)) };
  if (ROCK) return;
  ROCK = mk(40, 28); let c = ROCK.getContext('2d'); let P = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  P(6, 8, 28, 18, '#8a8f99'); P(10, 4, 18, 6, '#8a8f99'); P(4, 14, 4, 10, '#8a8f99'); P(10, 5, 10, 3, '#c4c9d2'); P(8, 10, 6, 4, '#aeb4be'); P(22, 18, 10, 6, '#6b7080'); P(16, 14, 2, 8, '#6b7080');
  outline(ROCK);
  TREE = mk(36, 52); c = TREE.getContext('2d'); P = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  P(15, 36, 6, 14, '#6b4226'); P(16, 36, 2, 14, '#8a5a32');
  P(6, 18, 24, 20, '#2f7a3a'); P(9, 8, 18, 12, '#2f7a3a'); P(13, 2, 10, 8, '#2f7a3a'); P(4, 24, 28, 10, '#2f7a3a');
  P(10, 10, 6, 4, '#4fa050'); P(8, 20, 8, 4, '#4fa050'); P(14, 4, 4, 3, '#4fa050'); P(22, 28, 8, 4, '#256630');
  outline(TREE);
  /* 물웅덩이: 지나갈 수 없어요 */
  POND = mk(58, 26); c = POND.getContext('2d'); P = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  for (let y = 0; y < 26; y++) for (let x = 0; x < 58; x++) {
    const e = ((x - 29) / 28) ** 2 + ((y - 13) / 12.5) ** 2 + 0.08 * Math.sin(x * 0.5 + y * 0.3);
    if (e < 0.62) P(x, y, 1, 1, y < 8 ? '#5aa9e6' : '#3d86c9'); else if (e < 1) P(x, y, 1, 1, '#2a5f9e');
  }
  P(16, 7, 10, 2, '#cfeaff'); P(34, 11, 6, 2, '#a7d6f7'); P(24, 16, 8, 1, '#a7d6f7');
  outline(POND);
  BUSH = mk(44, 20); c = BUSH.getContext('2d'); P = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  P(2, 8, 40, 10, '#3f9448'); P(6, 4, 12, 6, '#3f9448'); P(22, 2, 14, 8, '#3f9448'); P(8, 5, 5, 2, '#6cc066'); P(25, 4, 6, 2, '#6cc066'); P(14, 12, 4, 2, '#2f7a3a'); P(30, 13, 5, 2, '#2f7a3a');
  outline(BUSH);
}

function startBattle(o) {
  speed = B && B.keepFast ? 2 : 1;
  obstacleSprites();
  B = Object.assign({}, o, { units: [], fx: [], pops: [], sparks: [], cells: {}, auto: false, over: false, shake: 0, cut: null,
    sel: null, opts: null, skillMode: false, busy: true, round: 0, banner: null, waitTurn: null, hinted: false, seedV: Math.random() * 7 | 0 });
  /* 장애물: 가운데에만 */
  const R = Math.random;
  for (let r = 0; r < HR; r++) for (let c = 0; c < HC; c++) B.cells[hkey(c, r)] = { c, r, block: 0, bush: false };
  const nPond = 1, nBlock = o.tutorial ? 2 : 6 + (R() * 4 | 0), nBush = o.tutorial ? 1 : 3 + (R() * 3 | 0);
  const mid = () => ({ c: 4 + (R() * 5 | 0), r: R() * HR | 0 });
  for (let i = 0, t = 0; i < nBlock && t < 50; t++) { const h = mid(), cl = B.cells[hkey(h.c, h.r)]; if (!cl.block) { cl.block = R() < .5 ? 1 : 2; i++; } }
  for (let i = 0, t = 0; i < nPond && t < 50; t++) { const h = mid(), cl = B.cells[hkey(h.c, h.r)]; if (!cl.block) { cl.block = 3; i++; } }
  for (let i = 0, t = 0; i < nBush && t < 50; t++) { const h = mid(), cl = B.cells[hkey(h.c, h.r)]; if (!cl.block && !cl.bush) { cl.bush = true; i++; } }
  /* 배치 */
  const rowsFor = n => [[4], [3, 5], [2, 4, 6], [1, 3, 5, 7], [0, 2, 4, 6, 8]][n - 1];
  const add = (list, side) => {
    const rows = rowsFor(list.length), col = side === 'P' ? 2 : 10;
    list.forEach((e, i) => {
      const r = rows[i], [x, y] = hexXY(col, r), pw = unitPower(e.gen);
      B.cells[hkey(col, r)].block = 0;
      B.units.push({ gen: e.gen, side, troops: e.troops, max: Math.max(1, e.troops), c: col, r, x, y, dx: 0, dy: 0, face: side === 'P' ? 1 : -1,
        gauge: o.tutorial && side === 'P' ? 70 : (side === 'E' && G.diff === 'hard' ? 40 : 0), stun: 0, buff: 0, wa: 0, kickT: -9999, kickDir: 0,
        flashT: -9999, alpha: 1, gone: false, acted: false, rest: false, countered: false,
        mounted: horseOn(e.gen.id, side), walking: false, cheer: false,
        type: typeOf(e.gen, side), mv: moveOf(e.gen, horseOn(e.gen.id, side), typeOf(e.gen, side)), atk: pw.atk, def: pw.def });
    });
  };
  add(o.mine, 'P'); add(o.foe, 'E');
  B.bg = paintBattle(o.terrain, FACTIONS[G.nation].color, o.foeColor, o.castleSide);
  const TT = TERRAIN[o.terrain] || TERRAIN.plain;
  B.ground = [mix(TT.grass, TT.dirt, .35), mix(TT.grass, TT.dirt, .5)];
  $('btitle').textContent = o.title;
  $('bauto').textContent = '자동 끔'; $('bfast').textContent = speed === 2 ? '빠르게' : '보통 빠르기';
  show('battle'); updateBar();
  battleLoop();
}

const alive = side => B.units.filter(u => u.side === side && !u.gone && u.troops > 0);
const unitAt = (c, r) => B.units.find(u => !u.gone && u.troops > 0 && u.c === c && u.r === r);
const blocked = (c, r) => B.cells[hkey(c, r)].block > 0;
function setMsg(s) { $('bmsg').textContent = s; }
function setTurn(me) { const t = $('bturn'); t.textContent = me ? `우리 차례 · ${B.round}번째` : '적 차례'; t.className = 'chip ' + (me ? 'me' : 'foe'); }

function updateBar() {
  const sk = $('bskill'), u = B && B.sel;
  const ready = !!(u && u.gauge >= 100 && !B.busy && !B.auto);
  sk.disabled = !ready; sk.classList.toggle('pulse', ready && !B.skillMode);
  sk.textContent = B && B.skillMode ? '필살기 취소' : ready ? `필살기! ${u.gen.skill[0]}` : '필살기!';
  sk.style.fontSize = ready && u.gen.skill[0].length > 5 ? '22px' : '';
  const myTurn = !!(B && B.waitTurn && !B.busy && !B.auto);
  $('brest').disabled = !(myTurn && u);
  $('bend').disabled = !myTurn;
  $('bend').classList.toggle('pulse', myTurn && alive('P').every(x => x.acted));
}

async function showBanner(text, color) {
  B.banner = { text, color, k: 0 };
  await tween(650, k => { if (B.banner) B.banner.k = k; });
  B.banner = null;
}

/* ── 길 찾기 ── */
function reachMap(u) {
  const m = new Map(); m.set(hkey(u.c, u.r), { c: u.c, r: u.r, d: 0, prev: null });
  const q = [{ c: u.c, r: u.r }];
  while (q.length) {
    const h = q.shift(), cur = m.get(hkey(h.c, h.r));
    if (cur.d >= u.mv) continue;
    nbrs(h.c, h.r).forEach(n => {
      const k = hkey(n.c, n.r);
      if (m.has(k) || blocked(n.c, n.r) || unitAt(n.c, n.r)) return;
      m.set(k, { c: n.c, r: n.r, d: cur.d + 1, prev: hkey(h.c, h.r) });
      q.push(n);
    });
  }
  return m;
}
function pathTo(m, k) { const p = []; while (k !== null && k !== undefined) { const n = m.get(k); p.unshift(n); k = n.prev; } return p; }
const adjFoes = u => alive(u.side === 'P' ? 'E' : 'P').filter(e => hexDist(u, e) === 1);

/* 이 장수가 공격할 수 있는 적과 그 방법 */
function targetsOf(u, m) {
  const foes = alive(u.side === 'P' ? 'E' : 'P'), res = new Map();
  if (isRanged(u)) {
    const adj = adjFoes(u);
    (adj.length ? adj : foes).forEach(e => res.set(e, { from: null, ranged: !adj.length, far: !adj.length && hexDist(u, e) > 5, weak: adj.length > 0 }));
    return res;
  }
  foes.forEach(e => {
    if (hexDist(u, e) === 1) { res.set(e, { from: null }); return; }
    let best = null;
    nbrs(e.c, e.r).forEach(n => { const s = m.get(hkey(n.c, n.r)); if (s && (!best || s.d < best.d)) best = s; });
    if (best) res.set(e, { from: hkey(best.c, best.r) });
  });
  return res;
}

/* ── 차례 진행 ── */
async function battleLoop() {
  const me = B;
  await wait(250);
  for (let round = 1; round <= 40 && !me.over; round++) {
    B.round = round;
    B.units.forEach(u => { u.countered = false; });
    /* 우리 차례 */
    alive('P').forEach(u => { u.acted = false; u.rest = false; });
    setTurn(true); Sound.play('turn'); await showBanner('우리 차례!', '#4a7df0');
    for (const u of alive('P')) if (u.stun > 0) { u.stun--; u.acted = true; pop(u, '꽁꽁… 쉬어요', '#c9a0ff'); }
    if (alive('P').some(u => !u.acted)) {
      if (B.auto) await autoPlay();
      else await new Promise(res => {
        B.waitTurn = res; B.busy = false;
        setMsg(B.tutorial && !B.hinted ? '움직일 장수를 먼저 눌러요! 아무 장수부터 골라도 돼요.' : '움직일 장수를 골라요!');
        B.hinted = true; updateBar();
      });
    }
    B.waitTurn = null; B.busy = true; deselect(); updateBar();
    if (B.over) return;
    if (!alive('P').length) return endBattle(false);
    if (!alive('E').length) return endBattle(true);
    /* 적 차례 */
    alive('E').forEach(u => { u.rest = false; });
    setTurn(false); setMsg('적이 움직여요!'); Sound.play('turn'); await showBanner('적 차례!', '#e0473c');
    for (const u of alive('E')) {
      if (u.gone || u.troops <= 0) continue;
      if (u.stun > 0) { u.stun--; pop(u, '꽁꽁!', '#c9a0ff'); await wait(400); continue; }
      await aiAct(u, true);
      if (!alive('P').length) return endBattle(false);
      if (!alive('E').length) return endBattle(true);
    }
  }
  if (!me.over) endBattle(alive('P').reduce((a, u) => a + u.troops, 0) >= alive('E').reduce((a, u) => a + u.troops, 0));
}

async function autoPlay() {
  B.busy = true; deselect(); updateBar();
  for (const u of alive('P')) {
    if (u.acted || u.gone || B.over) continue;
    await aiAct(u, false); u.acted = true;
    if (!alive('E').length) break;
  }
}

function maybeFinishTurn() {
  if (!B.waitTurn) return;
  if (!alive('E').length || !alive('P').length || alive('P').every(u => u.acted)) { const r = B.waitTurn; B.waitTurn = null; r(); }
  else { B.busy = false; setMsg('다음 장수를 골라요!'); updateBar(); }
}

async function endBattle(win) {
  if (B.over) return; B.over = true; deselect();
  if (B.waitTurn) { const r = B.waitTurn; B.waitTurn = null; r(); }
  updateBar();
  const left = alive('P').reduce((a, u) => a + u.troops, 0);
  setMsg(win ? '이겼다! 만세!' : '아쉽게 졌어요…');
  Sound.play(win ? 'win' : 'lose');
  if (win) alive('P').forEach(u => { u.cheer = true; u.wa = 0; tween(900, k => { u.dy = -Math.abs(Math.sin(k * Math.PI * 3)) * 22; }); });
  else alive('E').forEach(u => { u.cheer = true; u.wa = 0; });
  const horses = win ? B.units.filter(u => u.side === 'E' && u.mounted && u.troops <= 0).length : 0;
  await showBanner(win ? '승리!' : '패배…', win ? '#f2c14e' : '#6b7280');
  await wait(450);
  const cb = B.onEnd, fast = speed === 2;
  speed = 1; B = { keepFast: fast, units: [], fx: [], pops: [], sparks: [], over: true };
  cb(win, left, horses);
}

/* ── 누르기 ── */
function select(u) {
  B.sel = u; B.skillMode = false;
  B.opts = { reach: reachMap(u) };
  B.opts.targets = targetsOf(u, B.opts.reach);
  Sound.play('tap');
  const T2 = TYPES[u.type].name;
  setMsg(u.gauge >= 100 ? `${u.gen.name}의 필살기 준비 끝! 빨간 단추를 눌러 봐요.`
    : isRanged(u) ? `${u.gen.name} (${T2} · ${u.mv}칸) 빨간 적을 쏘거나, 파란 칸으로 움직여요.`
    : `${u.gen.name} (${T2} · ${u.mv}칸) 파란 칸으로 움직이거나, 빨간 적을 눌러 공격해요.`);
  updateBar();
}
function deselect() { if (!B) return; B.sel = null; B.opts = null; B.skillMode = false; }

function battleTap(x, y) {
  if (!B || B.busy || !B.waitTurn || B.over) return;
  /* 장수 몸을 눌러도 그 장수를 고른 걸로 쳐요 */
  let u = null, bd = 1e9;
  B.units.forEach(v => { if (v.gone || v.troops <= 0 || (v.side === 'P' && v.acted)) return; const dx = x - v.x, dy = y - (v.y - 40); const kk = persp(v.y) * 0.95; if (Math.abs(dx) < 36 * kk && dy > -80 * kk && dy < 70 * kk) { const d = dx * dx + dy * dy; if (d < bd) { bd = d; u = v; } } });
  const h = u ? { c: u.c, r: u.r } : hexAt(x, y); if (!h) { deselect(); updateBar(); return; }
  if (!u) { u = unitAt(h.c, h.r); if (u && u.side === 'P' && u.acted) u = null; }
  if (u && u.side === 'P') {
    if (u.acted) { toast(`${josa(u.gen.name, '은', '는')} 이번 차례에 이미 움직였어요.`); return; }
    select(u); return;
  }
  if (u && u.side === 'E') {
    if (B.sel && B.skillMode) {
      const t = skillTargets(B.sel).get(u);
      if (!t) { Sound.play('no'); toast('거기까지는 닿지 않아요!'); return; }
      return doAct(B.sel, { act: 'skill', target: u, from: t.from });
    }
    if (B.sel && B.opts.targets.has(u)) { const t = B.opts.targets.get(u); return doAct(B.sel, { act: 'attack', target: u, from: t.from, info: t }); }
    if (B.sel) { Sound.play('no'); toast('너무 멀어요! 가까이 다가가요.'); return; }
    toast(`${u.gen.name} · ${TYPES[u.type].name} · 병사 ${u.troops}명 · ${u.mv}칸`);
    return;
  }
  if (B.sel && !B.skillMode && B.opts.reach.has(hkey(h.c, h.r)) && !(h.c === B.sel.c && h.r === B.sel.r)) return doAct(B.sel, { act: 'move', to: hkey(h.c, h.r) });
  if (blocked(h.c, h.r)) { toast('바위나 나무가 있어서 못 가요.'); return; }
  if (B.sel && !B.skillMode) { Sound.play('no'); toast('거기는 너무 멀어요!'); }
}

async function doAct(u, choice) {
  B.busy = true; const reach = B.opts ? B.opts.reach : reachMap(u); deselect(); updateBar();
  await execute(u, choice, reach);
  u.acted = true;
  maybeFinishTurn();
}

$('bskill').addEventListener('click', () => {
  Sound.init();
  if (!B || !B.sel || B.busy) return;
  if (B.skillMode) { B.skillMode = false; select(B.sel); return; }
  const u = B.sel; if (u.gauge < 100) return;
  const kind = u.gen.skill[1];
  Sound.play('ok');
  if (kind === 'strike' || kind === 'stun') {
    const ts = skillTargets(u);
    if (!ts.size) { toast('필살기를 쓸 수 있는 적이 가까이 없어요!'); return; }
    if (ts.size === 1) { const [e, t] = [...ts][0]; return doAct(u, { act: 'skill', target: e, from: t.from }); }
    B.skillMode = true; setMsg('필살기를 누구에게 쓸까요? 빛나는 적을 눌러요!'); updateBar();
  } else doAct(u, { act: 'skill' });
});
function skillTargets(u) {
  const m = reachMap(u), t = targetsOf(u, m);
  if (isRanged(u)) { const all = new Map(); alive(u.side === 'P' ? 'E' : 'P').forEach(e => all.set(e, { from: null, ranged: true })); return all; }
  return t;
}
$('brest').addEventListener('click', () => {
  Sound.init(); if (!B || !B.sel || B.busy) return;
  const u = B.sel; u.rest = true; gain(u, 15); pop(u, '방어 태세!', '#9fd8ff'); addFx('guard', u.x, u.y - 50, 900); Sound.play('buff');
  B.busy = true; deselect(); u.acted = true; maybeFinishTurn();
});
$('bend').addEventListener('click', () => {
  Sound.init(); if (!B || !B.waitTurn || B.busy) return;
  Sound.play('tap');
  alive('P').forEach(u => { if (!u.acted) { u.acted = true; u.rest = true; } });
  deselect(); const r = B.waitTurn; B.waitTurn = null; r();
});
function setAuto(on) {
  if (!B || B.over) return;
  B.auto = on; $('bauto').textContent = on ? '자동 켬' : '자동 끔';
  if (on && B.waitTurn && !B.busy) { const r = B.waitTurn; autoPlay().then(() => { B.waitTurn = null; r(); }); }
  updateBar();
}
$('bauto').addEventListener('click', () => { Sound.init(); Sound.play('tap'); setAuto(!(B && B.auto)); });
$('bfast').addEventListener('click', () => { Sound.init(); speed = speed === 1 ? 2 : 1; $('bfast').textContent = speed === 2 ? '빠르게' : '보통 빠르기'; Sound.play('tap'); });

/* ── 생각하기 (적, 그리고 자동) ── */
function scoreTarget(u, e, info) {
  let s = typeMul(u.type, e.type) * 100 - e.troops * 0.25;
  if (e.troops <= calcDmgEst(u, e)) s += 90;
  if (isRanged(u) && coverOf(u, e)) s -= 30;   // 숨은 적보다 드러난 적을 쏴요
  if (G.diff === 'hard' && u.side === 'E' && isRanged(e)) s += 45;
  if (info && info.far) s -= 40;
  if (info && info.weak) s -= 30;
  return s;
}
function planFor(u, foeSide) {
  const sloppy = foeSide && (G.diff === 'easy' || B.tutorial);
  const m = reachMap(u), ts = targetsOf(u, m), kind = u.gen.skill[1];
  const friends = alive(u.side);
  let useSkill = u.gauge >= 100 && !(foeSide && (B.tutorial || (G.diff === 'easy' && Math.random() < 0.4)));
  if (useSkill && kind === 'heal' && !friends.some(f => f.troops < f.max * 0.7)) useSkill = false;
  if (useSkill && (kind === 'all' || kind === 'heal' || kind === 'buff')) return { act: 'skill' };
  if (ts.size) {
    const list = [...ts];
    const pickT = sloppy ? list[Math.random() * list.length | 0] : list.sort((a, b) => scoreTarget(u, b[0], b[1]) - scoreTarget(u, a[0], a[1]))[0];
    return { act: useSkill ? 'skill' : 'attack', target: pickT[0], from: pickT[1].from, info: pickT[1] };
  }
  /* 닿는 적이 없으면 가장 가까운 적 쪽으로 */
  const foes = alive(u.side === 'P' ? 'E' : 'P');
  let best = null, bd = 1e9;
  m.forEach((s, k) => {
    const d = Math.min(...foes.map(e => hexDist(s, e)));
    const score = d * 10 + s.d * 0.1;
    if (score < bd) { bd = score; best = k; }
  });
  if (best !== null && best !== hkey(u.c, u.r)) return { act: 'move', to: best };
  return { act: 'rest' };
}
async function aiAct(u, foeSide) {
  B.active = u;
  await wait(150);
  const plan = planFor(u, foeSide);
  if (plan.act === 'rest') { u.rest = true; pop(u, '방어 태세!', '#9fd8ff'); addFx('guard', u.x, u.y - 50, 900); await wait(300); }
  else await execute(u, plan, reachMap(u));
  B.active = null;
}

/* ── 행동 ── */
async function walk(u, reach, toKey) {
  if (toKey === null || toKey === undefined || toKey === hkey(u.c, u.r)) return;
  const path = pathTo(reach, toKey);
  u.walking = true;
  for (let i = 1; i < path.length; i++) {
    const [x0, y0] = [u.x, u.y], [x1, y1] = hexXY(path[i].c, path[i].r);
    if (x1 !== x0) u.face = x1 > x0 ? 1 : -1;
    addFx('dust', x0, y0 + 30, 480, {});
    await tween(260, k => { u.x = x0 + (x1 - x0) * k; u.y = y0 + (y1 - y0) * k; u.dy = -Math.abs(Math.sin(k * Math.PI)) * 8; });
    u.c = path[i].c; u.r = path[i].r;
  }
  u.dy = 0; u.walking = false;
}

async function execute(u, c, reach) {
  if (c.act === 'move') { Sound.play('tap'); await walk(u, reach, c.to); return; }
  if (c.act === 'skill') return doSkill(u, c.target, c.from, reach);
  if (c.act === 'attack') {
    await walk(u, reach, c.from);
    const info = c.info || {};
    const ranged = isRanged(u) && !adjFoes(u).length;
    let mult = 1;
    if (isRanged(u) && !ranged) mult = 0.5;
    if (ranged && hexDist(u, c.target) > 5) mult = 0.5;
    if (mult < 1) pop(u, ranged ? '멀어서 약해요' : '붙어서 약해요', '#ffd0a0');
    await strike(u, c.target, { mult, ranged });
  }
}

function faceTo(a, t) { if (t.x !== a.x) a.face = t.x > a.x ? 1 : -1; }

async function strike(a, t, o) {
  if (!t || t.gone) return;
  faceTo(a, t);
  const dir = a.face, type = a.type;
  const shoot = o.ranged || isRanged(a);   // 책사·궁병은 옆의 적에게도 쏘는 동작
  const fx = o.fx || (shoot ? (type === 'A' ? 'arrow' : 'fire') : isThrust(a) ? 'thrust' : 'slash');
  if (!shoot && isThrust(a)) {
    if (!o.counter) faceTo(t, a);
    const tx = (t.x - a.x) * 0.45, ty = (t.y - a.y) * 0.45;
    a.pose = 2;
    await tween(240, k => { a.dx = -dir * 18 * easeOut(k); a.wa = 1.5 * easeOut(k); });
    await wait(80);
    a.pose = 3;
    await tween(90, k => { a.dx = -dir * 18 + (tx * 1.1 + dir * 18) * easeOut(k); a.dy = ty * 1.1 * easeOut(k); });
    hit(a, t, o.mult || 1, fx, o);
    await wait(180);
    const sx = a.dx, sy = a.dy; a.pose = 0;
    await tween(220, k => { a.dx = sx * (1 - k); a.dy = sy * (1 - k); a.wa = 1.5 * (1 - k); });
  } else if (!shoot) {
    if (!o.counter) faceTo(t, a);
    const tx = (t.x - a.x) * 0.45, ty = (t.y - a.y) * 0.45;
    await tween(150, k => { a.dx = tx * easeOut(k) * .5; a.dy = ty * easeOut(k) * .5 - Math.sin(k * Math.PI) * 14; a.wa = -0.9 * k; });
    await tween(100, k => { a.wa = -0.9 - 0.7 * k; });
    await tween(80, k => { a.wa = -1.6 + 3.7 * easeOut(k); a.dx = tx * (.5 + .5 * k); a.dy = ty * (.5 + .5 * k); });
    hit(a, t, o.mult || 1, fx, o);
    await wait(180);
    const sx = a.dx, sy = a.dy;
    await tween(220, k => { a.dx = sx * (1 - k); a.dy = sy * (1 - k); a.wa = 2.1 * (1 - k); });
  } else {
    if (!o.ranged && !o.counter) faceTo(t, a);
    a.pose = 2;
    if (type === 'A') await tween(180, k => { a.wa = -0.35 * k; a.dx = -dir * 8 * k; });
    else await tween(200, k => { a.wa = -1.3 * Math.sin(k * Math.PI); a.dy = -10 * Math.sin(k * Math.PI); });
    a.wa = 0; a.pose = 3;
    Sound.play(type === 'A' ? 'arrow' : 'fire');
    const proj = { kind: type === 'A' ? 'p-arrow' : 'p-orb', x: a.x + dir * 30, y: a.y - 60, t0: T, ms: 1e9, dir };
    B.fx.push(proj);
    const sx = proj.x, sy = proj.y, ex = t.x - dir * 14, ey = t.y - 50, arc = 40 + hexDist(a, t) * 14;
    await tween(240 + hexDist(a, t) * 30, k => { proj.x = sx + (ex - sx) * k; proj.y = sy + (ey - sy) * k - Math.sin(k * Math.PI) * arc; if (type === 'A') a.dx = -dir * 8 * (1 - k); });
    proj.ms = 0;
    if (type === 'A') addFx('arrowhit', ex, ey, 300, { dir });
    hit(a, t, o.mult || 1, fx, Object.assign({}, o, { shot: true }));
    await wait(240);
  }
  a.dx = a.dy = 0; a.wa = 0; a.pose = 0;
  if (a.buff > 0 && !o.counter) a.buff--;
  if (!o.noGauge) gain(a, o.counter ? 15 : 40);
  /* 반격: 붙어서 맞은 장수가 한 번 되받아쳐요 */
  if (!o.ranged && !o.counter && !o.noCounter && counterOn() && t.troops > 0 && !t.gone && !t.countered && t.stun <= 0) {
    t.countered = true;
    await wait(120);
    pop(t, '반격!', '#ff9a5a', true);
    await strike(t, a, { mult: isRanged(t) ? 0.35 : 0.7, counter: true, noGauge: false });
  }
  await checkDeaths();
}

function calcDmgEst(a, t) { return (14 + a.troops * 0.24) * (a.atk / t.def) * typeMul(a.type, t.type) * (a.side === 'E' ? DIFF[G.diff].foeDmg : DIFF[G.diff].myDmg); }
/* 멀리서 쏘는 공격을 막아 주는 자리: 쏘는 쪽 바로 앞 칸이 바위·나무이거나, 풀숲 안에 있을 때 */
function coverOf(a, t) {
  const cl = B.cells[hkey(t.c, t.r)];
  if (cl && cl.bush) return 'bush';
  if (hexDist(a, t) <= 1) return null;
  const [tx, ty] = hexXY(t.c, t.r), [ax, ay] = hexXY(a.c, a.r), dx = ax - tx, dy = ay - ty, L = Math.hypot(dx, dy) || 1;
  return nbrs(t.c, t.r).some(h => {
    const n = B.cells[hkey(h.c, h.r)]; if (!n || (n.block !== 1 && n.block !== 2)) return false;
    const [x, y] = hexXY(h.c, h.r); return ((x - tx) * dx + (y - ty) * dy) / (Math.hypot(x - tx, y - ty) * L) > 0.8;
  }) ? 'rock' : null;
}
function calcDmg(a, t, mult, ranged) {
  let d = (14 + a.troops * 0.24) * (a.atk / t.def) * typeMul(a.type, t.type) * mult * (a.buff > 0 ? 1.4 : 1) * rand(.9, 1.1);
  if (a.side === 'P') d *= DIFF[G.diff].myDmg * (1 + 0.06 * (G.forge || 0)) * (B.castleSide === 'L' ? 1.2 : 1);
  else d *= B.tutorial ? 0.35 : DIFF[G.diff].foeDmg;
  if (ranged && coverOf(a, t)) d *= 0.6;              // 바위·나무 뒤나 풀숲 속: 화살·불덩이를 덜 맞아요
  else if (B.cells[hkey(t.c, t.r)].bush) d *= 0.85;   // 풀숲은 가까이 붙어 싸울 때도 조금 막아 줘요
  if (t.rest) d *= 0.7;
  return Math.max(3, Math.round(d));
}
function gain(u, n) {
  if (u.gone) return;
  if (u.type === 'M') n *= 1.5;
  if (u.side === 'P' && G.nation === 'shu') n *= 1.3;
  if (u.side === 'E') n *= DIFF[G.diff].foeGauge;
  u.gauge = Math.min(100, u.gauge + n);
}
function pop(u, text, color, big) {
  const stack = B.pops.filter(p => p.u === u && T - p.t0 < 350).length;
  B.pops.push({ u, x: u.x, y: u.y - 112 - stack * 40, text, color, t0: T, big });
}
function addFx(kind, x, y, ms, extra) { B.fx.push(Object.assign({ kind, x, y, t0: T + ((extra && extra.delay) || 0) / speed, ms: ms / speed }, extra || {})); }

function hit(a, t, mult, fx, o) {
  const cov = o.shot ? coverOf(a, t) : null;
  const d = calcDmg(a, t, mult, !!o.shot);
  const tm = typeMul(a.type, t.type), dir = a.face;
  t.troops = Math.max(0, t.troops - d); t.flashT = T; t.kickT = T; t.kickDir = dir;
  pop(t, '-' + d, tm > 1 ? '#ffe45a' : '#ffffff', o.big || tm > 1);
  if (tm > 1 && !o.quiet) pop(t, '효과 만점!', '#7dff9a');
  else if (cov && !o.quiet) pop(t, cov === 'bush' ? '풀숲에 숨었다!' : '바위 뒤에 숨었다!', '#9fd8ff');
  addFx(fx || 'slash', t.x, t.y - 50, ({ chain: 1100, charm: 1000, heal: 800, buff: 800 })[fx] || 380, { dir, big: o.big, small: true });
  addFx('impact', t.x - dir * 12, t.y - 54, 300, { dir, big: o.big || tm > 1 });
  sparks(t.x - dir * 12, t.y - 54, dir, o.big ? 22 : 12);
  hitStop(o.big ? 170 : 85);
  if (o.big) { B.shake = 20; Sound.play('big'); } else { B.shake = Math.max(B.shake, 8); Sound.play(fx === 'fire' ? 'fire' : fx === 'thunder' ? 'thunder' : 'hit'); }
  if (o.stun && t.troops > 0) { t.stun = 1; pop(t, '꽁꽁!', '#c9a0ff'); Sound.play('stun'); }
  gain(t, 20);
}
function sparks(x, y, dir, n) {
  for (let i = 0; i < n; i++) {
    const ang = rand(-1.4, 0.7), sp = rand(220, 560);
    B.sparks.push({ x, y, vx: Math.cos(ang) * sp * dir, vy: Math.sin(ang) * sp - 80, t0: T, life: rand(280, 540) / speed,
      c: pick(['#ffffff', '#ffe45a', '#ffb03a', '#ffffff']), s: pick([4, 6, 6, 8]) });
  }
}

async function checkDeaths() {
  const dead = B.units.filter(u => !u.gone && u.troops <= 0);
  if (!dead.length) return;
  Sound.play('down');
  dead.forEach(u => { u.gone = true; pop(u, '물러간다!', '#ffb0a8'); addFx('smoke', u.x, u.y + 24, 800, {}); });
  await tween(380, k => dead.forEach(u => { u.alpha = 1 - k; u.dx = (u.side === 'P' ? -1 : 1) * 40 * k; }));
}

async function doSkill(u, target, from, reach) {
  u.gauge = 0;
  const [name, kind, fx, m] = u.gen.skill;
  if (u.side === 'P') setMsg(`${u.gen.name}의 필살기! ${name}!`);
  B.active = u;
  if ((kind === 'strike' || kind === 'stun') && !isRanged(u)) await walk(u, reach || reachMap(u), from);
  await cutIn(u, name);
  const foes = alive(u.side === 'P' ? 'E' : 'P'), friends = alive(u.side);
  if (kind === 'strike') await strike(u, target, { mult: m || 2.4, fx, big: true, noGauge: true, noCounter: true, ranged: isRanged(u) });
  else if (kind === 'stun') await strike(u, target, { mult: 1.3, fx, stun: true, noGauge: true, noCounter: true, ranged: isRanged(u) });
  else if (kind === 'all') {
    await tween(300, k => { u.dy = -30 * Math.sin(k * Math.PI); u.wa = -2.6 * Math.sin(k * Math.PI * .5); });
    tween(260, k => { u.wa = -2.6 + 4.4 * easeOut(k); }).then(() => tween(220, k => { u.wa = 1.8 * (1 - k); }));
    u.dy = 0;
    const windy = fx === 'fire' && u.gen.id === 'zhugeliang' && FXIMG.wind;
    foes.forEach(t => { if (windy) addFx('wind', t.x - u.face * 70, t.y - 40, 700, { dir: u.face }); addFx(fx === 'fire' && FXIMG.firesea ? 'firesea' : fx, t.x, t.y - 50, fx === 'arrow' || fx === 'fire' ? 900 : 700, { dir: u.face, delay: windy ? 350 : 0 }); });
    Sound.play(fx === 'fire' ? 'fire' : fx === 'thunder' ? 'thunder' : fx === 'arrow' ? 'arrow' : 'big');
    await wait(320);
    foes.forEach(t => hit(u, t, m || 1.0, fx, { quiet: true }));
    B.shake = 16;
    if (u.buff > 0) u.buff--;
    await wait(480);
    await checkDeaths();
  } else if (kind === 'heal') {
    tween(500, k => { u.wa = -0.8 * Math.sin(k * Math.PI); });
    Sound.play('heal');
    friends.forEach(x => {
      const before = x.troops; x.troops = Math.min(x.max, x.troops + Math.max(12, Math.round(x.max * 0.35)));
      pop(x, x.troops > before ? '+' + (x.troops - before) : '튼튼!', '#7dff9a', true); addFx('heal', x.x, x.y - 50, 800);
    });
    await wait(800);
  } else if (kind === 'buff') {
    tween(500, k => { u.wa = -2.2 * Math.sin(k * Math.PI); u.dy = -16 * Math.sin(k * Math.PI); });
    Sound.play('buff');
    friends.forEach(x => { x.buff = 2; pop(x, '공격력 UP!', '#ffd866', true); addFx('buff', x.x, x.y - 50, 800); });
    await wait(800);
  }
  B.active = null;
}

async function cutIn(u, name) {
  /* 필살기 큰 장면: 어두워짐 → 장수가 준비 자세로 날아옴 → 번쩍! 공격 자세 + 이름 도장 → 사라짐 */
  const P = u.side === 'P', ms = P ? 1900 : 1350;
  Sound.play('skill');
  B.cut = { u, name, k: 0, hit: false, ms };
  await tween(ms, k => {
    if (!B.cut) return;
    B.cut.k = k;
    if (!B.cut.hit && k >= .5) { B.cut.hit = true; Sound.play('big'); }
  });
  B.cut = null;
}

/* ── 그리기 ── */
function drawBoard() {
  const sel = B.sel, opts = B.opts, myTurn = !!B.waitTurn && !B.busy;
  const skillT = sel && B.skillMode ? skillTargets(sel) : null;
  for (let r = 0; r < HR; r++) for (let c = 0; c < HC; c++) {
    const [x, y] = hexXY(c, r), cl = B.cells[hkey(c, r)], k = hkey(c, r);
    hexPath(x, y, 1.0); g.fillStyle = BGIMG[B.terrain] ? ((c + r) % 2 ? 'rgba(255,255,220,.13)' : 'rgba(20,60,10,.08)') : (c + r) % 2 ? B.ground[0] : B.ground[1]; g.fill();
    hexPath(x, y, .96);
    let fill = 'rgba(255,255,255,.05)', line = 'rgba(26,20,35,.3)', lw = 2;
    if (opts && !B.skillMode && opts.reach.has(k) && !(sel.c === c && sel.r === r)) { fill = 'rgba(74,125,240,.42)'; line = '#bcd2ff'; lw = 3; }
    g.fillStyle = fill; g.fill(); g.strokeStyle = line; g.lineWidth = lw; g.stroke();
    const kp = persp(y) * 0.88;
    if (cl.bush) { const im = pickProp('bush', Object.assign({ c, r }, cl)); im ? drawSpr(im, x, y + 24 * kp, kp) : drawSpr(BUSH, x, y + 22 * kp, 1.6 * kp); }
    if (cl.block === 3) { const im = pickProp('pond', Object.assign({ c, r }, cl)); im ? drawSpr(im, x, y + 30 * kp, kp) : drawSpr(POND, x, y + 26 * kp, 1.7 * kp); }
  }
  /* 고른 장수 칸 */
  if (sel) { const [x, y] = hexXY(sel.c, sel.r); hexPath(x, y, .96); g.fillStyle = 'rgba(255,216,102,.45)'; g.fill(); g.strokeStyle = '#ffd866'; g.lineWidth = 4; g.stroke(); }
  /* 공격할 수 있는 적 */
  const tset = skillT || (opts && opts.targets);
  if (tset) tset.forEach((info, e) => {
    const [x, y] = hexXY(e.c, e.r), m = typeMul(sel.type, e.type);
    hexPath(x, y, .96); g.fillStyle = B.skillMode ? 'rgba(255,140,40,.5)' : 'rgba(224,71,60,.45)'; g.fill();
    g.strokeStyle = (T / 200 | 0) % 2 ? '#ffffff' : '#ff8f84'; g.lineWidth = 4; g.stroke();
  });
  /* 움직일 수 있는 우리 장수 표시 */
  if (myTurn && !sel) alive('P').forEach(u => {
    if (u.acted) return;
    const [x, y] = hexXY(u.c, u.r);
    hexPath(x, y, .96); g.strokeStyle = (T / 260 | 0) % 2 ? '#ffd866' : '#ffffff'; g.lineWidth = 4; g.stroke();
  });
}

function drawUnit(u) {
  const kS = persp(u.y) * 0.95, pvx = u.x, pvy = u.y + 26;
  g.save(); g.translate(pvx, pvy); g.scale(kS, kS); g.translate(-pvx, -pvy);
  drawUnit0(u);
  g.restore();
}
function drawUnit0(u) {
  const P = u.side === 'P';
  const col = P ? FACTIONS[G.nation].color : (FACTIONS[u.gen.f] || {}).color || '#888';
  const kb = Math.max(0, 1 - (T - u.kickT) * speed / 280), kx = (u.kickDir || 0) * 22 * kb * kb;
  const gx = u.x + u.dx + kx, gy = u.y + u.dy + 26;
  const flip = u.face < 0, dim = P && u.acted && B.waitTurn ? 0.6 : 1;
  /* 그림자 */
  if (u.alpha >= 1) { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(u.x + kx, u.y + 24, 34, 9, 0, 0, 7); g.fill(); }
  const flashing = T - u.flashT < 130;
  const bob = B.sel === u ? -Math.round(Math.abs(Math.sin(T / 170)) * 8) : Math.round(Math.sin(T / 400 + u.y) * 1);
  const shakeX = T - u.flashT < 260 ? Math.round(Math.sin(T / 18) * 4) : 0;
  const spr = flashing ? genWhite(u.gen, u.mounted) : genSprite(u.gen, u.mounted);
  drawGen(spr, gx + shakeX, gy + bob, US, flip, u.alpha * dim, (u.wa || 0), flashing, T - u.flashT < 420, u);
  if (u.stun > 0 && !u.gone) for (let i = 0; i < 3; i++) { const a = T / 200 + i * 2.1; txt('★', gx + Math.cos(a) * 26, gy - 128 + Math.sin(a) * 6, 20, '#c9a0ff', 'center', INK, 4); }
}
function drawBadge(u) {
  if (u.gone) return;
  const P = u.side === 'P', x = Math.round(u.x + u.dx), y = Math.round(u.y + 12);
  const w = 80, h = 20, acted = P && u.acted && B.waitTurn, bk = persp(u.y) * 0.92;
  g.save(); g.translate(x, y); g.scale(bk, bk); g.translate(-x, -y);
  g.globalAlpha = u.alpha * (acted ? 0.85 : 0.94);
  g.fillStyle = INK; g.fillRect(x - w / 2 - 2, y - 2, w + 4, h + 7);
  g.fillStyle = acted ? '#5a5f6e' : P ? '#26306e' : '#6e2630'; g.fillRect(x - w / 2, y, w, h);
  g.drawImage(iconCv(u.type), x - w / 2 + 1, y + 1, 18, 18);
  txt(u.gen.name, x - w / 2 + 20, y + h / 2, 14, '#ffffff', 'left', INK, 3);
  txt(String(u.troops), x + w / 2 - 3, y + h / 2, 16, '#ffd866', 'right', INK, 4);
  g.fillStyle = INK; g.fillRect(x - w / 2, y + h, w, 5);
  g.fillStyle = u.gauge >= 100 ? ((T / 150 | 0) % 2 ? '#fff' : '#ff8f3a') : '#ff8f3a'; g.fillRect(x - w / 2, y + h, Math.round(w * u.gauge / 100), 4);
  if (u.rest) g.drawImage(iconCv('S'), x + w / 2 - 4, y - 22, 22, 22);
  if (u.buff > 0) txt('▲', x - w / 2 - 8, y + 10, 20, '#ff6a5a', 'center', INK, 4);
  if (acted) txt('✓', x + w / 2 + 8, y + 10, 22, '#ffffff', 'center', INK, 5);
  g.globalAlpha = 1; g.restore();
}
function pickProp(kind, cl) { const L = PROPS && PROPS[kind]; return L && L.length ? L[(cl.c * 7 + cl.r * 13 + (B.seedV || 0)) % L.length] : null; }
function drawObstacle(cl) {
  const [x, y] = hexXY(cl.c, cl.r), kp = persp(y) * 0.88;
  if (PROPS) { const im = pickProp(cl.block === 1 ? 'rock' : 'tree', cl); if (im) { drawSpr(im, x, y + (cl.block === 1 ? 26 : 30) * kp, kp); return; } }
  if (cl.block === 1) drawSpr(ROCK, x, y + 22 * kp, 1.7 * kp); else drawSpr(TREE, x, y + 24 * kp, 1.9 * kp);
}

/* 효과 그림띠(9칸)에서 한 칸 그리기. ax,ay = 기준점(0~1), rot = 돌리기 */
function fxFrame(name, i, x, y, sc, ax, ay, flip, rot, sy) {
  const im = FXIMG[name]; if (!im) return false;
  const fw = im.width / 9, fh = im.height;
  g.save(); g.translate(Math.round(x), Math.round(y)); if (rot) g.rotate(rot); g.scale(flip ? -sc : sc, sy || sc);
  g.drawImage(im, Math.round(i * fw), 0, Math.round(fw), fh, -fw * ax, -fh * ay, fw, fh);
  g.restore(); return true;
}
function drawFx(f) {
  if (T < f.t0) return;
  const k = Math.min(1, (T - f.t0) / Math.max(1, f.ms)), x = f.x, y = f.y;
  const R = (dx, dy, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + dx), Math.round(y + dy), w, h); };
  switch (f.kind) {
    case 'thrust': {
      if (fxFrame('thrust', Math.min(8, k * 9 | 0), x - (f.dir || 1) * 26, y, f.big ? .62 : .5, .5, .5, (f.dir || 1) < 0)) break;
      const dir = f.dir || 1, head = Math.min(1, k / .35), fade = k < .4 ? 1 : 1 - (k - .4) / .6, len = f.big ? 130 : 100;
      g.globalAlpha = Math.max(0, fade);
      [[0, 14, '#a8dcff'], [0, 6, '#ffffff'], [-18, 4, '#a8dcff'], [16, 4, '#a8dcff']].forEach(([dy, h, c], i) => {
        const w = len * easeOut(head) * (i > 1 ? .6 : 1);
        R(dir > 0 ? -len * .7 : len * .7 - w, dy - h / 2, w, h, c);
      });
      g.globalAlpha = 1; break;
    }
    case 'slash':
    case 'smash': {
      if (f.kind === 'smash' ? fxFrame('smash', Math.min(8, k * 9 | 0), x, y + 46, .62, .5, .7, false) : fxFrame('slash', Math.min(8, k * 9 | 0), x - (f.dir || 1) * 6, y, f.big ? .62 : .5, .5, .5, (f.dir || 1) < 0)) break;
      const dir = f.dir || 1, sm = f.kind === 'smash', big = sm || f.big, sc = .8;
      const head = Math.min(1, k / .4), fade = k < .4 ? 1 : 1 - (k - .4) / .6;
      const r = (big ? 98 : 80) * sc, cx = -36 * sc, a0 = sm ? -2.4 : -2.0, a1 = sm ? 1.3 : 0.95;
      const aH = a0 + (a1 - a0) * easeOut(head), aT = Math.max(a0, aH - (sm ? 2.2 : 1.7));
      g.save(); g.translate(x, y); g.scale(dir, 1); g.globalAlpha = Math.max(0, fade);
      const N = 10;
      [[big ? 26 : 20, '#3d7fe0'], [big ? 18 : 14, '#a8dcff'], [big ? 8 : 6, '#ffffff']].forEach(([w, c]) => {
        g.strokeStyle = c;
        for (let i = 0; i < N; i++) {
          const s0 = aT + (aH - aT) * i / N, s1 = aT + (aH - aT) * (i + 1) / N;
          g.lineWidth = Math.max(1, w * (i + 1) / N); g.beginPath(); g.arc(cx, 0, r, s0, s1 + .02); g.stroke();
        }
      });
      g.restore(); g.globalAlpha = 1;
      if (sm && k > .3) {
        const kk = (k - .3) / .7, rr = 24 + 80 * easeOut(kk);
        g.globalAlpha = 1 - kk; R(-rr, 50, rr * 2, 5, '#ffffff'); R(-rr * .7, 55, rr * 1.4, 4, '#e8d2a0'); g.globalAlpha = 1;
      }
      break;
    }
    case 'impact': {
      if (fxFrame('hit', Math.min(8, k * 9 | 0), x, y, f.big ? .5 : .38, .5, .5, false)) break;
      if (k < .7) {
        const s = (f.big ? 1.3 : .85) * (k < .25 ? .4 + 2.4 * k : 1 - (k - .25) * 1.1);
        const star = (r1, r2, c) => {
          g.fillStyle = c; g.beginPath();
          for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + (f.dir > 0 ? .2 : -.2), rr = i % 2 ? r2 : r1; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
          g.closePath(); g.fill();
        };
        star(74 * s, 28 * s, INK); star(64 * s, 22 * s, '#ffd23a'); star(40 * s, 14 * s, '#ffffff');
      }
      if (k < .35) { g.strokeStyle = '#ffffff'; g.lineWidth = 6 * (1 - k / .35); g.beginPath(); g.arc(x, y, 24 + 100 * k, 0, 7); g.stroke(); }
      break;
    }
    case 'roar': {
      if (fxFrame('roar', Math.min(8, k * 9 | 0), x, y, .55, .5, .5, false)) { txt('으아아!', x, y - 90 - k * 20, 30, '#fff', 'center', INK, 7); break; }
      for (let i = 0; i < 3; i++) { const r = (24 + i * 22) * (0.4 + k); g.strokeStyle = i % 2 ? '#fff' : '#ffd866'; g.lineWidth = 8 * (1 - k) + 1; g.strokeRect(x - r, y - r, r * 2, r * 2); }
      txt('으아아!', x, y - 90 - k * 20, 30, '#fff', 'center', INK, 7);
      break;
    }
    case 'fire': {
      if (fxFrame('fire', Math.min(8, k * 9 | 0), x, y + 44, .42, .5, 1)) break;
      for (let i = 0; i < 7; i++) {
        const px = (i - 3) * 16, h = (34 + (i * 37 % 40)) * Math.sin(Math.PI * Math.min(1, k * 1.1)) * (0.7 + 0.3 * Math.sin(T / 40 + i));
        R(px - 8, 46 - h, 16, h, '#e0473c'); R(px - 5, 46 - h * .72, 10, h * .72, '#ff9a3a'); R(px - 2, 46 - h * .4, 4, h * .4, '#ffe45a');
      }
      break;
    }
    case 'thunder': {
      if (fxFrame('thunder', Math.min(8, k * 9 | 0), x, y + 40, 1, .5, .95, false, 0, 2.4)) break;
      if (k < .75) {
        const pts = [[0, -360], [-16, -240], [12, -180], [-20, -80], [8, -36], [0, 36]];
        g.lineJoin = 'miter';
        g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(x + p[0], y + p[1]) : g.moveTo(x + p[0], y + p[1])); g.stroke();
        g.strokeStyle = (T / 50 | 0) % 2 ? '#fff' : '#ffe45a'; g.lineWidth = 7; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(x + p[0], y + p[1]) : g.moveTo(x + p[0], y + p[1])); g.stroke();
      }
      const r = 60 * k; R(-r, 32, r * 2, 7, '#ffe45a');
      break;
    }
    case 'firesea': { fxFrame('firesea', Math.min(8, k * 9 | 0), x, y + 44, .46, .5, 1); break; }
    case 'arrowhit': { fxFrame('arrow', 3 + Math.min(2, k * 3 | 0), x - (f.dir || 1) * 26, y, .34, .5, .5, (f.dir || 1) < 0); break; }
    case 'arrow': {
      if (fxFrame('arrowrain', Math.min(8, k * 9 | 0), x, y + 40, .5, .5, 1)) break;
      for (let i = 0; i < 5; i++) {
        const kk = Math.min(1, k * 1.6 - i * .08); if (kk <= 0 || kk >= 1) continue;
        const ax = (i - 2) * 22 - 100 * (1 - kk), ay = -220 * (1 - kk) + 26;
        g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(x + ax - 24, y + ay - 52); g.lineTo(x + ax, y + ay); g.stroke();
        g.strokeStyle = '#e8d2a0'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + ax - 24, y + ay - 52); g.lineTo(x + ax, y + ay); g.stroke();
      }
      break;
    }
    case 'chain': {
      if (fxFrame('chain', Math.min(8, k * 9 | 0), x, y + 14, .55, .5, .5, false)) break;
      for (let i = 0; i < 6; i++) { const a = T / 120 + i * 1.05, r = 50 * (1 - k * .5); R(Math.cos(a) * r - 7, Math.sin(a) * r * .5 - 7, 14, 14, i % 2 ? '#c9a0ff' : '#8a5ad8'); R(Math.cos(a) * r - 3, Math.sin(a) * r * .5 - 3, 6, 6, '#fff'); }
      break;
    }
    case 'charm': {
      if (fxFrame('charm', Math.min(8, k * 9 | 0), x, y - 6, .62, .5, .5, false)) break;
      for (let i = 0; i < 5; i++) {
        const hx = (i - 2) * 26, hy = -k * 80 - i * 10 + 26;
        R(hx - 8, hy - 6, 6, 6, '#ff7aa8'); R(hx + 2, hy - 6, 6, 6, '#ff7aa8'); R(hx - 8, hy, 16, 6, '#ff7aa8'); R(hx - 5, hy + 6, 10, 4, '#ff7aa8'); R(hx - 2, hy + 10, 4, 3, '#ff7aa8');
      }
      break;
    }
    case 'heal': {
      if (fxFrame('heal', Math.min(8, k * 9 | 0), x, y + 70, .72, .5, 1, false)) break;
      for (let i = 0; i < 5; i++) { const hx = (i - 2) * 24 + Math.sin(i * 5) * 6, hy = 34 - k * 110 - (i % 2) * 20; R(hx - 4, hy - 11, 8, 22, '#7dff9a'); R(hx - 11, hy - 4, 22, 8, '#7dff9a'); }
      break;
    }
    case 'dust': { fxFrame('dust', Math.min(8, k * 9 | 0), x, y, f.sc || .3, .5, 1, false); break; }
    case 'smoke': { fxFrame('smoke', Math.min(8, k * 9 | 0), x, y, .5, .5, .8, false); break; }
    case 'splash': { fxFrame('splash', Math.min(8, k * 9 | 0), x, y, f.sc || .34, .5, .7, false); break; }
    case 'wind': { fxFrame('wind', Math.min(8, k * 9 | 0), x, y, .5, .5, .5, (f.dir || 1) < 0); break; }
    case 'guard': { fxFrame('guard', Math.min(8, k * 9 | 0), x, y, .5, .5, .5, false); break; }
    case 'buff': {
      if (fxFrame('buff', Math.min(8, k * 9 | 0), x, y + 70, .62, .5, 1, false)) break;
      for (let i = 0; i < 4; i++) { const hx = (i - 1.5) * 28, hy = 34 - k * 110 - (i % 2) * 18; R(hx - 5, hy, 10, 20, '#ff6a5a'); R(hx - 11, hy, 22, 6, '#ff6a5a'); R(hx - 7, hy - 6, 14, 6, '#ff6a5a'); R(hx - 3, hy - 11, 6, 5, '#ff6a5a'); }
      break;
    }
    case 'p-arrow': {
      if (f.ly !== undefined && Math.hypot(x - f.lx, y - f.ly) > 0.5) f.ang = Math.atan2(y - f.ly, x - f.lx);
      f.lx = x; f.ly = y; if (f.ang === undefined) f.ang = f.dir > 0 ? 0 : Math.PI;
      if (fxFrame('arrow', (T / 60 | 0) % 3, x, y, .34, .6, .5, false, f.ang)) break;
      g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(x - f.dir * 38, y); g.lineTo(x, y); g.stroke();
      g.strokeStyle = '#e8d2a0'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - f.dir * 38, y); g.lineTo(x, y); g.stroke();
      R(f.dir > 0 ? 0 : -9, -5, 9, 10, '#e6ecf2');
      break;
    }
    case 'p-orb': {
      if (f.ly !== undefined && Math.hypot(x - f.lx, y - f.ly) > 0.5) f.ang = Math.atan2(y - f.ly, x - f.lx);
      f.lx = x; f.ly = y; if (f.ang === undefined) f.ang = f.dir > 0 ? 0 : Math.PI;
      if (fxFrame('fireball', (T / 70 | 0) % 9, x, y, .34, .6, .5, false, f.ang)) break;
      R(-14, -14, 28, 28, INK); R(-10, -10, 20, 20, '#ff9a3a'); R(-6, -6, 12, 12, '#ffe45a'); R(-2, -2, 4, 4, '#fff');
      R(-f.dir * 22 - 5, -5, 10, 10, '#e0473c'); R(-f.dir * 34 - 3, -3, 6, 6, '#e0473c');
      break;
    }
  }
}

/* 유리·불리·숨음 글씨: 나무나 장수 뒤에 가려지지 않게 맨 위에 그려요 */
function drawLabels() {
  const sel = B.sel, opts = B.opts;
  const tset = sel && (B.skillMode ? skillTargets(sel) : (opts && opts.targets));
  if (!tset) return;
  tset.forEach((info, e) => {
    const [x, y] = hexXY(e.c, e.r), m = typeMul(sel.type, e.type);
    const hid = (isRanged(sel) && coverOf(sel, e)) ? '숨음' : '';
    if (m !== 1) txt(m > 1 ? '유리!' : '불리', x, y - 128 - Math.abs(Math.sin(T / 200)) * 6, 24, m > 1 ? '#7dff9a' : '#ff8f84', 'center', INK, 6);
    if (hid) txt(hid, x, y - (m !== 1 ? 156 : 128) - Math.abs(Math.sin(T / 200)) * 6, 22, '#9fd8ff', 'center', INK, 6);
  });
}

function renderBattle() {
  if (!B || !B.bg || !B.cells) { g.fillStyle = INK; g.fillRect(0, 0, 1280, 720); return; }
  g.save();
  if (B.shake > 0.5) { g.translate(Math.round(rand(-1, 1) * B.shake), Math.round(rand(-1, 1) * B.shake * .6)); B.shake *= 0.86; }
  g.drawImage(B.bg, 0, 0, 1280, 720);
  /* 떠다니는 구름: 배경 그림에서 오려 낸 구름 그림을 천천히 흘려요 (평지처럼 하늘이 없는 배경에는 안 그려요) */
  const CL = B.terrain !== 'plain' ? propList('cloud') : [];
  if (CL.length) {
    const CY = [16, 62, 34, 84, 48];
    CL.forEach((im, i) => { const w = im.width * 0.6, h = im.height * 0.6, span = 1280 + w + 120, x = ((T / (70 + i * 23) + i * 290) % span) - w - 60; g.save(); g.imageSmoothingEnabled = true; g.globalAlpha = 0.92; g.drawImage(im, Math.round(x), CY[i % 5], w, h); g.restore(); });
  } else if (!BGIMG[B.terrain]) for (let i = 0; i < 3; i++) g.drawImage(cloudCv, Math.round(((T / 50 + i * 470) % 1500) - 120), 10 + i * 26, 110, 44);
  drawBoard();
  /* 장애물과 장수를 위에서 아래 순서로 */
  const list = [];
  for (const k in B.cells) if (B.cells[k].block && B.cells[k].block !== 3) list.push({ y: hexXY(B.cells[k].c, B.cells[k].r)[1], ob: B.cells[k] });
  B.units.forEach(u => { if (u.alpha > 0.02) list.push({ y: u.y, u }); });
  list.sort((a, b) => a.y - b.y).forEach(o => o.u ? drawUnit(o.u) : drawObstacle(o.ob));
  B.units.forEach(drawBadge);
  if (FXIMG.splash && T > (B.nextSplash || 0)) { B.nextSplash = T + 1800 + Math.random() * 2600; const ps = Object.values(B.cells).filter(c => c.block === 3); if (ps.length) { const c = ps[Math.random() * ps.length | 0], [px, py] = hexXY(c.c, c.r); addFx('splash', px, py + 30 * persp(py) * .88, 900, { sc: .3 * persp(py) }); } }
  drawLabels();
  /* 효과 */
  B.fx = B.fx.filter(f => T - f.t0 < f.ms);
  B.fx.forEach(drawFx);
  B.sparks = B.sparks.filter(p => T - p.t0 < p.life);
  B.sparks.forEach(p => {
    const age = (T - p.t0) * speed / 1000, sx = p.x + p.vx * age, sy = p.y + p.vy * age + 900 * age * age;
    const sz = p.s * (1 - (T - p.t0) / p.life * .5);
    g.fillStyle = INK; g.fillRect(Math.round(sx - sz / 2 - 2), Math.round(sy - sz / 2 - 2), Math.round(sz + 4), Math.round(sz + 4));
    g.fillStyle = p.c; g.fillRect(Math.round(sx - sz / 2), Math.round(sy - sz / 2), Math.round(sz), Math.round(sz));
  });
  B.pops = B.pops.filter(p => T - p.t0 < 1000);
  B.pops.forEach(p => {
    const k = (T - p.t0) / 1000;
    g.globalAlpha = k > .7 ? 1 - (k - .7) / .3 : 1;
    txt(p.text, p.x, p.y - easeOut(k) * 44, p.big ? 40 : 28, p.color, 'center', INK, p.big ? 8 : 6);
    g.globalAlpha = 1;
  });
  g.restore();

  /* 필살기 컷인 */
  if (B.cut) drawCut(B.cut);
  if (B.banner) {
    const b = B.banner, k = b.k, a = k < .2 ? k / .2 : k > .8 ? (1 - k) / .2 : 1;
    g.globalAlpha = a;
    g.fillStyle = INK; g.fillRect(0, 318, 1280, 104); g.fillStyle = b.color; g.fillRect(0, 326, 1280, 88);
    txt(b.text, 640 + (1 - easeOut(Math.min(1, k * 3))) * 200, 370, 64, '#fff', 'center', INK, 12);
    g.globalAlpha = 1;
  }
}

/* 필살기 큰 장면 그리기 */
function drawCut(c) {
  const k = c.k, P = c.u.side === 'P';
  const inK = Math.min(1, k / .18), outK = Math.max(0, (k - .88) / .12), vis = inK * (1 - outK);
  const HIT = .5, after = Math.max(0, k - HIT);
  const col = P ? FACTIONS[G.nation].color : (FACTIONS[c.u.gen.f] || {}).color || '#888';
  /* 흔들림: 번쩍하는 순간 크게 */
  const sh = k >= HIT ? 18 * Math.max(0, 1 - after / .2) : 0;
  g.save();
  if (sh > .5) g.translate(rand(-1, 1) * sh, rand(-1, 1) * sh * .6);
  g.fillStyle = `rgba(8,6,14,${0.72 * vis})`; g.fillRect(-40, -40, 1360, 800);
  const h = 330 * easeOut(inK) * (1 - outK), cy = 360;
  if (h > 4) {
    /* 띠: 비스듬한 붓 모양 */
    const tilt = P ? -38 : 38;
    g.fillStyle = INK; g.beginPath();
    g.moveTo(-40, cy - h / 2 - 10 + tilt); g.lineTo(1320, cy - h / 2 - 10 - tilt); g.lineTo(1320, cy + h / 2 + 10 - tilt); g.lineTo(-40, cy + h / 2 + 10 + tilt); g.closePath(); g.fill();
    g.fillStyle = col; g.beginPath();
    g.moveTo(-40, cy - h / 2 + tilt); g.lineTo(1320, cy - h / 2 - tilt); g.lineTo(1320, cy + h / 2 - tilt); g.lineTo(-40, cy + h / 2 + tilt); g.closePath(); g.fill();
    g.save(); g.clip();
    /* 집중선: 장수 뒤에서 퍼져 나가는 빛줄기 */
    const fx = P ? 400 : 880;
    g.translate(fx, cy); g.rotate(T / 900 * (P ? 1 : -1));
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * Math.PI * 2, w = i % 2 ? .05 : .09;
      g.fillStyle = i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(255,240,180,.24)';
      g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w) * 1100, Math.sin(a - w) * 1100); g.lineTo(Math.cos(a + w) * 1100, Math.sin(a + w) * 1100); g.closePath(); g.fill();
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.restore();
    /* 장수: 준비 자세로 날아왔다가, 번쩍하는 순간 공격 자세 */
    if (h > 140) {
      g.save(); g.beginPath();
      g.moveTo(-40, cy - h / 2 + tilt); g.lineTo(1320, cy - h / 2 - tilt); g.lineTo(1320, cy + h / 2 - tilt); g.lineTo(-40, cy + h / 2 + tilt); g.closePath(); g.clip();
      const slide = easeOut(Math.min(1, k / .32));
      const push = k >= HIT ? 60 * easeOut(Math.min(1, after / .12)) : 0;
      const sx = P ? -260 + 640 * slide + push : 1540 - 640 * slide - push;
      const sc = c.u.mounted ? 2.6 : 3.1;
      drawGen(genSprite(c.u.gen, c.u.mounted), sx, cy + h / 2 + 10, sc, !P, 1, k < HIT ? -1 : 1, false, false, { mounted: c.u.mounted });
      g.restore();
    }
    /* 필살기 이름: 글자가 하나씩 쾅쾅 찍혀요 */
    if (k > .22) {
      const chars = [...c.name], tx = P ? 860 : 420, size = chars.length > 6 ? 70 : 88;
      g.font = `${size}px ${FONT}`;
      const total = g.measureText(c.name).width;
      let x = tx - total / 2;
      chars.forEach((ch, i) => {
        const w = g.measureText(ch).width, t0 = .22 + i * .045, kk = Math.min(1, Math.max(0, (k - t0) / .07));
        if (kk > 0) {
          const z = 1 + 1.6 * (1 - easeOut(kk));
          g.save(); g.globalAlpha = kk; g.translate(x + w / 2, cy - 30); g.scale(z, z);
          txt(ch, 0, 0, size, k >= HIT ? '#fff' : '#ffe9a8', 'center', INK, 14);
          g.restore();
        }
        x += w;
      });
      g.globalAlpha = Math.min(1, (k - .22) / .1);
      txt(c.u.gen.name + '의 필살기!', tx, cy + 58, 34, '#ffd866', 'center', INK, 7);
      g.globalAlpha = 1;
    }
  }
  g.restore();
  /* 번쩍! 하얀 빛 */
  if (k >= HIT && after < .14) { g.fillStyle = `rgba(255,255,255,${0.85 * (1 - after / .14)})`; g.fillRect(0, 0, 1280, 720); }
}
