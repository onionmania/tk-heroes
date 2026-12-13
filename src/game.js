/* ===== 엔진 · 게임 상태 · 지도 화면 ===== */
const $ = id => document.getElementById(id);
const stage = $('stage'), cv = $('cv'), g = cv.getContext('2d');
g.imageSmoothingEnabled = false;
const FONT = '"Do Hyeon","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
const SAVE_KEY = 'samgukji-kkoma-v1';
const RECRUIT_COST = 100;
/* 난이도: 적 병사 수, 서로 주는 피해, 적 기합, 설득 확률, 실패 시 잃는 병사, 졌을 때 돌아오는 병사, 적이 쳐들어올 확률 */
const DIFF = {
  easy:   { name: '쉬움',   maxFoes: 4, foeTroops: 0.75, lvUp: 0, myDmg: 1.1,  foeDmg: 1.0,  foeGauge: 0.5,  persuade: 10,  failLoss: 20, back: 0.5,  invade: 0 },
  normal: { name: '보통',   maxFoes: 5, foeTroops: 1.0,  lvUp: 0, myDmg: 1.0,  foeDmg: 1.15, foeGauge: 1.0,  persuade: 0,   failLoss: 30, back: 0.25, invade: 0.28 },
  hard:   { name: '어려움', maxFoes: 5, foeTroops: 1.15,  lvUp: 1, myDmg: 0.95, foeDmg: 1.3,  foeGauge: 1.2,  persuade: -12, failLoss: 50, back: 0.15, invade: 0.3 },
};
const TROOPS = [0, 70, 85, 100, 112, 124, 135];

let G = null;            // 저장되는 게임 상태
let scene = 'title';     // 지금 화면
let baseScene = 'title'; // 캔버스에 그릴 바탕 화면
let scale = 1, T = 0, lastTs = 0, speed = 1;
const tweens = [];
let stopUntil = 0;   // 맞는 순간 잠깐 멈칫(히트스톱)
function hitStop(ms) { stopUntil = Math.max(stopUntil, T + ms / speed); }
let selCity = null, pickNation = 'shu', pickDiff = 'easy';
let titleBg = null, mapBg = null, cloudCv = null;

function fit() {
  /* 화면 크기를 여러 방법으로 읽어서, 설치한 앱(전체화면)에서도 가운데에 딱 맞게 */
  const vv = window.visualViewport, de = document.documentElement;
  const W = Math.round(Math.min(window.innerWidth || 1e9, de.clientWidth || 1e9, vv ? vv.width + vv.offsetLeft : 1e9)) || 1280;
  const H = Math.round(Math.min(window.innerHeight || 1e9, de.clientHeight || 1e9, vv ? vv.height + vv.offsetTop : 1e9)) || 720;
  const s = Math.min(W / 1280, H / 720);
  scale = s > 0 ? s : 1;
  stage.style.left = '0px'; stage.style.top = '0px';
  stage.style.transform = `translate(${(W - 1280 * scale) / 2}px,${(H - 720 * scale) / 2}px) scale(${scale})`;
}
['resize', 'orientationchange', 'fullscreenchange', 'pageshow', 'load'].forEach(ev => window.addEventListener(ev, () => { fit(); setTimeout(fit, 300); }));
if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);
setInterval(fit, 1000);

function tween(ms, fn) { return new Promise(res => tweens.push({ t: 0, ms: Math.max(1, ms), fn, res })); }
const wait = ms => tween(ms, null);
const easeOut = k => 1 - (1 - k) * (1 - k);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.random() * arr.length | 0];
/* 받침에 맞춰 조사 붙이기 */
function josa(w, a, b) {
  const c = w.charCodeAt(w.length - 1) - 0xAC00;
  if (c < 0 || c > 11171) return w + a;
  const jong = c % 28;
  if (a === '으로') return w + (jong === 0 || jong === 8 ? '로' : '으로');
  return w + (jong ? a : b);
}

function frame(ts) {
  const dt = Math.min(50, (ts - lastTs) || 16); lastTs = ts; T += dt;
  if (T >= stopUntil) for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    tw.t += dt * speed;
    const k = Math.min(1, tw.t / tw.ms);
    if (tw.fn) tw.fn(k);
    if (k >= 1) { tweens.splice(tweens.indexOf(tw), 1); tw.res(); }
  }
  try { render(); } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}

function txt(s, x, y, size, color, align, stroke, sw) {
  g.font = `${size}px ${FONT}`; g.textAlign = align || 'center'; g.textBaseline = 'middle';
  if (stroke !== null) { g.lineJoin = 'round'; g.lineWidth = sw || 6; g.strokeStyle = stroke || INK; g.strokeText(s, x, y); }
  g.fillStyle = color; g.fillText(s, x, y);
}
function drawSpr(c, x, y, s, flip, alpha) {
  if (alpha !== undefined && alpha < 1) g.globalAlpha = Math.max(0, alpha);
  if (flip) { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(-1, 1); g.drawImage(c, -c.width * s / 2, -c.height * s, c.width * s, c.height * s); g.restore(); }
  else g.drawImage(c, Math.round(x - c.width * s / 2), Math.round(y - c.height * s), c.width * s, c.height * s);
  g.globalAlpha = 1;
}

/* 장수 그리기: 몸과 무기를 따로 그려서 무기를 휘둘러요 */
function drawGen(spr, x, y, s, flip, alpha, ang, white, hurt, st) {
  if (alpha !== undefined && alpha < 1) g.globalAlpha = Math.max(0, alpha);
  st = st || {};
  if (spr.frames) {
    /* 6장면: 0 서기 · 1 걷기 · 2 공격 준비 · 3 공격 순간 · 4 맞음 · 5 승리 환호
       말 탄 그림표가 있으면 말 탄 장면을 써요. (옛 4칸 그림: 서기 · 젖히기 · 내려치기 · 맞음) */
    const horse = st.mounted && spr.hframes, set = horse ? (white ? spr.whframes : spr.hframes) : (white ? spr.wframes : spr.frames);
    const n = set.length;
    let k = 0;
    if (n >= 9) {   /* 0 서기 · 1~3 걷기 · 4 준비 · 5 공격 · 6 방어 · 7 맞음 · 8 승리 */
      if (st.cheer) k = 8; else if (hurt) k = 7; else if (st.pose) k = st.pose + 2; else if (ang > 0.6) k = 5; else if (ang < -0.4) k = 4;
      else if (st.walk || st.walking) k = [1, 2, 3, 2][(T / 120 | 0) % 4]; else if (st.rest) k = 6;
    } else if (n >= 6) {
      if (st.cheer) k = 5; else if (hurt) k = 4; else if (st.pose) k = st.pose; else if (ang > 0.6) k = 3; else if (ang < -0.4) k = 2;
      else if (st.walk || st.walking) k = (T / 130 | 0) % 2 ? 1 : 0;
    } else { k = ang < -0.4 ? 1 : ang > 0.6 ? 2 : 0; if (hurt && n === 4) k = 3; }
    if (k >= n) k = 0;
    s *= (horse ? spr.hsc : spr.sc) || 1;   // 장수마다 다른 덩치 (tools/sizes.py)
    if (!horse && n >= 6) s *= 0.85;   // 걷는 장수는 조금 작게
    const f = set[k], W = f.width * s, H = f.height * s;
    g.save(); g.translate(Math.round(x), Math.round(y)); if (flip) g.scale(-1, 1);
    g.drawImage(f, Math.round(-W / 2), Math.round(-H), W, H);
    g.restore(); g.globalAlpha = 1; return;
  }
  const b = white ? spr.wb : spr.body, w = white ? spr.ww : spr.weap;
  const W = b.width * s, H = b.height * s;
  g.save(); g.translate(Math.round(x), Math.round(y)); if (flip) g.scale(-1, 1);
  g.drawImage(b, Math.round(-W / 2), Math.round(-H), W, H);
  const px = -W / 2 + spr.pivot[0] * s, py = -H + spr.pivot[1] * s;
  g.translate(px, py); if (ang) g.rotate(ang);
  g.drawImage(w, -spr.pivot[0] * s, -spr.pivot[1] * s, W, H);
  g.restore();
  /* 그림 파일 장수: 쥔 주먹을 무기 위에 다시 그려요 */
  const f = white ? spr.wf : spr.front;
  if (f) { g.save(); g.translate(Math.round(x), Math.round(y)); if (flip) g.scale(-1, 1); g.drawImage(f, Math.round(-W / 2), Math.round(-H), W, H); g.restore(); }
  g.globalAlpha = 1;
}

/* ── 화면 전환 ── */
function show(name) {
  scene = name;
  if (name === 'title' || name === 'pick') baseScene = 'title';
  else if (name === 'map' || name === 'deploy') baseScene = 'map';
  else if (name === 'battle') baseScene = 'battle';
  else if (name === 'ending') baseScene = 'ending';
  document.querySelectorAll('.scene').forEach(s => s.classList.toggle('on', s.id === 's-' + name));
}

function modal(html, buttons) {
  return new Promise(res => {
    const m = $('modal');
    m.innerHTML = `<div class="box win">${html}<div class="row"></div></div>`;
    const row = m.querySelector('.row');
    buttons.forEach(b => {
      const el = document.createElement('button');
      el.type = 'button'; el.className = 'btn ' + (b.cls || ''); el.textContent = b.label;
      el.addEventListener('click', () => { Sound.init(); Sound.play('tap'); m.classList.remove('on'); m.innerHTML = ''; res(b.value); });
      row.appendChild(el);
    });
    m.classList.add('on');
  });
}
let toastTimer = 0;
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2400);
}

/* ── 저장 ── */
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(G)); } catch (e) { /* 저장이 안 되어도 계속 */ } }
function loadSave() {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return validSave(s) ? s : null; } catch (e) { return null; }
}
function validSave(s) {
  if (!(s && s.v === 1 && FACTIONS[s.nation] && s.owners && Array.isArray(s.roster) && DIFF[s.diff])) return false;
  if (!Array.isArray(s.wander)) s.wander = [];
  if (typeof s.scouted !== 'number') s.scouted = FACTIONS[s.nation].recruits.length - (s.pool || []).length;
  if (!s.forge) s.forge = 0;
  return true;
}
/* 말 탄 적 장수를 물리치면 말을 얻어요. 말을 탈 수 있는 우리 장수(힘 센 순서)에게 저절로 태워요. */
async function horseReward(n) {
  G.horses = G.horses || []; G.spareHorse = (G.spareHorse || 0) + (n || 0);
  const can = G.roster.filter(id => HORSE_CAP.includes(id) && !G.horses.includes(id)).sort((a, b) => unitPower(GENERALS[b]).atk - unitPower(GENERALS[a]).atk);
  const got = [];
  while (G.spareHorse > 0 && can.length) { const id = can.shift(); G.horses.push(id); G.spareHorse--; got.push(GENERALS[id].name); }
  save();
  if (n > 0 && !got.length) await modal(`<h2>말을 얻었어요!</h2><p>말 ${n}마리를 얻었어요. 말을 탈 수 있는 장수가 우리 편이 되면 태워 줄게요.</p>`, [{ label: '좋아요!', cls: 'green', value: true }]);
  if (got.length) { Sound.play('win'); await modal(`<h2>말을 얻었어요!</h2><p><b style="color:#ffd866">${got.join(', ')}</b> 말을 탔어요!<br>이제 한 번에 더 멀리 움직여요.</p>`, [{ label: '달려라!', cls: 'green', value: true }]); }
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* 무시 */ } }

/* ── 규칙 ── */
const isMine = id => G.owners[id] === G.nation;
const myCities = () => Object.keys(CITIES).filter(isMine);
function neighbors(id) { const r = []; EDGES.forEach(([a, b]) => { if (a === id) r.push(b); else if (b === id) r.push(a); }); return r; }
const attackable = id => !isMine(id) && neighbors(id).some(isMine);
const combat = gen => gen.st[0] * 0.4 + Math.max(gen.st[1], gen.st[2]) * 0.6;
const starsOf = gen => { const c = combat(gen); return c >= 93 ? 5 : c >= 87 ? 4 : c >= 80 ? 3 : c >= 72 ? 2 : 1; };
const capOf = gen => 50 + gen.st[0] + 6 * ((G && G.forge) || 0);
function income() {
  let pol = 0; G.roster.forEach(id => pol += GENERALS[id].st[3]);
  let v = 100 * myCities().length + Math.round(pol / 12);
  if (G.nation === 'wu') v = Math.round(v * 1.3);
  return v;
}
function recruitAmount() {
  let ch = 0; G.roster.forEach(id => ch = Math.max(ch, GENERALS[id].st[4]));
  let v = 70 + Math.round(ch / 4);
  if (G.nation === 'wei') v = Math.round(v * 1.3);
  return v;
}
const scoutCost = () => Math.min(500, 150 + G.scouted * 50);
const FORGE_MAX = 12;
const forgeCost = () => 200 + (G.forge || 0) * 150;
const dateStr = () => `${184 + Math.floor(G.turn / 12)}년 ${G.turn % 12 + 1}월`;
const cityLevel = id => Math.min(6, (G.levels[id] || 1) + Math.floor(Math.max(0, myCities().length - 2) / 3));
function typeMul(a, d) { if (TYPES[a].beats === d) return 1.5; if (TYPES[d].beats === a) return 0.7; return 1; }
function starHtml(n) { return '<span class="stars">' + '★'.repeat(n) + '<i>' + '★'.repeat(5 - n) + '</i></span>'; }
function typeHtml(type) { return `<img src="${iconUrl(type)}" alt="">${TYPES[type].name}`; }

function newGame(nation, diff) {
  const F = FACTIONS[nation];
  G = { v: 1, nation, diff, gold: 300, soldiers: 300, turn: 0, wins: 0, owners: {}, levels: {}, roster: F.start.slice(), pool: F.recruits.slice(), tutorial: false, sound: Sound.on, won: false, fought: false, forge: 0, wander: [], scouted: 0 };
  for (const id in CITIES) G.owners[id] = CITIES[id].owner;
  /* 우리 성에서 멀수록 강한 적 */
  const dist = {}; const q = [];
  myCities().forEach(id => { dist[id] = 0; q.push(id); });
  while (q.length) { const c = q.shift(); neighbors(c).forEach(n => { if (dist[n] === undefined) { dist[n] = dist[c] + 1; q.push(n); } }); }
  for (const id in CITIES) G.levels[id] = Math.min(6, Math.max(1, (dist[id] || 1) + (CITIES[id].capital ? 1 : 0)));
}

/* 성을 지키는 적 장수들 (우리 편이 된 장수는 빼고, 모자라면 부장으로 채움) */
function garrison(cityId) {
  const c = CITIES[cityId], owner = G.owners[cityId];
  return c.gar.filter(id => GENERALS[id].f === owner && !G.roster.includes(id) && !G.wander.includes(id)).map(id => GENERALS[id]);
}
function foeLineup(cityId) {
  const owner = G.owners[cityId];
  const lv = Math.min(6, cityLevel(cityId) + DIFF[G.diff].lvUp), mul = DIFF[G.diff].foeTroops;
  const count = Math.min(DIFF[G.diff].maxFoes, 3 + Math.floor((lv - 1) / 2));   // 적이 강해질수록 부대 수도 늘어나요 (3~5)
  const gens = garrison(cityId).sort((a, b) => combat(b) - combat(a)).slice(0, count);
  const ty = ['S', 'A', 'C'];
  let n = 0;
  while (gens.length < count) { gens.push(makeCaptain(owner, ty[(n + cityId.length) % 3], n)); n++; }
  return gens.map(gen => ({ gen, troops: Math.round(TROOPS[lv] * mul * (gen.generic ? 0.8 : 1)) }));
}

/* ── 지도 그리기 ── */
function renderMap() {
  g.drawImage(mapBg, 0, 0, 1280, 720);
  for (let i = 0; i < 4; i++) {
    const x = ((T / 60 + i * 380) % 1500) - 120, y = 70 + i * 150 + Math.sin(i * 9) * 30;
    g.globalAlpha = .55; g.drawImage(cloudCv, Math.round(x), Math.round(y), 120, 48); g.globalAlpha = 1;
  }
  if (!G) return;
  /* 길 */
  EDGES.forEach(([a, b]) => {
    const A = CITIES[a], Bc = CITIES[b];
    const hot = isMine(a) !== isMine(b) && !G.fought;
    const dx = Bc.x - A.x, dy = Bc.y - A.y, len = Math.hypot(dx, dy), n = Math.floor(len / 18);
    const ph = hot ? (T / 50) % 18 : 0;
    for (let i = 0; i <= n; i++) {
      const d = i * 18 + ph; if (d > len) break;
      const x = Math.round(A.x + dx * d / len), y = Math.round(A.y + dy * d / len);
      g.fillStyle = INK; g.fillRect(x - 4, y - 4, 8, 8);
      g.fillStyle = hot ? '#ffd866' : '#f3e6c0'; g.fillRect(x - 2, y - 2, 4, 4);
    }
  });
  /* 성 */
  const ids = Object.keys(CITIES).sort((a, b) => CITIES[a].y - CITIES[b].y);
  ids.forEach(id => {
    const c = CITIES[id], F = FACTIONS[G.owners[id]], mine = isMine(id), att = attackable(id);
    if (selCity === id) {
      g.strokeStyle = '#fff'; g.lineWidth = 5; g.setLineDash([10, 8]); g.lineDashOffset = -T / 40;
      g.beginPath(); g.ellipse(c.x, c.y + 8, 62, 30, 0, 0, 7); g.stroke(); g.setLineDash([]);
    }
    drawSpr(castleSprite(F.color), c.x, c.y + 20, 3);
    g.font = `24px ${FONT}`;
    const w = g.measureText(c.name).width + 22;
    g.fillStyle = INK; g.fillRect(c.x - w / 2 - 3, c.y + 21, w + 6, 34);
    g.fillStyle = mine ? '#ffd866' : '#fff'; g.fillRect(c.x - w / 2, c.y + 24, w, 28);
    g.fillStyle = F.color; g.fillRect(c.x - w / 2 + 3, c.y + 27, w - 6, 22);
    txt(c.name, c.x, c.y + 39, 22, '#fff', 'center', INK, 5);
    if (att && scene === 'map' && !G.fought) {
      const bob = Math.round(Math.sin(T / 220 + c.x) * 5);
      drawSpr(iconCv('swords'), c.x, c.y - 62 + bob, 3);
    }
    if (mine) {
      const bob = Math.round(Math.sin(T / 300 + c.x) * 3);
      txt('★', c.x - 44, c.y - 44 + bob, 28, '#ffd866', 'center', INK, 6);
    }
  });
}

function renderTitle() {
  g.drawImage(titleBg, 0, 0, 1280, 720);
  for (let i = 0; i < 3; i++) {
    const x = ((T / 40 + i * 520) % 1500) - 120;
    g.drawImage(cloudCv, Math.round(x), 40 + i * 60, 150, 60);
  }
  const L = [['zhangfei', 120, 640], ['liubei', 250, 590], ['guanyu', 370, 660]];
  const R = [['lvbu', 1160, 640], ['caocao', 1030, 590], ['sunquan', 910, 660]];
  L.forEach(([id, x, y], i) => drawGen(genSprite(GENERALS[id]), x, y + Math.round(Math.sin(T / 320 + i) * 3), 1.6, false, 1, Math.sin(T / 500 + i) * 0.15));
  R.forEach(([id, x, y], i) => drawGen(genSprite(GENERALS[id]), x, y + Math.round(Math.sin(T / 320 + i + 2) * 3), 1.6, true, 1, Math.sin(T / 500 + i + 2) * 0.15));
}

function render() {
  g.imageSmoothingEnabled = false;
  if (baseScene === 'title') renderTitle();
  else if (baseScene === 'map') renderMap();
  else if (baseScene === 'battle') renderBattle();
  else if (baseScene === 'ending') renderEnding();
}

/* ── 지도 화면 UI ── */
function refreshMap() {
  const F = FACTIONS[G.nation];
  const n = $('hud-nation'); n.textContent = F.full; n.style.background = F.color;
  $('hud-gold').textContent = G.gold; $('hud-sol').textContent = G.soldiers;
  $('hud-city').textContent = myCities().length; $('hud-date').textContent = dateStr();
  $('btn-ending').style.display = G.won ? '' : 'none';
  $('recruit-sub').textContent = `금 ${RECRUIT_COST} → 병사 +${recruitAmount()}`;
  const sc = $('btn-scout');
  if (G.pool.length || G.wander.length) { sc.disabled = false; $('scout-sub').textContent = `금 ${scoutCost()} → 새 장수`; }
  else { sc.disabled = true; $('scout-sub').textContent = '모두 모였어요'; }
  $('dex-sub').textContent = `우리 장수 ${G.roster.length}명`;
  $('next-sub').textContent = `금 +${income()}`;
  $('btn-sound').textContent = Sound.on ? '소리 켬' : '소리 끔';
  const fg = $('btn-forge'), fl = G.forge || 0;
  if (fl >= FORGE_MAX) { fg.disabled = true; $('forge-sub').textContent = '최고 단계!'; }
  else { fg.disabled = false; $('forge-sub').textContent = `금 ${forgeCost()} → 공격·병사 UP`; }
  fg.firstChild.textContent = fl ? `무기 강화 ${fl}단계` : '무기 강화';
  const low = G.soldiers < 100;
  $('btn-recruit').classList.toggle('pulse', low && G.gold >= RECRUIT_COST);
  $('btn-next').classList.toggle('pulse', G.fought || (low && G.gold < RECRUIT_COST));
  $('maphint').textContent = selCity ? '' : myCities().length === Object.keys(CITIES).length ? '천하통일! 장수 도감에서 모은 장수들을 구경해요.' : G.fought ? '이번 달 싸움은 끝! 병사를 모으고 다음 달을 눌러요.'
    : low ? (G.gold >= RECRUIT_COST ? '병사가 모자라요! 병사 모집을 눌러요.' : '금이 모자라요! 다음 달을 눌러요.') : '칼이 반짝이는 성을 눌러서 공격해요!';
}
function closeCity() { selCity = null; $('citypanel').classList.remove('on'); if (G) refreshMap(); }
function openCity(id) {
  selCity = id; Sound.play('tap');
  const c = CITIES[id], F = FACTIONS[G.owners[id]], p = $('citypanel');
  p.style.left = c.x > 640 ? '20px' : ''; p.style.right = c.x > 640 ? '' : '20px';
  let h = `<h3>${c.name} <span class="own" style="background:${F.color}">${F.full}</span></h3>`;
  if (isMine(id)) {
    h += `<p class="info">우리 성이에요!<br>달마다 금이 들어와요.</p><div class="row"><button class="btn gray" data-act="close" type="button">닫기</button></div>`;
  } else {
    const line = foeLineup(id), rest = garrison(id).filter(x => !line.some(l => l.gen === x));
    h += '<div class="gar">' + line.map(l => `<div class="mini"><img src="${genUrl(l.gen)}" alt="">${l.gen.name}</div>`).join('')
      + rest.map(x => `<div class="mini"><img src="${genUrl(x)}" alt="">${x.name}</div>`).join('') + '</div>';
    h += `<p class="info">적의 힘 ${starHtml(Math.min(5, cityLevel(id)))}<br>`;
    if (attackable(id) && G.fought) {
      h += `이번 달은 이미 싸웠어요.<br>다음 달을 누르고 다시 와요!</p><div class="row"><button class="btn gray" data-act="close" type="button">닫기</button></div>`;
    } else if (attackable(id)) {
      h += `이기면 장수들이 우리 편이 돼요!</p><div class="row"><button class="btn gray" data-act="close" type="button">닫기</button><button class="btn red pulse" data-act="attack" type="button">공격!</button></div>`;
    } else {
      h += `아직 길이 이어지지 않았어요.<br>가까운 성부터 차지해요.</p><div class="row"><button class="btn gray" data-act="close" type="button">닫기</button></div>`;
    }
  }
  p.innerHTML = h; p.classList.add('on');
  refreshMap();
}
$('citypanel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  Sound.init();
  if (b.dataset.act === 'close') { Sound.play('tap'); closeCity(); }
  if (b.dataset.act === 'attack') {
    if (G.soldiers < 10) { Sound.play('no'); toast('병사가 없어요! 병사 모집을 먼저 해요.'); return; }
    const id = selCity; closeCity(); openDeploy(id, 'attack');
  }
});

cv.addEventListener('pointerdown', e => {
  Sound.init();
  const r = stage.getBoundingClientRect();
  const x = (e.clientX - r.left) / scale, y = (e.clientY - r.top) / scale;
  if (scene === 'map' && G) {
    let best = null, bd = 70;
    for (const id in CITIES) { const c = CITIES[id], d = Math.hypot(c.x - x, c.y - 4 - y); if (d < bd) { bd = d; best = id; } }
    if (best) openCity(best); else closeCity();
  } else if (scene === 'battle') battleTap(x, y);
  else if (scene === 'ending') endingTap(x, y);
});

$('btn-recruit').addEventListener('click', () => {
  Sound.init();
  if (G.gold < RECRUIT_COST) { Sound.play('no'); toast('금이 모자라요. 다음 달을 누르면 금이 들어와요!'); return; }
  const n = recruitAmount(); G.gold -= RECRUIT_COST; G.soldiers += n;
  Sound.play('coin'); toast(`병사 ${n}명이 왔어요!`); save(); refreshMap();
});
$('btn-scout').addEventListener('click', async () => {
  Sound.init();
  if (!G.pool.length && !G.wander.length) return;
  const cost = scoutCost();
  if (G.gold < cost) { Sound.play('no'); toast(`금이 ${cost} 있어야 해요. 다음 달을 눌러 금을 모아요!`); return; }
  G.gold -= cost; G.scouted++;
  const fromPool = G.pool.length > 0, id = fromPool ? G.pool.shift() : G.wander.splice(Math.random() * G.wander.length | 0, 1)[0];
  G.roster.push(id); save(); refreshMap();
  await showJoin([GENERALS[id]], fromPool ? '새 장수가 왔어요!' : '떠났던 장수를 다시 만났어요!', fromPool ? '' : `${josa(GENERALS[id].name, '이', '가')} 이번엔 우리 편이 되어 주었어요.`);
});
$('btn-next').addEventListener('click', async () => {
  Sound.init(); closeCity();
  G.turn++; G.fought = false; const inc = income(); G.gold += inc;
  Sound.play('coin'); toast(`${dateStr()} · 금 +${inc}`); save(); refreshMap();
  await enemyMove();
});
$('btn-forge').addEventListener('click', () => {
  Sound.init();
  if ((G.forge || 0) >= FORGE_MAX) return;
  const cost = forgeCost();
  if (G.gold < cost) { Sound.play('no'); toast(`금이 ${cost} 있어야 해요. 다음 달을 눌러 금을 모아요!`); return; }
  G.gold -= cost; G.forge = (G.forge || 0) + 1;
  Sound.play('buff'); toast(`${G.forge}단계! 공격력이 세지고 장수마다 병사를 6명 더 이끌어요!`); save(); refreshMap();
});
$('btn-dex').addEventListener('click', () => { Sound.init(); Sound.play('tap'); openDex('map'); });
$('btn-sound').addEventListener('click', () => { Sound.on = !Sound.on; Sound.init(); if (G) { G.sound = Sound.on; save(); } Sound.play('ok'); refreshMap(); });
$('btn-ending').addEventListener('click', () => { Sound.init(); closeCity(); startEnding(); });
$('btn-help').addEventListener('click', () => { Sound.init(); Sound.play('tap'); showHelp(); });
$('btn-home').addEventListener('click', async () => {
  Sound.init(); Sound.play('tap');
  const ok = await modal('<h2>처음 화면으로</h2><p>지금까지 한 것은 저장되어 있어요.</p>', [{ label: '계속 하기', cls: 'gray', value: false }, { label: '처음 화면', value: true }]);
  if (ok) { closeCity(); goTitle(); }
});

function showHelp() {
  return modal(`<h2>이렇게 놀아요</h2><div class="help">
    <p><b>1.</b> <img src="${iconUrl('helmet')}" alt=""> <b>병사 모집</b>으로 병사를 모아요. 금이 없으면 <b>다음 달</b>을 눌러요.</p>
    <p><b>2.</b> <img src="${iconUrl('swords')}" alt=""> 칼이 반짝이는 성을 누르고 <b>공격!</b> 한 달에 한 번 싸울 수 있어요.</p>
    <p><b>3.</b> 장수를 다섯 명까지 골라 <b>출전!</b> 우리 차례에는 장수를 눌러 고르고,<br>　 <b style="color:#9dbaff">파란 칸</b>으로 움직이거나 <b style="color:#ff8f84">빨간 적</b>을 눌러 공격해요.</p>
    <p>　 말을 탄 기병은 멀리(4칸), 보병은 3칸, 궁병·책사는 2칸 움직여요. 궁병·책사는 멀리서 쏴요.</p>
    <p><b>4.</b> 기합이 다 차면 빨간 <b>필살기!</b> 단추를 눌러요.</p>
    <p><img src="${iconUrl('C')}" alt="">기병 ▶ <img src="${iconUrl('A')}" alt="">궁병 ▶ <img src="${iconUrl('S')}" alt="">보병 ▶ <img src="${iconUrl('C')}" alt="">기병 순서로 이겨요.</p>
    <p>성을 모두 차지하면 <b>천하통일!</b></p></div>`, [{ label: '알겠어요!', cls: 'green', value: true }]);
}

function showJoin(gens, title, text) {
  Sound.play('join');
  const cards = gens.map((gen, i) => `<div class="dcard paper" style="animation-delay:${i * 0.12}s"><img src="${genUrl(gen)}" alt=""><div class="nm">${gen.name}</div></div>`).join('');
  return modal(`<h2>${title}</h2>${text ? `<p>${text}</p>` : ''}<div class="joins">${cards}</div>`, [{ label: '좋아요!', cls: 'green', value: true }]);
}

/* 보통 난이도: 가끔 적이 쳐들어옴 */
async function enemyMove() {
  if (!DIFF[G.diff].invade || G.turn < (G.diff === 'hard' ? 2 : 3) || Math.random() > DIFF[G.diff].invade) return;
  const cand = [];
  for (const id in CITIES) if (!isMine(id)) neighbors(id).filter(isMine).forEach(t => cand.push([id, t]));
  if (!cand.length) return;
  const [from, to] = pick(cand);
  const F = FACTIONS[G.owners[from]];
  Sound.play('no');
  if (G.soldiers < 60) { G.soldiers += 60; toast('마을 사람들이 도와주러 왔어요! 병사 +60'); }
  await modal(`<h2 style="color:#ff8f84">적이 쳐들어와요!</h2><p>${josa(F.full, '이', '가')} ${CITIES[from].name}에서 <b style="color:#ffd866">${josa(CITIES[to].name, '으로', '로')}</b> 쳐들어왔어요.<br>성을 지켜요!</p>`, [{ label: '막아내자!', cls: 'red', value: true }]);
  openDeploy(to, 'defend', from);
}

/* ── 출전 준비 ── */
let D = null;
function openDeploy(cityId, mode, fromId) {
  const foe = mode === 'tutorial' ? ['zhangjiao', 'zhangbao', 'zhangliang'].map(id => ({ gen: GENERALS[id], troops: 70 })) : foeLineup(mode === 'defend' ? fromId : cityId);
  D = { cityId, mode, fromId, foe, picks: [] };
  autoPick();
  $('btn-depback').style.display = mode === 'attack' ? '' : 'none';
  renderDeploy(); show('deploy');
}
function autoPick() {
  const foeTypes = D.foe.map(f => typeOf(f.gen, 'E'));
  const sc = id => { const gen = GENERALS[id]; let s = combat(gen); const ty = typeOf(gen, 'P'); if (foeTypes.includes(TYPES[ty].beats)) s += 10; if (foeTypes.some(t => TYPES[t].beats === ty)) s -= 5; return s; };
  D.picks = G.roster.slice().sort((a, b) => sc(b) - sc(a)).slice(0, 5);
}
function allocate(picks) {
  const caps = picks.map(id => capOf(GENERALS[id])), total = caps.reduce((a, b) => a + b, 0);
  if (G.soldiers >= total) return caps;
  if (G.soldiers < picks.length) return caps.map((c, i) => i < G.soldiers ? 1 : 0);
  return caps.map(c => Math.max(1, Math.floor((G.soldiers - picks.length) * c / total) + 1));
}
function renderDeploy() {
  const c = CITIES[D.cityId];
  $('dep-title').textContent = D.mode === 'tutorial' ? '황건적을 물리치자!' : D.mode === 'defend' ? `${c.name} 지키기` : `${c.name} 공격 준비`;
  $('dep-foe-title').textContent = D.mode === 'tutorial' ? '황건적' : FACTIONS[D.foe[0].gen.f].full;
  const al = allocate(D.picks), foeTypes = D.foe.map(f => typeOf(f.gen, 'E'));
  const foeTotal = D.foe.reduce((a, f) => a + f.troops, 0);
  let h = '';
  for (let i = 0; i < 5; i++) {
    const id = D.picks[i];
    if (!id) { h += '<div class="slot empty">빈 자리</div>'; continue; }
    const gen = GENERALS[id];
    h += `<button type="button" class="slot paper" data-id="${id}"><img class="g" src="${genUrl(gen)}" alt=""><div class="nm">${gen.name}</div><div class="tp">${typeHtml(typeOf(gen, 'P'))}</div><div class="sol">병사 ${al[i]}명</div></button>`;
  }
  $('dep-mine').innerHTML = h;
  $('dep-foe').innerHTML = D.foe.map(f => `<div class="slot paper enemy"><img class="g" src="${genUrl(f.gen)}" alt=""><div class="nm">${f.gen.name}</div><div class="tp">${typeHtml(typeOf(f.gen, 'E'))}</div><div class="sol">병사 ${f.troops}명</div></div>`).join('');
  $('dep-legend').innerHTML = `<img src="${iconUrl('C')}" alt="">기병<span class="arrow">▶</span><img src="${iconUrl('A')}" alt="">궁병<span class="arrow">▶</span><img src="${iconUrl('S')}" alt="">보병<span class="arrow">▶</span><img src="${iconUrl('C')}" alt="">기병 을 이겨요<span class="gap"></span><img src="${iconUrl('M')}" alt="">책사는 필살기가 빨라요`;
  const list = G.roster.slice().sort((a, b) => combat(GENERALS[b]) - combat(GENERALS[a]));
  $('roster').innerHTML = list.map(id => {
    const gen = GENERALS[id], good = foeTypes.includes(TYPES[typeOf(gen, 'P')].beats);
    return `<button type="button" class="rcard paper ${D.picks.includes(id) ? 'used' : ''}" data-id="${id}">${good ? '<span class="badge">유리!</span>' : ''}<img class="g" src="${genUrl(gen)}" alt=""><div class="nm">${gen.name}</div><div class="tp">${typeHtml(typeOf(gen, 'P'))}</div>${starHtml(starsOf(gen))}</button>`;
  }).join('');
  const total = al.reduce((a, b) => a + b, 0);
  $('dep-msg').textContent = !D.picks.length ? '싸울 장수를 골라요. (다섯 명까지)'
    : total < foeTotal * 0.8 && D.mode === 'attack' ? `우리 ${total}명, 적 ${foeTotal}명. 병사가 적어요! 돌아가서 더 모을까요?`
    : `우리 병사 ${G.soldiers}명 중 ${total}명이 싸우러 가요.`;
  $('btn-go').classList.toggle('pulse', D.picks.length > 0);
}
$('roster').addEventListener('click', e => {
  const b = e.target.closest('.rcard'); if (!b) return;
  Sound.init(); const id = b.dataset.id, i = D.picks.indexOf(id);
  if (i >= 0) D.picks.splice(i, 1);
  else if (D.picks.length >= 5) { Sound.play('no'); toast('다섯 명까지만 데려갈 수 있어요. 위에서 한 명을 빼요!'); return; }
  else D.picks.push(id);
  Sound.play('tap'); renderDeploy();
});
$('dep-mine').addEventListener('click', e => {
  const b = e.target.closest('.slot[data-id]'); if (!b) return;
  Sound.init(); Sound.play('tap'); D.picks.splice(D.picks.indexOf(b.dataset.id), 1); renderDeploy();
});
$('btn-auto-pick').addEventListener('click', () => { Sound.init(); Sound.play('ok'); autoPick(); renderDeploy(); });
$('btn-depback').addEventListener('click', () => { Sound.init(); Sound.play('tap'); D = null; show('map'); refreshMap(); });
$('btn-go').addEventListener('click', () => {
  Sound.init();
  if (!D.picks.length) { Sound.play('no'); toast('장수를 한 명 이상 골라요!'); return; }
  const al = allocate(D.picks);
  if (al.reduce((a, b) => a + b, 0) < 1) { Sound.play('no'); toast('병사가 없어요!'); return; }
  const mine = D.picks.map((id, i) => ({ gen: GENERALS[id], troops: al[i] })).filter(m => m.troops > 0);
  const sent = mine.reduce((a, m) => a + m.troops, 0);
  G.soldiers = Math.max(0, G.soldiers - sent);
  const d = D, c = CITIES[d.cityId];
  Sound.play('ok');
  startBattle({
    title: d.mode === 'tutorial' ? '황건적 토벌' : d.mode === 'defend' ? `${c.name} 방어전` : `${c.name} 전투`,
    terrain: d.mode === 'tutorial' ? 'plain' : c.terrain, mine, foe: d.foe, sent,
    castleSide: d.mode === 'attack' ? 'R' : d.mode === 'defend' ? 'L' : 'N',
    foeColor: FACTIONS[d.foe[0].gen.f].color, tutorial: d.mode === 'tutorial',
    onEnd: (win, left, horses) => afterBattle(d, win, left, sent, horses),
  });
});

async function afterBattle(d, win, left, sent, horses) {
  const c = CITIES[d.cityId];
  show('map');
  if (d.mode === 'tutorial') {
    G.soldiers += sent; G.tutorial = true;
    if (win) {
      const js = ['zhangjiao', 'zhangbao', 'zhangliang'].filter(id => !G.roster.includes(id));
      G.gold += 100; save(); refreshMap(); Sound.play('win');
      await modal(`<h2>황건적을 물리쳤어요!</h2><p>금 +100<br>성을 차지하면 그 성을 지키던 장수들을 만나요.<br>우리 편이 되자고 <b style="color:#7dff9a">설득</b>하거나, <b style="color:#ffd866">집으로 돌려보낼</b> 수 있어요.<br>이번엔 처음이니까 설득이 꼭 성공해요!</p>`, [{ label: '해 볼래요!', cls: 'green', value: true }]);
      await recruitFlow(js.map(id => GENERALS[id]), true);
    } else { save(); refreshMap(); }
    await showHelp();
    return;
  }
  if (d.mode === 'attack') G.fought = true;
  if (win) {
    G.soldiers += left; G.wins++;
    if (d.mode === 'attack') {
      const prev = G.owners[d.cityId], PF = FACTIONS[prev];
      const js = garrison(d.cityId);
      G.owners[d.cityId] = G.nation;
      const reward = 40 + 20 * cityLevel(d.cityId); G.gold += reward;
      save(); refreshMap();
      Sound.play('win');
      const gone = !Object.keys(CITIES).some(id => G.owners[id] === prev);
      const msg = `${josa(c.name, '을', '를')} 차지했어요! 금 +${reward}` + (gone ? `<br>${josa(PF.full, '을', '를')} 모두 물리쳤어요!` : '');
      await modal(`<h2>이겼다!</h2><p>${msg}${js.length ? `<br>장수 ${js.length}명이 항복했어요. 어떻게 할까요?` : ''}</p>`, [{ label: js.length ? '장수 만나러 가기' : '좋아요!', cls: 'green', value: true }]);
      if (js.length) await recruitFlow(js, false);
      await horseReward(horses);
      if (myCities().length === Object.keys(CITIES).length && !G.won) { G.won = true; save(); startEnding(); }
    } else {
      G.gold += 100; save(); refreshMap(); Sound.play('win');
      await modal(`<h2>성을 지켰다!</h2><p>${josa(c.name, '을', '를')} 잘 지켜냈어요. 금 +100</p>`, [{ label: '좋아요!', cls: 'green', value: true }]);
      await horseReward(horses);
    }
  } else {
    const back = Math.round(sent * DIFF[G.diff].back); G.soldiers += back;
    Sound.play('lose');
    if (d.mode === 'defend' && myCities().length > 1) {
      G.owners[d.cityId] = G.owners[d.fromId]; save(); refreshMap();
      await modal(`<h2 style="color:#ff8f84">성을 빼앗겼어요</h2><p>${josa(c.name, '을', '를')} 잃었어요. 힘을 모아 다시 찾아와요!<br>병사 ${back}명이 돌아왔어요.</p>`, [{ label: '다시 힘내자!', value: true }]);
    } else {
      save(); refreshMap();
      await modal(`<h2 style="color:#ff8f84">아쉽게 졌어요</h2><p>괜찮아요! 병사 ${back}명이 돌아왔어요.<br>병사를 더 모으고, 유리한 장수를 골라 다시 도전해요.</p>`, [{ label: '다시 힘내자!', value: true }]);
    }
  }
}

/* ── 항복한 장수: 설득하기 / 집으로 돌려보내기 ── */
function persuadeChance(gen) {
  const base = [0, 90, 80, 68, 55, 40][starsOf(gen)];
  let cha = 0; G.roster.forEach(id => cha = Math.max(cha, GENERALS[id].st[4]));
  return Math.max(10, Math.min(95, base + Math.round((cha - 75) / 3) + DIFF[G.diff].persuade));
}
function flashBox(html, ms) {
  return new Promise(res => {
    const m = $('modal'); m.innerHTML = `<div class="box win">${html}</div>`; m.classList.add('on');
    setTimeout(() => { m.classList.remove('on'); m.innerHTML = ''; res(); }, ms);
  });
}
async function recruitFlow(gens, sure) {
  const lord = GENERALS[FACTIONS[G.nation].lord];
  for (let n = 0; n < gens.length; n++) {
    const gen = gens[n], ch = sure ? 100 : persuadeChance(gen), loss = Math.min(G.soldiers, DIFF[G.diff].failLoss);
    const col = ch >= 70 ? '#7dff9a' : ch >= 45 ? '#ffd866' : '#ff8f84';
    const left = gens.length > 1 ? `<span class="cnt">${n + 1} / ${gens.length}</span>` : '';
    const choice = await modal(`<h2>${josa(gen.name, '이', '가')} 항복했어요! ${left}</h2>
      <div class="pz"><img src="${genUrl(gen)}" alt="">
        <div class="pzi"><div class="tp">${typeHtml(typeOf(gen, 'P'))} ${starHtml(starsOf(gen))}</div>
          <p class="d">${gen.desc}</p>
          <div class="chance"><span>설득 성공 확률</span><b style="color:${col}">${ch}%</b></div>
          <div class="cbar"><i style="width:${ch}%;background:${col}"></i></div>
          <p class="risk">${sure ? '이번엔 꼭 성공해요!' : `실패하면 떠나가고, 병사 ${loss}명도 따라가요.`}</p></div></div>`,
      [{ label: '집으로 돌려보내기', cls: 'gray', value: 'home' }, { label: '우리 편 하자고 설득하기', cls: 'green', value: 'talk' }]);
    if (choice === 'home') {
      G.wander.push(gen.id); save(); refreshMap();
      Sound.play('tap'); toast(`${josa(gen.name, '은', '는')} 고향으로 돌아갔어요.`);
      continue;
    }
    Sound.play('turn');
    await flashBox(`<h2>설득하는 중<span class="dots"><span>.</span><span>.</span><span>.</span></span></h2>
      <div class="talk"><img src="${genUrl(lord)}" alt=""><span class="bub">우리 함께 하자!</span><img class="r" src="${genUrl(gen)}" alt=""></div>`, 1300);
    if (Math.random() * 100 < ch) {
      G.roster.push(gen.id); save(); refreshMap();
      await showJoin([gen], '설득 성공!', `${josa(gen.name, '이', '가')} 우리 편이 되었어요!`);
    } else {
      G.wander.push(gen.id); G.soldiers = Math.max(0, G.soldiers - loss); save(); refreshMap();
      Sound.play('lose');
      await modal(`<h2 style="color:#ff8f84">설득 실패…</h2><div class="talk"><img class="r gone" src="${genUrl(gen)}" alt=""></div>
        <p>${josa(gen.name, '은', '는')} 고개를 젓고 떠나갔어요.${loss ? `<br>병사 ${loss}명도 따라갔어요.` : ''}<br><small>나중에 인재 찾기에서 다시 만날지도 몰라요.</small></p>`,
        [{ label: '아쉽다!', value: true }]);
    }
  }
}

/* ── 장수 도감 ── */
let dexSel = null, dexBack = 'map';
function openDex(back) { dexBack = back; if (!dexSel || !GENERALS[dexSel]) dexSel = G.roster[0]; renderDex(); show('dex'); }
function whereIs(id) {
  if (G.roster.includes(id)) return '';
  const gen = GENERALS[id];
  if (G.pool.includes(id)) return '인재 찾기로 만날 수 있어요.';
  if (G.wander.includes(id)) return '떠돌고 있어요. 인재 찾기로 다시 만날 수 있어요.';
  for (const cid in CITIES) if (CITIES[cid].gar.includes(id) && G.owners[cid] === gen.f) return `${CITIES[cid].name} 성에 있어요. 이기면 우리 편!`;
  return '아직 만나지 못했어요.';
}
function renderDex() {
  let h = '';
  DEX_ORDER.forEach(fid => {
    const F = FACTIONS[fid], ids = Object.keys(GENERALS).filter(id => GENERALS[id].f === fid);
    h += `<h4 style="background:${F.color}">${F.full}</h4><div class="grid">` + ids.map(id => {
      const gen = GENERALS[id], have = G.roster.includes(id);
      return `<button type="button" class="dcard paper ${have ? '' : 'no'} ${dexSel === id ? 'sel' : ''}" data-id="${id}"><img src="${genUrl(gen)}" alt=""><div class="nm">${gen.name}</div></button>`;
    }).join('') + '</div>';
  });
  $('dexlist').innerHTML = h;
  $('dexcount').textContent = `모은 장수 ${G.roster.length} / ${Object.keys(GENERALS).length}`;
  renderDexDetail();
}
function renderDexDetail() {
  const gen = GENERALS[dexSel], F = FACTIONS[gen.f], have = G.roster.includes(dexSel);
  const names = ['통솔', '무력', '지력', '정치', '매력'], cols = ['#4a7df0', '#e0473c', '#8a5ad8', '#3fae5a', '#e88a2b'];
  const what = ['병사를 많이 이끌어요', '공격이 세요', '필살기·꾀가 세요', '금이 많이 들어와요', '병사가 잘 모여요'];
  const kinds = { strike: '적 하나를 아주 세게 공격!', all: '적 모두를 한꺼번에 공격!', stun: '공격하고 꽁꽁 묶어 한 번 쉬게 해요', heal: '우리 병사들이 다시 힘을 내요', buff: '우리 편 공격이 세져요' };
  $('dexdetail').innerHTML = `<div class="top"><img class="g" src="${genUrl(gen)}" alt=""><div><div class="nm">${gen.name}</div><div class="fa" style="background:${F.color}">${F.full}</div><div class="tp">${typeHtml(typeOf(gen, 'P'))}</div><div class="st">${starHtml(starsOf(gen))}</div></div></div>
    <p class="desc">${gen.desc}${have ? '' : `<br><span style="color:#b0392e">${whereIs(dexSel)}</span>`}</p>
    ${gen.st.map((v, i) => `<div class="stat"><span class="k">${names[i]}</span><span class="bar"><i style="width:${v}%;background:${cols[i]}"></i></span><span class="v">${v}</span><span class="w">${what[i]}</span></div>`).join('')}
    <div class="skill"><b>${gen.skill[0]}</b><br>${kinds[gen.skill[1]]}</div>`;
}
$('dexlist').addEventListener('click', e => {
  const b = e.target.closest('.dcard'); if (!b) return;
  Sound.init(); Sound.play('tap'); dexSel = b.dataset.id;
  $('dexlist').querySelectorAll('.dcard.sel').forEach(x => x.classList.remove('sel')); b.classList.add('sel');
  renderDexDetail();
});
$('btn-dexclose').addEventListener('click', () => { Sound.init(); Sound.play('tap'); show(dexBack); if (dexBack === 'map') refreshMap(); });

/* ── 제목 · 나라 고르기 ── */
function goTitle() {
  show('title');
  $('btn-continue').style.display = loadSave() ? '' : 'none';
}
function renderPick() {
  $('pickcards').innerHTML = ['shu', 'wei', 'wu'].map(fid => {
    const F = FACTIONS[fid], hs = F.start.slice(0, 3).map(id => GENERALS[id]);
    return `<button type="button" class="ncard paper ${pickNation === fid ? 'sel' : ''}" data-id="${fid}">
      <div class="flag" style="background:${F.color}">${F.full}</div>
      <div class="heroes"><img src="${genUrl(hs[1])}" alt=""><img class="lord" src="${genUrl(hs[0])}" alt=""><img src="${genUrl(hs[2])}" alt=""></div>
      <div class="names">${F.start.map(id => GENERALS[id].name).join(' · ')}</div>
      <div class="trait">${F.trait}</div><div class="traitd">${F.traitDesc}</div></button>`;
  }).join('');
  ['easy', 'normal', 'hard'].forEach(d => $('diff-' + d).classList.toggle('sel', pickDiff === d));
  $('diff-note').textContent = { easy: '처음 하는 친구에게 딱!', normal: '적이 세고 가끔 쳐들어와요', hard: '싸움 하나하나가 정말 힘들어요!' }[pickDiff];
}
$('pickcards').addEventListener('click', e => { const b = e.target.closest('.ncard'); if (!b) return; Sound.init(); Sound.play('tap'); pickNation = b.dataset.id; renderPick(); });
$('diff-easy').addEventListener('click', () => { Sound.init(); Sound.play('tap'); pickDiff = 'easy'; renderPick(); });
$('diff-normal').addEventListener('click', () => { Sound.init(); Sound.play('tap'); pickDiff = 'normal'; renderPick(); });
$('diff-hard').addEventListener('click', () => { Sound.init(); Sound.play('no'); pickDiff = 'hard'; renderPick(); });
$('btn-pickback').addEventListener('click', () => { Sound.init(); Sound.play('tap'); goTitle(); });
$('btn-new').addEventListener('click', async () => {
  Sound.init(); Sound.play('tap');
  if (loadSave()) {
    const ok = await modal('<h2>새로 시작할까요?</h2><p>하던 게임은 지워져요.</p>', [{ label: '아니요', cls: 'gray', value: false }, { label: '새로 시작', cls: 'red', value: true }]);
    if (!ok) return;
  }
  renderPick(); show('pick');
});
$('btn-continue').addEventListener('click', () => {
  Sound.init(); const s = loadSave(); if (!s) return;
  G = s; if (typeof G.sound === 'boolean') Sound.on = G.sound; Sound.play('ok'); enterMap();
});
$('btn-start').addEventListener('click', async () => {
  Sound.init(); Sound.play('ok');
  newGame(pickNation, pickDiff); save();
  const F = FACTIONS[G.nation], lord = GENERALS[F.lord];
  show('map'); refreshMap();
  await modal(`<h2>${F.full}의 시작</h2><div class="big"><img src="${genUrl(lord)}" alt=""></div><p>${josa(lord.name, '과', '와')} 함께 온 나라를 하나로 모아 봐요!<br>앗, 노란 두건을 쓴 <b style="color:#ffd866">황건적</b>이 마을을 괴롭히고 있어요.<br>먼저 황건적을 물리쳐요!</p>`, [{ label: '출동!', cls: 'red', value: true }]);
  openDeploy(F.start[0] === 'liubei' ? 'chengdu' : F.start[0] === 'caocao' ? 'xuchang' : 'jianye', 'tutorial');
});
$('btn-full').addEventListener('click', () => {
  Sound.init(); Sound.play('tap');
  const el = document.documentElement, no = () => toast('여기서는 큰 화면으로 바꿀 수 없어요.');
  try {
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!req) { no(); return; }
    const r = req.call(el);
    if (r && r.catch) r.catch(no);
  } catch (e) { no(); }
});
function enterMap() {
  show('map'); selCity = null; $('citypanel').classList.remove('on'); refreshMap();
  if (!G.tutorial) { const F = FACTIONS[G.nation]; openDeploy(F.lord === 'liubei' ? 'chengdu' : F.lord === 'caocao' ? 'xuchang' : 'jianye', 'tutorial'); }
}

/* ── 시작 ── */
async function boot(data) {
  fit();
  try { await loadArt(); } catch (e) { console.error(e); }
  mapBg = paintMap(); cloudCv = drawCloud();
  titleBg = paintBattle('plain', FACTIONS.shu.color, FACTIONS.wei.color, 'N');
  $('ic-coin').src = iconUrl('coin'); $('ic-helmet').src = iconUrl('helmet');
  if (data && validSave(data.G)) { G = data.G; if (typeof G.sound === 'boolean') Sound.on = G.sound; enterMap(); }
  else goTitle();
  requestAnimationFrame(frame);
}
