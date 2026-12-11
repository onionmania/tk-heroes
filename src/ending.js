/* ===== 천하통일 엔딩: 꽃잎 · 불꽃놀이 · 장수 행진 ===== */
let EN = null;

function paintEndingSky() {
  const c = mk(320, 180), g2 = c.getContext('2d');
  const P = (x, y, w, h, col) => { g2.fillStyle = col; g2.fillRect(x, y, w, h); };
  const bands = ['#2b1f5c', '#46307a', '#6a3d8e', '#9a4a90', '#cc5f86', '#ec8478', '#f6aa72', '#fbcf84', '#fde6a8'];
  bands.forEach((col, i) => {
    P(0, i * 13, 320, 13, col);
    if (i) for (let x = (i % 2); x < 320; x += 2) P(x, i * 13, 1, 1, bands[i - 1]);
  });
  /* 해 */
  const sx = 160, sy = 92;
  for (let y = -30; y <= 30; y++) for (let x = -30; x <= 30; x++) {
    const d = x * x + y * y;
    if (d < 900) P(sx + x, sy + y, 1, 1, d < 500 ? '#fff6d0' : d < 720 ? '#ffe89a' : '#ffd270');
  }
  /* 먼 산 */
  const R = seeded(7);
  let h = 116;
  for (let x = 0; x < 320; x += 3) { h += (R() - .5) * 8; h = Math.max(100, Math.min(124, h)); P(x, h | 0, 3, 180, '#7a3f78'); }
  h = 126;
  for (let x = 0; x < 320; x += 2) { h += (R() - .5) * 5; h = Math.max(118, Math.min(132, h)); P(x, h | 0, 2, 180, '#5a2f62'); }
  /* 궁궐 */
  const pal = '#3a2148', win = '#ffd866';
  P(112, 112, 96, 28, pal);
  P(104, 106, 112, 6, pal); P(100, 104, 4, 2, pal); P(216, 104, 4, 2, pal);
  P(128, 92, 64, 14, pal); P(120, 88, 80, 5, pal); P(116, 86, 4, 2, pal); P(200, 86, 4, 2, pal);
  P(144, 74, 32, 14, pal); P(138, 70, 44, 5, pal); P(134, 68, 4, 2, pal); P(182, 68, 4, 2, pal);
  P(158, 60, 4, 10, pal); P(162, 60, 10, 6, '#e0473c');
  for (let x = 118; x < 204; x += 10) P(x, 118, 4, 6, win);
  for (let x = 134; x < 188; x += 10) P(x, 96, 4, 5, win);
  P(156, 78, 8, 6, win);
  P(152, 126, 16, 14, '#ffb03a');
  /* 언덕 */
  for (let y = 136; y < 180; y++) P(0, y, 320, 1, y < 140 ? '#8cc65a' : y % 7 === 0 ? '#6aa848' : '#7dbb52');
  for (let i = 0; i < 160; i++) { const x = R() * 320 | 0, y = 140 + R() * 40 | 0; P(x, y, 2, 1, R() > .5 ? '#5f9f43' : '#9ad466'); }
  return c;
}

function startEnding() {
  const F = FACTIONS[G.nation], lord = GENERALS[F.lord];
  const others = G.roster.filter(id => id !== F.lord).map(id => GENERALS[id]).sort((a, b) => combat(b) - combat(a));
  const rows = [{ y: 696, s: .84, n: 12, gap: true }, { y: 618, s: .68, n: 18 }, { y: 552, s: .54, n: 24 }];
  const people = []; let i = 0;
  rows.forEach(r => {
    const xs = [];
    if (r.gap) { const h = r.n / 2; for (let k = 0; k < h; k++) { xs.push(60 + k * 380 / (h - 1)); xs.push(840 + k * 380 / (h - 1)); } }
    else for (let k = 0; k < r.n; k++) xs.push(40 + k * 1200 / (r.n - 1));
    xs.sort((a, b) => Math.abs(a - 640) - Math.abs(b - 640));
    xs.forEach(x => { if (i < others.length) people.push({ gen: others[i++], x, y: r.y, s: r.s, ph: Math.random() * 6.3 }); });
  });
  people.sort((a, b) => a.y - b.y);
  const petals = [];
  for (let k = 0; k < 170; k++) petals.push({
    x: rand(0, 1330), y0: rand(-760, -10), vy: rand(70, 150), amp: rand(18, 60), fr: rand(.6, 1.7), ph: rand(0, 6.3),
    c: pick(['#ffb7c9', '#ff9cbc', '#ffd6e2', '#ffffff', '#ff86ad', '#ffb7c9', '#ffe066']), s: pick([1, 1, 1.4, 1.8]),
  });
  EN = { t0: T, F, lord, people, petals, bursts: [], nextBurst: T + 900, sky: paintEndingSky() };
  selCity = null; $('citypanel').classList.remove('on');
  show('ending');
  Sound.play('fanfare');
}

function endingTap(x, y) {
  if (!EN) return;
  EN.bursts.push({ x, y, t0: T, c: pick(['#ffd34a', '#ff6a8a', '#7dd8ff', '#9dff8a', '#ffffff', '#c79bff']), n: 30 });
  Sound.play('pop');
}

function drawPetal(p, x, y, t) {
  const o = Math.floor(t * p.fr * 2 + p.ph) & 3, s = p.s * 2;
  const dk = p.c === '#ffffff' ? '#ffd6e2' : p.c === '#ffe066' ? '#d8a020' : '#e8608a';
  g.fillStyle = p.c;
  if (o === 0) { g.fillRect(x, y, 4 * s, 2 * s); g.fillRect(x + s, y - s, 2 * s, s); g.fillStyle = dk; g.fillRect(x + 3 * s, y + s, s, s); }
  else if (o === 1) { g.fillRect(x, y, 2 * s, 4 * s); g.fillRect(x - s, y + s, s, 2 * s); g.fillStyle = dk; g.fillRect(x + s, y + 3 * s, s, s); }
  else if (o === 2) { g.fillRect(x, y, 3 * s, 3 * s); g.fillStyle = dk; g.fillRect(x + 2 * s, y + 2 * s, s, s); }
  else { g.fillRect(x, y, 4 * s, s); }
}

function renderEnding() {
  if (!EN) return;
  const t = (T - EN.t0) / 1000;
  g.drawImage(EN.sky, 0, 0, 1280, 720);
  /* 해에서 퍼지는 빛 */
  g.save(); g.translate(640, 368); g.rotate(t * 0.12);
  g.fillStyle = 'rgba(255,240,190,.13)';
  for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(900, -70); g.lineTo(900, 70); g.closePath(); g.fill(); }
  g.restore();
  /* 불꽃놀이 */
  if (T > EN.nextBurst) {
    EN.bursts.push({ x: rand(140, 1140), y: rand(70, 300), t0: T, c: pick(['#ffd34a', '#ff6a8a', '#7dd8ff', '#9dff8a', '#ffffff', '#c79bff']), n: 26 });
    EN.nextBurst = T + rand(450, 950); Sound.play('pop');
  }
  EN.bursts = EN.bursts.filter(b => T - b.t0 < 1500);
  EN.bursts.forEach(b => {
    const a = (T - b.t0) / 1000;
    if (a < .12) { g.fillStyle = '#ffffff'; g.fillRect(b.x - 14, b.y - 14, 28, 28); }
    g.globalAlpha = Math.max(0, 1 - a / 1.5);
    for (let i = 0; i < b.n; i++) {
      const ang = i / b.n * Math.PI * 2, r = 230 * (1 - Math.pow(1 - Math.min(1, a / .9), 3));
      const px = b.x + Math.cos(ang) * r, py = b.y + Math.sin(ang) * r + 90 * a * a;
      g.fillStyle = b.c; g.fillRect(Math.round(px - 4), Math.round(py - 4), 8, 8);
      g.fillStyle = '#ffffff'; g.fillRect(Math.round(px - 2), Math.round(py - 2), 4, 4);
      const tr = r * .78, qx = b.x + Math.cos(ang) * tr, qy = b.y + Math.sin(ang) * tr + 70 * a * a;
      g.fillStyle = b.c; g.fillRect(Math.round(qx - 2), Math.round(qy - 2), 4, 4);
    }
    g.globalAlpha = 1;
  });
  /* 깃발 */
  [[70, 300], [1210, 300]].forEach(([fx, fy], i) => {
    g.fillStyle = INK; g.fillRect(fx - 4, fy, 8, 260); g.fillStyle = '#8a5a2b'; g.fillRect(fx - 2, fy, 4, 260);
    for (let k = 0; k < 10; k++) {
      const wv = Math.round(Math.sin(t * 5 + k * .7 + i) * 6), dir = i ? -1 : 1;
      g.fillStyle = INK; g.fillRect(fx + dir * (k * 14) - (dir < 0 ? 14 : 0), fy + 6 + wv - 3, 14, 96);
      g.fillStyle = EN.F.color; g.fillRect(fx + dir * (k * 14) - (dir < 0 ? 14 : 0), fy + 6 + wv, 14, 90);
    }
    txt(EN.F.name, fx + (i ? -70 : 70), fy + 54 + Math.round(Math.sin(t * 5 + 4 + i) * 6), 54, '#fff', 'center', INK, 8);
  });
  /* 장수 행진: 모두 무기를 들고 만세! */
  EN.people.forEach(pp => {
    const j = Math.max(0, Math.sin(T / 240 + pp.ph));
    drawGen(genSprite(pp.gen), pp.x, pp.y - j * 12 * pp.s, pp.s, pp.x > 640, 1, 0, false, false, { cheer: true });
  });
  /* 임금님 */
  const lj = Math.max(0, Math.sin(T / 300));
  drawGen(genSprite(EN.lord), 640, 716 - lj * 16, 2.0, false, 1, -0.8 - lj * 0.8);
  /* 꽃잎 */
  EN.petals.forEach(p => {
    let y = p.y0 + p.vy * t; if (y > 740) y = ((y + 40) % 800) - 40;
    let x = p.x + Math.sin(t * p.fr + p.ph) * p.amp - t * 22; x = ((x % 1330) + 1330) % 1330 - 25;
    drawPetal(p, Math.round(x), Math.round(y), t);
  });
  /* 글씨 */
  const k = Math.min(1, t / .8), sc = k < 1 ? 0.3 + 0.7 * easeOut(k) + Math.sin(k * Math.PI) * .25 : 1 + Math.sin(t * 3) * .03;
  g.save(); g.translate(640, 128); g.scale(sc, sc);
  txt('천하통일!', 6, 8, 132, INK, 'center', INK, 18);
  txt('천하통일!', 0, 0, 132, '#ffd34a', 'center', INK, 18);
  g.restore();
  if (t > .9) {
    g.globalAlpha = Math.min(1, (t - .9) / .5);
    txt(`${EN.F.full} ${josa(EN.lord.name, '이', '가')} 온 나라를 하나로!`, 640, 232, 40, '#ffffff', 'center', INK, 9);
    txt(`장수 ${G.roster.length}명과 함께 · ${dateStr()} · ${DIFF[G.diff].name}`, 640, 282, 30, '#ffe9a8', 'center', INK, 7);
    g.globalAlpha = 1;
  }
}

$('btn-end-map').addEventListener('click', () => { Sound.init(); Sound.play('tap'); EN = null; show('map'); refreshMap(); });
$('btn-end-title').addEventListener('click', () => { Sound.init(); Sound.play('tap'); EN = null; goTitle(); });
