/* ===== 도트 그래픽: 모든 그림을 코드로 그립니다 ===== */
const INK = '#1a1423';

function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (f <= 1) { r = r * f | 0; g = g * f | 0; b = b * f | 0; }
  else { const t = f - 1; r = r + (255 - r) * t | 0; g = g + (255 - g) * t | 0; b = b + (255 - b) * t | 0; }
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

/* 스프라이트 바깥에 1픽셀 검은 테두리를 둘러 옛 게임 느낌을 냅니다 */
function outline(c, col) {
  const w = c.width, h = c.height, ctx = c.getContext('2d');
  const src = ctx.getImageData(0, 0, w, h), a = src.data;
  const n = parseInt((col || INK).slice(1), 16);
  const out = ctx.createImageData(w, h), o = out.data;
  o.set(a);
  const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (op(x, y)) continue;
    if (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1)) {
      const i = (y * w + x) * 4;
      o[i] = n >> 16; o[i + 1] = (n >> 8) & 255; o[i + 2] = n & 255; o[i + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
  return c;
}

function whiteCopy(c) {
  const w = mk(c.width, c.height), g = w.getContext('2d');
  g.drawImage(c, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#fff'; g.fillRect(0, 0, w.width, w.height);
  return w;
}

const GW = 60, GH = 75;   // 장수 그림 틀: 120x150 점 (5등신)

function mix(a, b, t) {
  const A = parseInt(a.slice(1), 16), C = parseInt(b.slice(1), 16);
  const ch = s => [(s >> 16) & 255, (s >> 8) & 255, s & 255];
  const x = ch(A), y = ch(C);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const isDark = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) & 255) + ((n >> 8) & 255) + (n & 255) < 210; };

function drawGeneral(L, mounted) {
  const W = 120, H = 150;
  const body = mk(W, H), weap = mk(W, H);
  let ctx = body.getContext('2d');
  const F = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const skin = L.skin || '#f4c9a0', skinS = shade(skin, .84), skinD = shade(skin, .68);
  const hair = L.hair || '#231a1a', hairL = mix(hair, '#ffffff', .22);
  const main = L.main, mainS = shade(main, .72), mainL = shade(main, 1.28), mainD = mix(main, INK, .4);
  const sub = L.sub || '#e9c46a', subS = shade(sub, .75), subL = mix(sub, '#ffffff', .4);
  const steel = '#e6ecf2', steelS = '#9aa6b5', wood = '#8a5a2b', gold = '#f2c14e', dark = '#3a2a22', red = '#d33d33';
  const pants = shade(main, .5), pantsS = shade(main, .38);
  const robe = L.body === 'robe', big = L.body === 'big';
  const bw = big ? 14 : 11;                       // 몸통 반폭
  const hx = mounted ? 46 : 54;
  const seatY = 98;
  const ht = mounted ? seatY - 47 : 42;
  const s0 = ht + 23, belt = s0 + 24;

  /* 망토 */
  if (L.cape) {
    const ch = mounted ? 30 : 58, cs = shade(L.cape, .75);
    F(hx - bw - 4, s0 + 1, 7, ch, L.cape); F(hx - bw - 6, s0 + 8, 3, ch - 6, L.cape); F(hx - bw - 8, s0 + 18, 3, ch - 14, cs);
    F(hx - bw - 2, s0 + 4, 1, ch - 6, mix(L.cape, '#ffffff', .3)); F(hx - bw - 5, s0 + 14, 1, ch - 12, cs);
  }
  /* 등 뒤 */
  if (L.weapon === 'twin') { F(hx - 17, s0 - 8, 3, 30, steel); F(hx - 17, s0 - 8, 1, 28, '#ffffff'); F(hx - 20, s0 + 21, 9, 2, gold); F(hx - 17, s0 + 23, 3, 6, wood); }
  if (L.weapon === 'twinhalberd') { F(hx - 15, s0 - 22, 2, 52, wood); F(hx - 18, s0 - 30, 4, 10, steel); F(hx - 14, s0 - 32, 2, 10, steel); F(hx - 18, s0 - 30, 1, 9, '#ffffff'); }
  if (L.weapon === 'bow') { F(hx - 15, s0 - 4, 6, 18, '#7a4a22'); F(hx - 15, s0 - 7, 2, 4, '#e8d2a0'); F(hx - 12, s0 - 8, 2, 5, '#e8d2a0'); F(hx - 13, s0 - 9, 1, 2, red); }
  /* 뒤쪽 팔 */
  if (robe) { F(hx - bw - 6, s0 + 3, 7, 22, mainS); F(hx - bw - 6, s0 + 24, 7, 2, subS); F(hx - bw - 4, s0 + 26, 4, 4, skinS); }
  else { F(hx - bw - 4, s0 + 4, 5, 11, mainS); F(hx - bw - 4, s0 + 15, 5, 10, mainD); F(hx - bw - 4, s0 + 25, 5, 4, skinS); }

  /* 말 */
  if (mounted) {
    const c = L.horse || '#8a5a34', cs = shade(c, .76), hl = mix(c, '#ffffff', .25), mane = shade(c, .45), manL = mix(mane, '#ffffff', .25);
    const x = hx, hoof = '#3a3440';
    F(x - 31, seatY + 1, 5, 5, mane); F(x - 34, seatY + 5, 5, 22, mane); F(x - 33, seatY + 8, 1, 17, manL); F(x - 35, seatY + 22, 3, 8, mane);
    /* 먼 쪽 다리 */
    F(x - 18, seatY + 17, 5, 15, cs); F(x - 17, seatY + 32, 4, 13, cs); F(x - 18, seatY + 45, 5, 2, hoof);
    F(x + 16, seatY + 17, 5, 15, cs); F(x + 17, seatY + 32, 4, 13, cs); F(x + 16, seatY + 45, 5, 2, hoof);
    /* 몸 */
    F(x - 27, seatY + 2, 50, 18, c); F(x - 29, seatY + 5, 2, 12, c); F(x + 23, seatY + 3, 3, 14, c);
    F(x - 25, seatY + 16, 46, 4, cs); F(x - 23, seatY + 2, 42, 1, hl); F(x - 26, seatY + 5, 2, 8, hl);
    /* 목·머리 */
    F(x + 17, seatY - 10, 10, 16, c); F(x + 20, seatY - 16, 9, 8, c);
    F(x + 24, seatY - 23, 14, 9, c); F(x + 33, seatY - 17, 7, 8, c); F(x + 36, seatY - 12, 4, 3, cs);
    F(x + 25, seatY - 27, 3, 4, c); F(x + 26, seatY - 26, 1, 2, cs);
    F(x + 30, seatY - 20, 2, 2, INK); F(x + 30, seatY - 20, 1, 1, '#ffffff'); F(x + 38, seatY - 12, 1, 1, shade(c, .4));
    F(x + 22, seatY - 8, 2, 12, hl); F(x + 26, seatY - 22, 8, 1, hl);
    F(x + 15, seatY - 22, 5, 24, mane); F(x + 16, seatY - 20, 1, 20, manL); F(x + 18, seatY - 24, 3, 3, mane);
    /* 가까운 쪽 다리: 허벅지 + 정강이 (길쭉하게) */
    F(x - 25, seatY + 14, 7, 18, c); F(x - 24, seatY + 32, 5, 13, c); F(x - 24, seatY + 18, 1, 24, hl); F(x - 25, seatY + 45, 6, 2, hoof);
    F(x + 11, seatY + 14, 7, 18, c); F(x + 12, seatY + 32, 5, 13, c); F(x + 12, seatY + 18, 1, 24, hl); F(x + 11, seatY + 45, 6, 2, hoof);
    F(x - 24, seatY + 32, 5, 1, cs); F(x + 12, seatY + 32, 5, 1, cs);
    /* 안장 */
    F(x - 13, seatY - 1, 24, 13, shade(main, .6)); F(x - 13, seatY + 10, 24, 2, sub);
    for (let i = x - 11; i < x + 10; i += 4) F(i, seatY + 7, 2, 1, mix(sub, '#ffffff', .2));
    F(x - 10, seatY - 3, 18, 4, '#5a3a22'); F(x - 9, seatY - 3, 16, 1, '#8a5a32');
    F(x + 29, seatY - 23, 1, 11, sub); F(x + 24, seatY - 16, 12, 1, sub); F(x + 12, seatY - 8, 18, 1, INK);
  }

  /* 다리 */
  if (mounted) {
    F(hx - 6, belt + 2, 16, 7, pants); F(hx - 6, belt + 2, 16, 1, mix(pants, '#ffffff', .2));
    F(hx + 5, belt + 7, 6, 15, pants); F(hx + 4, belt + 19, 10, 6, dark); F(hx + 4, belt + 19, 10, 1, '#6a5242');
  } else if (!robe) {
    const lw = big ? 8 : 6;
    F(hx - 8, s0 + 42, lw, 28, pantsS); F(hx + 1, s0 + 42, lw, 28, pants); F(hx + 2, s0 + 44, 1, 22, mix(pants, '#ffffff', .2));
    F(hx - 9, s0 + 68, lw + 2, 9, dark); F(hx + 1, s0 + 68, lw + 4, 9, dark);
    F(hx - 9, s0 + 68, lw + 2, 1, '#6a5242'); F(hx + 1, s0 + 68, lw + 4, 1, '#6a5242'); F(hx + lw + 1, s0 + 75, 4, 2, dark);
  }

  /* 몸통 */
  if (robe) {
    const bottom = mounted ? belt + 10 : ht + 100;
    for (let y = s0; y < bottom; y++) {
      const t = y - s0, l = hx - 11 - Math.floor(Math.max(0, t - 20) / 6), r = hx + 11 + Math.floor(Math.max(0, t - 20) / 7);
      F(l, y, r - l, 1, main); F(l, y, 3, 1, mainS);
    }
    F(hx - 3, s0, 6, 2, sub); F(hx - 2, s0 + 2, 4, 3, sub); F(hx - 1, s0 + 5, 2, 2, sub);
    F(hx - 8, s0 + 2, 6, 1, mainL); F(hx + 4, s0 + 2, 5, 1, mainL);
    F(hx - 11, belt, 22, 3, sub); F(hx - 11, belt, 22, 1, subL); F(hx + 1, belt + 3, 3, 8, sub); F(hx + 2, belt + 11, 2, 3, subS);
    if (!mounted) {
      [-6, 5].forEach(d => F(hx + d, belt + 6, 1, bottom - belt - 10, mainS));
      F(hx - 16, bottom - 3, 30, 3, subS); F(hx - 7, bottom, 6, 3, dark); F(hx + 3, bottom, 8, 3, dark);
    }
  } else {
    for (let y = 0; y < 24; y++) {
      const n = y > 14 ? Math.floor((y - 14) / 4) : 0, l = hx - bw + n, r = hx + bw - n + (big && y > 10 ? 2 : 0);
      F(l, s0 + y, r - l, 1, main); F(l, s0 + y, 2, 1, mainS);
    }
    F(hx - 7, s0 + 2, 12, 2, mainL); F(hx - bw + 3, s0 + 4, 3, 6, mainL);
    for (let y = s0 + 7; y < s0 + 22; y += 3) for (let x = hx - bw + 3 + ((y - s0) % 2 ? 2 : 0); x < hx + bw - 2; x += 4) F(x, y, 2, 1, mainD);
    F(hx - 3, s0, 6, 2, sub);
    F(hx - bw + 1, belt, bw * 2 - 2, 3, sub); F(hx - bw + 1, belt, bw * 2 - 2, 1, subL); F(hx - 1, belt, 3, 3, gold); F(hx, belt + 1, 1, 1, '#9a6b12');
    if (L.bells) { F(hx - 8, belt + 3, 3, 3, gold); F(hx + 5, belt + 3, 3, 3, gold); F(hx - 8, belt + 3, 1, 1, '#ffffff'); F(hx + 5, belt + 3, 1, 1, '#ffffff'); }
    const tl = mounted ? 7 : 15;
    for (let x = hx - bw; x < hx + bw; x += 4) { F(x, belt + 3, 4, tl, (x / 4 | 0) % 2 ? main : mainS); F(x, belt + 3, 1, tl, mainL); }
    F(hx - bw, belt + 3 + tl, bw * 2, 2, sub);
    F(hx - bw - 4, s0 - 1, 8, 8, sub); F(hx - bw - 4, s0 - 1, 8, 1, subL); F(hx - bw - 4, s0 + 6, 8, 2, subS); F(hx - bw - 2, s0 + 2, 1, 1, '#ffffff');
    F(hx + bw - 3, s0 - 1, 8, 8, sub); F(hx + bw - 3, s0 - 1, 8, 1, subL); F(hx + bw - 3, s0 + 6, 8, 2, subS); F(hx + bw - 1, s0 + 2, 1, 1, '#ffffff');
  }
  /* 목 */
  F(hx - 2, ht + 20, 5, 4, skinS);

  /* 뒷머리 (긴 머리) */
  if (L.hat === 'lady') { F(hx - 12, ht + 3, 6, 34, hair); F(hx - 11, ht + 6, 1, 28, hairL); }
  if (L.hat === 'hood') { const hc = L.hatC; F(hx - 12, ht + 2, 6, 24, hc); F(hx - 11, ht + 4, 1, 20, shade(hc, 1.3)); }
  /* 머리 */
  F(hx - 9, ht + 1, 16, 8, hair); F(hx - 10, ht + 4, 4, 14, hair); F(hx - 8, ht, 13, 1, hair);
  F(hx - 6, ht + 4, 14, 15, skin); F(hx - 5, ht + 19, 11, 1, skin); F(hx - 4, ht + 20, 9, 1, skinS);
  F(hx + 8, ht + 9, 1, 8, skin); F(hx + 8, ht + 11, 2, 2, skin); F(hx + 8, ht + 13, 1, 1, skinS);
  F(hx - 6, ht + 4, 2, 15, skinS);
  if (L.bigEar) { F(hx - 7, ht + 7, 5, 9, skinS); F(hx - 6, ht + 9, 1, 5, skinD); }
  else { F(hx - 5, ht + 9, 3, 5, skinS); F(hx - 4, ht + 10, 1, 3, skinD); }
  F(hx - 6, ht + 3, 12, 3, hair); F(hx + 2, ht + 5, 5, 2, hair); F(hx - 4, ht + 1, 7, 1, hairL); F(hx - 9, ht + 6, 1, 9, hairL);
  const browC = (L.hair && L.hair !== '#231a1a') ? shade(L.hair, .8) : '#231a1a';
  F(hx - 2, ht + 8, 3, 1, browC); F(hx + 3, ht + 8, 5, 1, browC);
  if (L.brow === 'angry') { F(hx + 3, ht + 7, 1, 1, browC); F(hx, ht + 9, 1, 1, browC); }
  F(hx - 1, ht + 10, 2, 3, INK); F(hx + 4, ht + 10, 2, 3, INK); F(hx - 1, ht + 10, 1, 1, '#ffffff'); F(hx + 4, ht + 10, 1, 1, '#ffffff');
  F(hx + 4, ht + 12, 2, 1, L.eye || '#4a3a66');
  if (L.hat === 'lady') { F(hx + 6, ht + 9, 1, 1, INK); F(hx + 3, ht + 9, 1, 1, INK); }
  F(hx + 3, ht + 16, 3, 1, '#8a3b3b');
  if (!L.paint && !L.scar) F(hx + 6, ht + 14, 2, 1, mix(skin, '#ff5a7a', L.blush ? .55 : .3));
  if (L.scar) { F(hx + 1, ht + 6, 1, 8, '#c0392b'); F(hx - 3, ht + 14, 4, 1, '#c0392b'); }
  if (L.paint) { F(hx + 5, ht + 14, 3, 1, '#e0473c'); F(hx - 2, ht + 14, 2, 1, '#e0473c'); F(hx + 1, ht + 6, 2, 1, '#ffffff'); }

  /* 수염 */
  const bc = L.beardC || hair, bst = isDark(bc) ? mix(bc, '#ffffff', .2) : mix(bc, '#000000', .18);
  if (L.beard === 'long') {
    F(hx + 1, ht + 15, 8, 1, bc); F(hx - 2, ht + 16, 11, 3, bc); F(hx - 1, ht + 19, 10, 5, bc);
    F(hx, ht + 24, 8, 8, bc); F(hx + 1, ht + 32, 6, 5, bc); F(hx + 2, ht + 37, 4, 3, bc); F(hx + 3, ht + 40, 2, 2, bc);
    F(hx + 3, ht + 16, 3, 1, '#8a3b3b');
    [1, 3, 5, 7].forEach((d, i) => F(hx + d, ht + 19 + (i % 2) * 2, 1, 14 + (i === 1 || i === 2 ? 6 : 0), bst));
  } else if (L.beard === 'bushy') {
    F(hx - 6, ht + 12, 3, 7, bc); F(hx - 4, ht + 14, 14, 6, bc); F(hx - 3, ht + 20, 12, 4, bc);
    for (let x = hx - 3; x < hx + 9; x += 3) F(x, ht + 24, 2, 2, bc);
    F(hx + 3, ht + 16, 4, 1, '#ffffff');
    for (let x = hx - 2; x < hx + 9; x += 3) F(x, ht + 18, 1, 5, bst);
  } else if (L.beard === 'goatee') {
    F(hx + 1, ht + 15, 3, 1, bc); F(hx + 6, ht + 15, 2, 1, bc); F(hx + 3, ht + 17, 4, 4, bc); F(hx + 4, ht + 21, 2, 3, bc); F(hx + 4, ht + 18, 1, 5, bst);
  } else if (L.beard === 'short') {
    F(hx - 3, ht + 15, 12, 4, bc); F(hx - 1, ht + 19, 8, 2, bc); F(hx + 3, ht + 16, 3, 1, '#8a3b3b'); F(hx, ht + 16, 1, 4, bst);
  } else if (L.beard === 'mustache') {
    F(hx + 1, ht + 15, 8, 1, bc); F(hx, ht + 16, 2, 1, bc); F(hx + 8, ht + 16, 2, 1, bc);
  }

  /* 모자 */
  const hc = L.hatC || '#8a8f99', hcS = shade(hc, .72), hcL = shade(hc, 1.3);
  const horn = '#f1ead8';
  switch (L.hat) {
    case 'helmHorn':
      F(hx - 13, ht - 5, 3, 9, horn); F(hx - 15, ht - 9, 3, 5, horn); F(hx + 10, ht - 5, 3, 9, horn); F(hx + 12, ht - 9, 3, 5, horn);
      F(hx - 13, ht - 5, 1, 8, '#c9bfa4'); F(hx + 10, ht - 5, 1, 8, '#c9bfa4');
    /* falls through */
    case 'helm': {
      F(hx - 8, ht - 4, 16, 3, hc); F(hx - 10, ht - 1, 20, 8, hc); F(hx - 11, ht + 6, 22, 2, hcS);
      F(hx - 12, ht + 7, 5, 11, hcS); F(hx - 11, ht + 8, 1, 9, hc);
      F(hx - 6, ht - 3, 7, 1, hcL); F(hx - 8, ht - 1, 2, 4, hcL); F(hx - 7, ht - 2, 1, 1, '#ffffff');
      [-7, -3, 2, 6].forEach(d => F(hx + d, ht + 4, 1, 1, hcL));
      F(hx + 1, ht, 3, 3, gold); F(hx + 1, ht, 1, 1, '#fff6c8');
      if (L.hat === 'helm') {
        const pl = L.plume || red;
        F(hx - 1, ht - 10, 3, 7, pl); F(hx - 3, ht - 8, 2, 5, pl); F(hx + 2, ht - 9, 2, 4, pl); F(hx - 4, ht - 6, 1, 3, shade(pl, .8));
        F(hx, ht - 10, 1, 6, mix(pl, '#ffffff', .4));
      }
      break;
    }
    case 'lord':
      F(hx - 3, ht - 4, 6, 5, hair); F(hx - 6, ht - 7, 12, 5, gold); F(hx - 6, ht - 3, 12, 1, shade(gold, .75));
      F(hx - 1, ht - 6, 2, 2, '#e0473c'); F(hx - 5, ht - 9, 1, 2, gold); F(hx + 4, ht - 9, 1, 2, gold); F(hx - 4, ht - 6, 1, 2, '#fff2b8');
      F(hx - 11, ht - 4, 22, 1, gold); F(hx - 11, ht - 4, 1, 3, gold); F(hx + 10, ht - 4, 1, 3, gold);
      break;
    case 'scholar':   /* 윤건: 부드러운 두건과 뒤로 늘어진 끈 */
      F(hx - 7, ht - 6, 13, 2, hc); F(hx - 9, ht - 4, 17, 6, hc); F(hx - 10, ht + 1, 19, 3, shade(hc, .88));
      F(hx - 5, ht - 5, 7, 1, mix(hc, '#ffffff', .6)); F(hx - 1, ht - 4, 1, 6, shade(hc, .82)); F(hx - 9, ht + 1, 17, 1, shade(hc, .8));
      F(hx - 13, ht + 2, 4, 3, hc); F(hx - 15, ht + 5, 2, 16, shade(hc, .86)); F(hx - 12, ht + 5, 2, 12, shade(hc, .8));
      break;
    case 'hat':
      F(hx - 6, ht - 7, 12, 3, hc); F(hx - 8, ht - 4, 16, 7, hc); F(hx - 15, ht - 1, 7, 2, hc); F(hx + 8, ht - 1, 7, 2, hc);
      F(hx - 8, ht + 2, 16, 1, hcL); F(hx - 5, ht - 6, 6, 1, hcL);
      break;
    case 'turban':
      F(hx - 8, ht - 2, 15, 3, hc); F(hx - 10, ht + 1, 19, 5, hc); F(hx - 7, ht - 1, 10, 1, hcL); F(hx - 9, ht + 3, 17, 1, hcS);
      F(hx - 13, ht + 2, 4, 5, hc); F(hx - 15, ht + 6, 3, 11, hcS); F(hx - 14, ht + 7, 1, 8, hc);
      break;
    case 'topknot':
      F(hx - 4, ht - 6, 7, 6, hair); F(hx - 3, ht - 7, 5, 1, hair); F(hx - 4, ht - 1, 7, 2, hc); F(hx - 2, ht - 5, 2, 1, hairL);
      break;
    case 'cloth':
      F(hx - 3, ht - 4, 6, 4, hair); F(hx - 9, ht + 2, 18, 3, hc); F(hx - 9, ht + 2, 18, 1, hcL);
      F(hx - 13, ht + 3, 4, 2, hc); F(hx - 15, ht + 5, 3, 9, hcS);
      break;
    case 'pheasant': {
      F(hx - 6, ht - 6, 12, 5, gold); F(hx - 6, ht - 2, 12, 1, shade(gold, .75)); F(hx - 1, ht - 5, 2, 2, '#e0473c'); F(hx - 4, ht - 5, 1, 2, '#fff2b8');
      for (let i = 0; i < 18; i++) {
        const y1 = Math.round(-7 - i * 1.7 + i * i * 0.05), y2 = Math.round(-9 - i * 1.3 + i * i * 0.035);
        F(hx - 3 - i * 2, ht + y1, 3, 2, i % 5 === 4 ? '#ffffff' : red);
        F(hx - 1 - i * 2, ht + y2, 3, 2, i % 5 === 2 ? '#ffffff' : '#a82828');
      }
      break;
    }
    case 'lady':
      F(hx - 9, ht - 5, 7, 6, hair); F(hx + 1, ht - 6, 7, 6, hair); F(hx - 7, ht - 4, 2, 1, hairL); F(hx + 3, ht - 5, 2, 1, hairL);
      F(hx - 2, ht - 2, 4, 2, gold); F(hx + 7, ht + 1, 3, 3, '#f29ac0'); F(hx + 8, ht + 2, 1, 1, '#ffffff');
      break;
    case 'tribal':
      F(hx - 10, ht, 20, 6, '#7a4a2a'); F(hx - 10, ht + 5, 20, 2, '#e8d2a0');
      for (let x = hx - 8; x < hx + 9; x += 4) F(x, ht + 2, 2, 2, '#a8723a');
      F(hx - 13, ht - 5, 3, 8, horn); F(hx - 15, ht - 9, 3, 5, horn); F(hx + 10, ht - 5, 3, 8, horn); F(hx + 12, ht - 9, 3, 5, horn);
      F(hx - 3, ht - 9, 3, 9, '#e0473c'); F(hx + 1, ht - 11, 3, 11, '#f2c14e'); F(hx + 5, ht - 8, 2, 8, '#3fae5a');
      break;
    case 'bandana':
      F(hx - 9, ht + 1, 18, 4, hc); F(hx - 9, ht + 1, 18, 1, hcL); F(hx - 13, ht + 2, 4, 2, hc); F(hx - 15, ht + 4, 3, 9, hcS);
      F(hx - 5, ht - 7, 2, 8, '#ffffff'); F(hx - 1, ht - 9, 2, 10, '#e0473c'); F(hx + 3, ht - 6, 2, 7, '#ffffff');
      break;
    case 'hood':
      F(hx - 9, ht - 3, 18, 4, hc); F(hx - 11, ht, 6, 8, hc); F(hx - 9, ht + 1, 17, 3, hc); F(hx - 6, ht - 2, 8, 1, hcL); F(hx - 9, ht + 4, 16, 1, hcS);
      break;
    case 'fur':
      F(hx - 10, ht - 3, 20, 7, '#7a5a3a'); F(hx - 10, ht + 3, 20, 3, '#e8d2a0'); F(hx - 12, ht + 4, 4, 12, '#7a5a3a');
      for (let x = hx - 8; x < hx + 9; x += 3) F(x, ht - 2 + (x % 2), 1, 3, '#9a7a52');
      F(hx - 8, ht + 4, 1, 1, '#c9b282'); F(hx, ht + 4, 1, 1, '#c9b282');
      break;
  }
  if (L.patch) { F(hx - 8, ht + 8, 14, 1, INK); F(hx + 3, ht + 9, 4, 4, INK); F(hx + 4, ht + 10, 1, 1, '#555555'); }

  /* 앞쪽 팔 */
  if (robe) {
    F(hx + 8, s0 + 2, 6, 12, main); F(hx + 10, s0 + 12, 7, 9, main); F(hx + 11, s0 + 20, 7, 2, sub); F(hx + 9, s0 + 3, 1, 9, mainL);
    F(hx + 13, s0 + 22, 5, 4, skin);
  } else {
    F(hx + bw - 2, s0 + 4, 5, 10, main); F(hx + bw, s0 + 13, 5, 5, main); F(hx + bw + 2, s0 + 17, 4, 5, mainS); F(hx + bw - 1, s0 + 5, 1, 8, mainL);
    F(hx + bw + 1, s0 + 21, 6, 1, sub); F(hx + 13, s0 + 22, 5, 4, skin); F(hx + bw + 2, s0 + 22, Math.max(0, 13 - bw - 2), 3, mainS);
  }

  /* 무기 (따로 그려서 휘둘러요) */
  ctx = weap.getContext('2d');
  const px = hx + 15, py = s0 + 24;
  const pole = (top, bot) => { F(px - 1, top, 2, bot - top, wood); for (let y = top + 3; y < bot - 2; y += 6) F(px, y, 1, 2, shade(wood, .7)); };
  switch (L.weapon) {
    case 'glaive':
      pole(py - 62, py + 30);
      F(px + 1, py - 70, 5, 18, steel); F(px + 6, py - 66, 2, 12, steel); F(px + 8, py - 62, 1, 6, steelS); F(px + 1, py - 70, 1, 16, '#ffffff');
      F(px - 3, py - 56, 3, 4, steelS); F(px - 2, py - 52, 5, 2, gold); F(px - 2, py - 50, 2, 6, red);
      break;
    case 'spear':
      pole(py - 64, py + 28);
      F(px - 2, py - 74, 4, 10, steel); F(px - 1, py - 77, 2, 3, steel); F(px - 2, py - 74, 1, 9, '#ffffff'); F(px + 1, py - 72, 1, 8, steelS);
      F(px - 3, py - 64, 6, 2, gold); F(px - 3, py - 62, 6, 4, red); F(px - 2, py - 58, 1, 3, red); F(px + 1, py - 58, 1, 4, red);
      break;
    case 'snake': {
      pole(py - 62, py + 28);
      [0, 1, 2, 1, 0, -1, 0].forEach((d, i) => { F(px - 1 + d, py - 64 - i * 3, 3, 3, steel); F(px - 1 + d, py - 64 - i * 3, 1, 3, '#ffffff'); });
      F(px - 1, py - 86, 2, 2, steel); F(px - 3, py - 62, 6, 2, gold);
      break;
    }
    case 'halberd':
      pole(py - 64, py + 28);
      F(px - 1, py - 78, 2, 14, steel); F(px - 1, py - 80, 1, 2, steel); F(px - 1, py - 78, 1, 12, '#ffffff');
      F(px + 2, py - 74, 3, 12, steel); F(px + 5, py - 72, 2, 8, steel); F(px + 7, py - 70, 1, 4, steelS);
      F(px - 5, py - 74, 3, 12, steel); F(px - 7, py - 72, 2, 8, steel); F(px - 8, py - 70, 1, 4, steelS);
      F(px - 4, py - 64, 8, 2, gold); F(px - 2, py - 62, 4, 5, red);
      break;
    case 'axe':
      pole(py - 64, py + 28);
      F(px + 1, py - 68, 7, 16, steel); F(px + 8, py - 66, 2, 12, steel); F(px + 10, py - 63, 1, 6, steelS); F(px + 9, py - 66, 1, 12, '#ffffff');
      F(px - 4, py - 64, 3, 8, steelS); F(px - 1, py - 70, 2, 6, steel);
      break;
    case 'mace':
      pole(py - 44, py + 20);
      F(px - 5, py - 56, 10, 12, '#6b7280'); F(px - 4, py - 58, 8, 16, '#6b7280'); F(px - 4, py - 57, 2, 6, '#9aa3b0');
      F(px - 1, py - 62, 2, 4, steel); F(px - 8, py - 51, 3, 2, steel); F(px + 5, py - 51, 3, 2, steel); F(px - 1, py - 42, 2, 2, steel);
      break;
    case 'club':
      F(px - 1, py - 14, 2, 30, wood); F(px - 4, py - 54, 8, 40, shade(wood, .9)); F(px - 3, py - 58, 6, 4, shade(wood, .9));
      F(px - 3, py - 54, 1, 36, shade(wood, 1.25));
      [[-5, -48], [3, -40], [-5, -32], [3, -24], [-1, -52]].forEach(([dx, dy]) => F(px + dx, py + dy, 2, 2, steel));
      break;
    case 'sword':
    case 'twin':
      F(px - 1, py - 32, 3, 30, steel); F(px - 1, py - 33, 2, 1, steel); F(px + 1, py - 30, 1, 28, steelS); F(px - 1, py - 31, 1, 28, '#ffffff');
      F(px - 4, py - 2, 9, 2, gold); F(px - 1, py, 3, 6, wood);
      break;
    case 'twinhalberd':
      F(px - 1, py - 38, 2, 58, wood);
      F(px - 1, py - 48, 2, 10, steel); F(px + 1, py - 46, 4, 10, steel); F(px + 5, py - 44, 2, 6, steelS); F(px + 1, py - 46, 1, 9, '#ffffff');
      break;
    case 'bow':
      F(px + 2, py - 26, 2, 4, wood); F(px + 4, py - 22, 2, 6, wood); F(px + 5, py - 16, 2, 24, wood); F(px + 4, py + 8, 2, 6, wood); F(px + 2, py + 14, 2, 4, wood);
      F(px + 6, py - 14, 1, 20, shade(wood, 1.3));
      F(px, py - 25, 1, 42, '#e8e8e8'); F(px - 8, py - 3, 18, 1, '#c9a26b'); F(px + 10, py - 5, 2, 5, steel); F(px - 10, py - 5, 3, 5, '#f4f4f4');
      break;
    case 'fan': {
      const fc = L.fanC || '#ffffff', fl = fc === '#ffffff' ? '#c4d0de' : mix(fc, '#ffffff', .3);
      F(px - 1, py - 4, 2, 9, wood);
      F(px - 4, py - 20, 12, 16, fc); F(px - 2, py - 22, 8, 2, fc); F(px - 5, py - 16, 1, 9, fc); F(px + 8, py - 16, 1, 9, fc);
      for (let i = 0; i < 5; i++) F(px - 2 + i * 2, py - 19, 1, 14, fl);
      F(px - 1, py - 5, 3, 2, '#5aa7d8');
      break;
    }
    case 'staff':
      pole(py - 56, py + 28);
      F(px - 4, py - 64, 8, 8, gold); F(px - 2, py - 62, 4, 4, '#fff2b8'); F(px - 5, py - 58, 2, 2, gold); F(px + 3, py - 58, 2, 2, gold);
      break;
    case 'rod':
      F(px - 1, py - 42, 3, 50, '#6b7280'); F(px - 1, py - 42, 1, 48, '#9aa3b0');
      for (let y = py - 38; y < py; y += 8) F(px - 2, y, 5, 2, INK);
      F(px - 3, py, 7, 2, gold);
      break;
    case 'dagger':
      F(px - 1, py - 14, 2, 12, steel); F(px - 1, py - 14, 1, 11, '#ffffff'); F(px - 3, py - 2, 6, 2, gold); F(px - 1, py, 2, 4, wood);
      break;
    case 'scroll':
      F(px - 5, py - 6, 10, 7, '#f1e2b8'); F(px - 6, py - 6, 2, 7, '#c9a26b'); F(px + 4, py - 6, 2, 7, '#c9a26b'); F(px - 3, py - 4, 6, 1, '#555555'); F(px - 3, py - 2, 5, 1, '#555555');
      break;
  }
  return { body: outline(body), weap: outline(weap), pivot: [px, py] };
}

/* 꼬마 병사 (5등신) */
function drawSoldier(type, color) {
  const cav = type === 'C';
  const c = mk(cav ? 64 : 40, 80), g = c.getContext('2d');
  const F = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const cs = shade(color, .7), cl = mix(color, '#ffffff', .3), skin = '#f4c9a0', wood = '#8a5a2b', steel = '#e6ecf2', dark = '#3a2a22';
  const x = cav ? 26 : 18, top = cav ? 22 : 18;
  if (cav) {
    const hc = '#8a5a34', hs = shade(hc, .75), hl = mix(hc, '#ffffff', .25), mane = shade(hc, .45);
    F(x - 20, top + 30, 3, 14, mane);
    F(x - 12, top + 40, 3, 16, hs); F(x + 12, top + 40, 3, 16, hs);
    F(x - 18, top + 28, 34, 13, hc); F(x - 16, top + 28, 30, 1, hl);
    F(x + 13, top + 18, 7, 12, hc); F(x + 16, top + 12, 10, 7, hc); F(x + 22, top + 15, 4, 4, hs); F(x + 19, top + 14, 1, 1, INK);
    F(x + 12, top + 14, 3, 14, mane);
    F(x - 16, top + 40, 4, 17, hc); F(x + 8, top + 40, 4, 17, hc); F(x - 16, top + 56, 4, 2, '#3a3440'); F(x + 8, top + 56, 4, 2, '#3a3440');
    F(x - 6, top + 26, 14, 6, shade(color, .55));
  }
  const by = cav ? top + 3 : top;
  F(x - 3, by - 2, 7, 5, cs); F(x - 4, by + 2, 9, 2, cs); F(x - 1, by - 3, 2, 1, cs); F(x - 2, by - 1, 3, 1, cl);
  F(x - 3, by + 4, 7, 7, skin); F(x + 1, by + 6, 1, 2, INK); F(x + 4, by + 6, 1, 3, skin); F(x - 3, by + 4, 1, 7, shade(skin, .84));
  F(x - 4, by + 11, 9, 14, color); F(x - 4, by + 11, 2, 14, cs); F(x - 1, by + 12, 4, 1, cl); F(x - 4, by + 19, 9, 2, '#f2c14e');
  if (!cav) { F(x - 3, by + 25, 3, 14, dark); F(x + 1, by + 25, 3, 14, shade(color, .45)); F(x - 4, by + 38, 4, 3, dark); F(x + 1, by + 38, 5, 3, dark); }
  else { F(x - 1, by + 25, 8, 4, shade(color, .45)); F(x + 4, by + 28, 3, 8, dark); }
  F(x + 4, by + 13, 3, 9, color); F(x + 5, by + 20, 3, 3, skin);
  if (type === 'S' || type === 'C') { F(x + 7, by - 12, 1, 46, wood); F(x + 6, by - 17, 3, 6, steel); F(x + 6, by - 17, 1, 5, '#ffffff'); F(x + 6, by - 11, 3, 2, '#d33d33'); }
  if (type === 'S') { F(x - 9, by + 11, 6, 13, '#c9a26b'); F(x - 8, by + 14, 3, 5, color); }
  if (type === 'A') { F(x + 8, by + 2, 2, 3, wood); F(x + 9, by + 5, 2, 16, wood); F(x + 8, by + 21, 2, 3, wood); F(x + 7, by + 3, 1, 21, '#e8e8e8'); F(x - 8, by + 9, 3, 12, wood); F(x - 8, by + 7, 1, 2, '#ffffff'); }
  if (type === 'M') { F(x + 7, by - 12, 1, 46, wood); F(x + 8, by - 11, 9, 7, color); F(x + 10, by - 9, 4, 3, '#ffffff'); F(x + 8, by - 5, 9, 1, cs); }
  return outline(c);
}

/* 지도 위의 성 */
function drawCastle(color) {
  const c = mk(28, 26), g = c.getContext('2d');
  const P = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const wall = '#d9cfb8', wallS = '#b3a88e', rs = shade(color, .7);
  P(3, 14, 22, 10, wall); P(3, 22, 22, 2, wallS);
  for (let x = 3; x < 25; x += 4) P(x, 12, 2, 2, wall);
  P(12, 17, 4, 7, '#4a3525'); P(13, 18, 2, 6, '#2a1d14');
  P(5, 16, 3, 3, wallS); P(20, 16, 3, 3, wallS);
  P(7, 8, 14, 4, color); P(5, 10, 18, 2, rs); P(4, 11, 1, 1, rs); P(23, 11, 1, 1, rs);
  P(10, 4, 8, 3, color); P(8, 6, 12, 2, rs);
  P(9, 12, 10, 2, wall);
  P(22, 1, 1, 9, '#5a3a22'); P(23, 1, 4, 3, color); P(23, 3, 4, 1, rs);
  return outline(c);
}

/* 병종 아이콘 */
function drawTypeIcon(type) {
  const c = mk(14, 14), g = c.getContext('2d');
  const P = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  if (type === 'S') {            // 방패
    P(3, 2, 8, 7, '#4a7df0'); P(4, 9, 6, 2, '#4a7df0'); P(5, 11, 4, 1, '#4a7df0'); P(6, 12, 2, 1, '#4a7df0');
    P(6, 3, 2, 8, '#fff'); P(4, 5, 6, 2, '#fff');
  } else if (type === 'A') {     // 활
    P(4, 1, 2, 1, '#8a5a2b'); P(6, 2, 2, 2, '#8a5a2b'); P(8, 4, 2, 6, '#8a5a2b'); P(6, 10, 2, 2, '#8a5a2b'); P(4, 12, 2, 1, '#8a5a2b');
    P(3, 2, 1, 10, '#e8e8e8'); P(1, 6, 11, 1, '#c9a26b'); P(11, 5, 1, 3, '#e6ecf2'); P(12, 6, 1, 1, '#e6ecf2');
  } else if (type === 'C') {     // 말 머리
    P(4, 1, 2, 2, '#8a5a34'); P(3, 3, 6, 4, '#8a5a34'); P(7, 5, 5, 4, '#8a5a34'); P(10, 8, 2, 2, '#6b4226');
    P(3, 7, 5, 6, '#8a5a34'); P(2, 2, 2, 8, '#3a2a22'); P(7, 5, 1, 1, INK); P(8, 4, 1, 1, '#fff');
  } else {                       // 깃털 부채
    P(6, 9, 2, 4, '#8a5a2b'); P(3, 2, 8, 7, '#fff'); P(4, 1, 6, 1, '#fff'); P(2, 4, 1, 4, '#fff'); P(11, 4, 1, 4, '#fff');
    P(5, 2, 1, 7, '#b8c6d6'); P(8, 2, 1, 7, '#b8c6d6');
  }
  return outline(c);
}

function drawCoin() {
  const c = mk(12, 12), g = c.getContext('2d');
  const P = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  P(3, 1, 6, 10, '#f2c14e'); P(1, 3, 10, 6, '#f2c14e'); P(2, 2, 8, 8, '#f2c14e');
  P(5, 4, 2, 4, '#9a6b12'); P(3, 2, 3, 1, '#fff2b8'); P(2, 3, 1, 2, '#fff2b8');
  return outline(c);
}
function drawHelmetIcon() {
  const c = mk(12, 12), g = c.getContext('2d');
  const P = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  P(3, 2, 6, 2, '#9aa6b5'); P(2, 4, 8, 3, '#9aa6b5'); P(5, 0, 2, 2, '#e0473c');
  P(3, 7, 6, 3, '#f4c9a0'); P(7, 8, 1, 1, INK); P(2, 7, 1, 3, '#6b7280'); P(4, 3, 3, 1, '#e6ecf2');
  return outline(c);
}
function drawSwords() {
  const c = mk(16, 16), g = c.getContext('2d');
  const P = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  for (let i = 0; i < 9; i++) { P(2 + i, 2 + i, 2, 2, '#e6ecf2'); P(12 - i, 2 + i, 2, 2, '#e6ecf2'); }
  P(10, 11, 4, 1, '#f2c14e'); P(11, 10, 1, 4, '#f2c14e'); P(12, 12, 2, 2, '#8a5a2b');
  P(2, 11, 4, 1, '#f2c14e'); P(4, 10, 1, 4, '#f2c14e'); P(2, 12, 2, 2, '#8a5a2b');
  return outline(c);
}

/* ── 스프라이트 저장소 ── */
const SPR = { gen: {}, sol: {}, castle: {}, icon: {}, url: {} };
/* ── 그림 파일(art/)로 만든 장수: 몸·무기를 따로 불러와 무기를 휘두를 수 있게 해요 ── */
const ARTIMG = {};
const BGIMG = {}, PROPIMG = {}, FXIMG = {};
function loadArt() {
  const jobs = [];
  Object.keys(FXART).forEach(t => jobs.push(new Promise(r => { const im = new Image(); im.onload = () => { FXIMG[t] = im; r(); }; im.onerror = () => r(); im.src = FXART[t]; })));
  Object.keys(PROPART).forEach(t => jobs.push(new Promise(r => { const im = new Image(); im.onload = () => { PROPIMG[t] = im; r(); }; im.onerror = () => r(); im.src = PROPART[t]; })));
  Object.keys(BGART).forEach(t => jobs.push(new Promise(r => { const im = new Image(); im.onload = () => { BGIMG[t] = im; r(); }; im.onerror = () => r(); im.src = BGART[t]; })));
  Object.keys(ART).forEach(id => {
    const e = ART[id], ld = u => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = u; });
    if (e.fr) jobs.push(Promise.all([Promise.all(e.fr.map(ld)), Promise.all((e.hr || []).map(ld))]).then(([fs, hs]) => { if (fs.every(Boolean)) ARTIMG[id] = { frames: fs, hframes: hs.length && hs.every(Boolean) ? hs : null, sc: e.sc || 1, hsc: e.hsc || 1 }; }));
    else jobs.push(Promise.all([ld(e.body), e.weap ? ld(e.weap) : null]).then(([b, w]) => { if (b) ARTIMG[id] = { body: b, weap: w }; }));
  });
  return Promise.all(jobs);
}
/* 동작 그림표 장수: 자세 그림(준비·젖히기·내려치기·맞음…)을 골라서 보여 줘요 */
function frameSprite(gen) {
  const toCv = im => { const c = mk(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); return c; };
  const fs = ARTIMG[gen.id].frames.map(toCv), hs = ARTIMG[gen.id].hframes ? ARTIMG[gen.id].hframes.map(toCv) : null;
  const W = fs[0].width, H = fs[0].height, d = fs[0].getContext('2d').getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const cv = mk(x1 - x0 + 1, y1 - y0 + 1); cv.getContext('2d').drawImage(fs[0], -x0, -y0);
  return { cv, sc: ARTIMG[gen.id].sc, hsc: ARTIMG[gen.id].hsc, frames: fs, hframes: hs, wframes: null, whframes: null, body: fs[0], weap: fs[0], pivot: [0, 0], wb: null, ww: null, url: null };
}
function artSprite(gen) {
  if (ARTIMG[gen.id].frames) return frameSprite(gen);
  const A = ART[gen.id], im = ARTIMG[gen.id];
  const bw = im.body.width, bh = im.body.height, wl = im.weap ? im.weap.width : 0, pad = wl + 6;
  const W = bw + pad * 2, H = bh + pad;
  const body = mk(W, H), bc = body.getContext('2d'); bc.drawImage(im.body, pad, pad);
  const pivot = [pad + A.grip[0], pad + A.grip[1]];
  const weap = mk(W, H);
  if (im.weap) {
    const wc = weap.getContext('2d');
    wc.translate(pivot[0], pivot[1]); wc.rotate(-(A.rest || 50) * Math.PI / 180);
    wc.drawImage(im.weap, -A.wgrip[0], -A.wgrip[1]);
  }
  /* 쥔 주먹은 무기 위에 한 번 더 덮어서 "쥐고 있는" 모양을 만들어요 */
  const front = mk(W, H), fc = front.getContext('2d'), fr = Math.round(bh * 0.065);
  fc.drawImage(body, pivot[0] - fr, pivot[1] - fr, fr * 2, fr * 2, pivot[0] - fr, pivot[1] - fr, fr * 2, fr * 2);
  /* 카드·도감 그림: 몸 + 쉬는 자세의 무기를 합쳐서 여백 없이 잘라요 */
  const all = mk(W, H), ac = all.getContext('2d'); ac.drawImage(body, 0, 0); ac.drawImage(weap, 0, 0); ac.drawImage(front, 0, 0);
  const d = ac.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const cv = mk(x1 - x0 + 1, y1 - y0 + 1); cv.getContext('2d').drawImage(all, -x0, -y0);
  return { cv, body, weap, front, pivot, wb: null, ww: null, wf: null, url: null };
}
function genSprite(gen, horse) {
  const key = ARTIMG[gen.id] || !horse ? gen.id : gen.id + '#h';
  let s = SPR.gen[key];
  if (!s) {
    if (ARTIMG[gen.id]) { s = SPR.gen[gen.id] = artSprite(gen); return s; }
    const d = drawGeneral(gen.look, !!horse);
    const cv = mk(d.body.width, d.body.height), c = cv.getContext('2d');
    c.drawImage(d.body, 0, 0); c.drawImage(d.weap, 0, 0);
    s = SPR.gen[key] = { cv, body: d.body, weap: d.weap, pivot: d.pivot, wb: null, ww: null, url: null };
  }
  return s;
}
function genUrl(gen) { const s = genSprite(gen); return s.url || (s.url = s.cv.toDataURL()); }
function genWhite(gen, horse) { const s = genSprite(gen, horse); if (s.frames) { if (!s.wframes) { s.wframes = s.frames.map(whiteCopy); if (s.hframes) s.whframes = s.hframes.map(whiteCopy); } s.wb = s.ww = 1; return s; } if (!s.wb) { s.wb = whiteCopy(s.body); s.ww = whiteCopy(s.weap); if (s.front) s.wf = whiteCopy(s.front); } return s; }
function solSprite(type, color) { const k = type + color; return SPR.sol[k] || (SPR.sol[k] = drawSoldier(type, color)); }
function castleSprite(color) { return SPR.castle[color] || (SPR.castle[color] = drawCastle(color)); }
function iconUrl(name) {
  if (SPR.url[name]) return SPR.url[name];
  let c;
  if (name === 'coin') c = drawCoin(); else if (name === 'helmet') c = drawHelmetIcon(); else if (name === 'swords') c = drawSwords();
  else c = drawTypeIcon(name);
  SPR.icon[name] = c;
  return (SPR.url[name] = c.toDataURL());
}
function iconCv(name) { iconUrl(name); return SPR.icon[name]; }

/* ── 배경 그림 ── */
function seeded(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

function plotLine(g, pts, col, th) {
  g.fillStyle = col;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
      g.fillRect(x, y, th, th);
    }
  }
}

function paintMap() {
  const c = mk(320, 180), g = c.getContext('2d'), R = seeded(11);
  g.fillStyle = '#3f86c9'; g.fillRect(0, 0, 320, 180);
  for (let i = 0; i < 90; i++) { g.fillStyle = R() > .5 ? '#5a9fd8' : '#3577b6'; g.fillRect(250 + R() * 70 | 0, R() * 180 | 0, 3 + R() * 3 | 0, 1); }
  const coast = [[262, 0], [266, 14], [272, 30], [254, 40], [258, 48], [270, 56], [266, 74], [272, 92], [280, 104], [270, 120], [262, 136], [246, 152], [222, 164], [190, 172], [170, 180], [0, 180], [0, 0]];
  const path = (pts, off) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0] + off, p[1]) : g.moveTo(p[0] + off, p[1])); g.closePath(); };
  path(coast, 2); g.fillStyle = '#f0e2a0'; g.fill();           // 모래 해안
  path(coast, 0); g.fillStyle = '#7dbb52'; g.fill();
  g.save(); path(coast, 0); g.clip();
  /* 지형 얼룩 */
  const blob = (x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  blob(40, 20, 70, 34, '#d8c47a'); blob(120, 8, 60, 14, '#d8c47a'); blob(230, 14, 40, 16, '#c9c98a');   // 북쪽 초원·사막
  blob(30, 110, 44, 50, '#69a948'); blob(60, 150, 60, 30, '#4f9a44');                                     // 서남 산림
  blob(190, 150, 80, 30, '#5fa84a'); blob(120, 140, 50, 24, '#69a948');
  blob(170, 60, 50, 26, '#8cc65a');                                                                       // 중원 평야
  for (let i = 0; i < 520; i++) {
    const x = R() * 320 | 0, y = R() * 180 | 0;
    g.fillStyle = R() > .5 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.08)'; g.fillRect(x, y, 2, 1);
  }
  /* 강: 황하·장강 */
  const hwang = [[0, 50], [40, 46], [62, 30], [84, 26], [104, 36], [112, 60], [126, 66], [150, 62], [176, 50], [200, 46], [224, 42], [258, 44]];
  const jang = [[0, 124], [30, 126], [62, 124], [92, 118], [112, 122], [128, 136], [150, 134], [170, 122], [196, 132], [222, 120], [244, 114], [270, 110]];
  plotLine(g, hwang, '#2f6fb0', 4); plotLine(g, hwang, '#58a6e0', 2);
  plotLine(g, jang, '#2f6fb0', 4); plotLine(g, jang, '#58a6e0', 2);
  /* 산 */
  const mts = [[8, 62], [20, 70], [60, 72], [100, 74], [16, 96], [22, 132], [60, 122], [98, 104], [108, 90], [6, 144], [36, 156], [150, 156], [178, 160], [214, 150], [158, 18], [162, 40], [116, 22], [212, 96], [118, 158], [226, 86], [70, 14], [196, 12]];
  mts.forEach(([x, y]) => {
    for (let i = 0; i < 6; i++) { g.fillStyle = i < 2 ? '#f4f4f4' : (i % 2 ? '#8a7a5a' : '#9c8c68'); g.fillRect(x + 5 - i, y + i, i * 2 + 1, 1); }
    g.fillStyle = '#6b5e44'; g.fillRect(x + 5, y + 2, 1, 4); g.fillRect(x, y + 6, 11, 1);
  });
  /* 나무 */
  for (let i = 0; i < 150; i++) {
    const x = R() * 260 | 0, y = 96 + R() * 80 | 0;
    g.fillStyle = '#2f7a3a'; g.fillRect(x, y, 2, 2); g.fillStyle = '#3f9448'; g.fillRect(x, y, 1, 1);
  }
  for (let i = 0; i < 40; i++) { const x = 120 + R() * 130 | 0, y = 20 + R() * 70 | 0; g.fillStyle = '#5fa044'; g.fillRect(x, y, 2, 1); }
  g.restore();
  return c;
}

const TERRAIN = {
  plain:    { sky: ['#6ec1f2', '#9ad8f7', '#c8ecfb'], far: '#7fb2c9', near: '#5f9a6a', grass: '#7dbb52', grassS: '#5f9f43', dirt: '#c9a86a' },
  desert:   { sky: ['#f2b86e', '#f7d49a', '#fbeac8'], far: '#c9a27f', near: '#b0885a', grass: '#d8c47a', grassS: '#c0a85e', dirt: '#e2c98a' },
  mountain: { sky: ['#7a9fe0', '#a9c4f0', '#d6e4fa'], far: '#8a93b8', near: '#5c6b8a', grass: '#6aa85a', grassS: '#4f8a48', dirt: '#b09a78' },
  forest:   { sky: ['#5ec7c0', '#93dfd6', '#c8f2ea'], far: '#4f9a78', near: '#2f7a4f', grass: '#4f9a44', grassS: '#3a7f38', dirt: '#8f7a4a' },
  river:    { sky: ['#6ec1f2', '#a8dcf7', '#d8f1fb'], far: '#86b8d4', near: '#5a9a8a', grass: '#74b85a', grassS: '#58a04a', dirt: '#c2ac74' },
};

function paintBattle(terrain, leftCol, rightCol, castleSide) {
  const T = TERRAIN[terrain] || TERRAIN.plain, BI = BGIMG[terrain];
  const c = mk(320, 180), g = c.getContext('2d'), R = seeded(terrain.length * 97 + 5);
  const P = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const ARTB = PROPIMG.castle1 && PROPIMG.camp1;
  if (BI) {   /* 그림 배경이 있으면: 그림 위에 성·진지만 올려요 */
    if (!ARTB) paintBuildings(g, P, leftCol, rightCol, castleSide); else paintWalls(P, leftCol, rightCol, castleSide);
    const big = mk(1280, 720), bg = big.getContext('2d');
    bg.drawImage(BI, -211, -234, 1702, 958); bg.imageSmoothingEnabled = false; bg.drawImage(c, 0, 0, 1280, 720);
    if (ARTB) drawBuildingsArt(bg, leftCol, rightCol, castleSide, terrain);
    return big;
  }
  /* 하늘: 띠 + 점묘 */
  P(0, 0, 320, 22, T.sky[0]); P(0, 22, 320, 20, T.sky[1]); P(0, 42, 320, 20, T.sky[2]);
  for (let x = 0; x < 320; x += 2) { P(x, 21, 1, 1, T.sky[1]); P(x + 1, 23, 1, 1, T.sky[0]); P(x, 41, 1, 1, T.sky[2]); P(x + 1, 43, 1, 1, T.sky[1]); }
  /* 먼 산 */
  const ridge = (base, amp, col, step) => {
    let y = base;
    for (let x = 0; x < 320; x += step) {
      y += (R() - .5) * amp; y = Math.max(base - amp * 1.6, Math.min(base + amp * .6, y));
      P(x, y | 0, step, 62 - (y | 0) + 2, col);
    }
  };
  ridge(40, 9, T.far, 4); ridge(52, 6, T.near, 3);
  /* 땅 */
  P(0, 60, 320, 120, T.grass);
  for (let i = 0; i < 260; i++) { const x = R() * 320 | 0, y = 62 + R() * 118 | 0; P(x, y, 2, 1, T.grassS); if (R() > .7) P(x + 1, y - 1, 1, 1, T.grassS); }
  for (let y = 78; y < 150; y += 1) { const w = 150 + (y - 78) * 1.1; P(160 - w / 2 | 0, y, w | 0, 1, T.dirt); }
  for (let i = 0; i < 120; i++) { const x = 60 + R() * 200 | 0, y = 80 + R() * 68 | 0; P(x, y, 2, 1, shade(T.dirt, .88)); }
  if (terrain === 'river') { P(0, 64, 320, 7, '#3f86c9'); for (let x = 0; x < 320; x += 6) P(x + (R() * 3 | 0), 66 + (R() * 3 | 0), 3, 1, '#8cc6ee'); }
  if (terrain === 'forest' || terrain === 'mountain') {
    for (let i = 0; i < 14; i++) { const x = R() * 320 | 0, y = 60 + R() * 10 | 0; P(x, y - 6, 5, 6, '#2f7a3a'); P(x + 1, y - 8, 3, 2, '#2f7a3a'); P(x + 2, y, 1, 3, '#5a3a22'); P(x + 1, y - 6, 2, 2, '#3f9448'); }
  }
  if (!ARTB) { paintBuildings(g, P, leftCol, rightCol, castleSide); return c; }
  const big = mk(1280, 720), bg = big.getContext('2d'); bg.imageSmoothingEnabled = false; bg.drawImage(c, 0, 0, 1280, 720);
  drawBuildingsArt(bg, leftCol, rightCol, castleSide, terrain);
  return big;
}
/* 그림 소품: 이름이 같은 종류(castle1, castle2…)를 모아요 */
function propList(kind) { return Object.keys(PROPIMG).filter(k => k.replace(/[0-9]+$/, '') === kind).sort().map(k => PROPIMG[k]); }
/* 하얀 깃발을 나라 색으로 칠한 그림 */
const TINTED = {};
function tintFlag(im, col) {
  const key = im.src.length + ':' + im.width + ':' + col;
  if (TINTED[key]) return TINTED[key];
  const c = mk(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, im.width, im.height), a = d.data;
  const cr = parseInt(col.slice(1, 3), 16), cg = parseInt(col.slice(3, 5), 16), cb = parseInt(col.slice(5, 7), 16);
  for (let i = 0; i < a.length; i += 4) {
    if (!a[i + 3]) continue;
    const r = a[i], gg = a[i + 1], b = a[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
    if (mx > 185 && mx - mn < 26) { const l = Math.min(1.15, mx / 235); a[i] = Math.min(255, cr * l); a[i + 1] = Math.min(255, cg * l); a[i + 2] = Math.min(255, cb * l); }
  }
  x.putImageData(d, 0, 0); return (TINTED[key] = c);
}
function drawBuildingsArt(bg, leftCol, rightCol, castleSide, terrain) {
  const castles = propList('castle'), camps = propList('camp'), seed = (terrain || '').length;
  const put = (im, col, h, right, bottom, edge) => {
    const w = im.width * h / im.height, t = tintFlag(im, col);
    bg.save(); bg.imageSmoothingEnabled = true; bg.imageSmoothingQuality = 'high';
    if (right) bg.drawImage(t, 1280 - w + edge, bottom - h, w, h);
    else { bg.translate(w - edge, 0); bg.scale(-1, 1); bg.drawImage(t, 0, bottom - h, w, h); }
    bg.restore();
  };
  const castle = (right, col) => put(castles[seed % castles.length], col, 185, right, 186, 4);
  const camp = (right, col) => put(camps[seed % camps.length], col, 118, !right ? false : true, 172, 6);
  /* 진지는 왼쪽이면 그대로, 오른쪽이면 뒤집지 않고 오른쪽 끝에 */
  if (castleSide === 'R') { castle(true, rightCol); campL(leftCol); }
  else if (castleSide === 'L') { castle(false, leftCol); campR(rightCol); }
  else { campL(leftCol); campR(rightCol); }
  function campL(col) { const im = camps[seed % camps.length], h = 118, w = im.width * h / im.height; bg.save(); bg.imageSmoothingQuality = 'high'; bg.drawImage(tintFlag(im, col), 6, 172 - h, w, h); bg.restore(); }
  function campR(col) { const im = camps[seed % camps.length], h = 118, w = im.width * h / im.height; bg.save(); bg.translate(1280 - 6, 0); bg.scale(-1, 1); bg.imageSmoothingQuality = 'high'; bg.drawImage(tintFlag(im, col), 0, 172 - h, w, h); bg.restore(); }
}

/* 성벽·울타리: 땅이 시작되는 곳(뒤)과 양 옆을 따라 쭉 이어서 그려요. (작은 그림 320x180 위에 그려 네 배로 키워요) */
function paintWalls(P, leftCol, rightCol, castleSide) {
  const HZ = 35, BOT = 150;
  const wallBack = (x0, x1, col) => {
    P(x0, 22, x1 - x0, 13, '#aaa89d');
    for (let y = 26; y < 35; y += 4) P(x0, y, x1 - x0, 1, '#8c8a80');
    for (let y = 22; y < 35; y += 4) for (let x = x0 + ((y / 4 | 0) % 2 ? 0 : 4); x < x1; x += 8) P(x, y, 1, 4, '#8c8a80');
    P(x0, 22, x1 - x0, 1, '#d2d0c4'); P(x0, 34, x1 - x0, 1, '#66645c');
    for (let x = x0; x < x1; x += 7) { P(x, 19, 4, 3, '#aaa89d'); P(x, 19, 4, 1, '#d2d0c4'); }
    for (let x = x0 + 20; x < x1 - 8; x += 56) { P(x, 9, 1, 13, '#5a3a22'); P(x + 1, 9, 6, 4, col); P(x + 1, 12, 6, 1, shade(col, .7)); }
  };
  const wallSide = (x0, col) => {   // 옆 성벽: 위에서 내려다보인 윗면
    P(x0, HZ, 12, BOT - HZ, '#9d9b91'); P(x0 + (x0 > 160 ? 0 : 11), HZ, 1, BOT - HZ, '#66645c');
    for (let y = HZ + 2; y < BOT; y += 7) { P(x0 + (x0 > 160 ? 0 : 7), y, 5, 4, '#d2d0c4'); P(x0 + (x0 > 160 ? 0 : 7), y + 3, 5, 1, '#77756c'); }
  };
  const fenceSide = (x0) => { for (let y = HZ - 2; y < BOT; y += 4) { P(x0, y, 5, 8, '#6b4a2b'); P(x0 + 1, y, 1, 8, '#8f6a3d'); P(x0 + 1, y - 1, 3, 1, '#8f6a3d'); P(x0, y + 7, 5, 1, '#4a321c'); } };
  const fenceBack = (x0, x1) => { for (let x = x0; x < x1; x += 4) { P(x, 27, 3, 8, '#6b4a2b'); P(x, 27, 1, 8, '#8f6a3d'); P(x + 1, 26, 1, 1, '#8f6a3d'); } P(x0, 33, x1 - x0, 1, '#4a321c'); };
  if (castleSide === 'R') { wallBack(80, 320, rightCol); wallSide(308, rightCol); fenceSide(0); fenceBack(0, 70); }
  else if (castleSide === 'L') { wallBack(0, 240, leftCol); wallSide(0, leftCol); fenceSide(315); fenceBack(250, 320); }
  else { fenceSide(0); fenceSide(315); fenceBack(0, 60); fenceBack(260, 320); }
}

function paintBuildings(g, P, leftCol, rightCol, castleSide) {
  /* 성벽 */
  const castle = (right, col) => {
    const x0 = right ? 272 : 0, cs = shade(col, .7);
    P(x0, 30, 48, 42, '#d9cfb8'); P(x0, 66, 48, 6, '#b3a88e');
    for (let x = x0; x < x0 + 48; x += 8) P(x, 26, 5, 4, '#d9cfb8');
    for (let y = 36; y < 66; y += 8) for (let x = x0 + ((y / 8 | 0) % 2 ? 0 : 5); x < x0 + 48; x += 10) P(x, y, 6, 1, '#b3a88e');
    const gx = right ? x0 + 6 : x0 + 28;
    P(gx, 46, 14, 26, '#4a3525'); P(gx + 2, 48, 10, 24, '#2a1d14'); P(gx + 6, 48, 1, 24, '#4a3525');
    const tx = right ? x0 + 22 : x0 + 2;
    P(tx, 12, 24, 6, col); P(tx - 3, 16, 30, 3, cs); P(tx + 3, 19, 18, 8, '#d9cfb8'); P(tx + 9, 21, 6, 6, '#2a1d14');
    P(tx + 11, 2, 1, 10, '#5a3a22'); P(right ? tx + 4 : tx + 12, 2, 7, 5, col); P(right ? tx + 4 : tx + 12, 6, 7, 1, cs);
  };
  const camp = (right, col) => {
    const x0 = right ? 286 : 6, cs = shade(col, .7);
    for (let i = 0; i < 2; i++) {
      const x = x0 + i * 16 * (right ? -1 : 1) + (right ? 0 : 0), y = 58 + i * 4;
      for (let k = 0; k < 9; k++) P(x + 9 - k, y - 9 + k, k * 2 + 1, 1, k % 3 === 0 ? '#f1ead8' : '#e3d9bf');
      P(x + 8, y - 4, 3, 5, '#5a3a22'); P(x + 9, y - 14, 1, 6, '#5a3a22'); P(x + 10, y - 14, 5, 3, col); P(x + 10, y - 12, 5, 1, cs);
    }
  };
  if (castleSide === 'R') { castle(true, rightCol); camp(false, leftCol); }
  else if (castleSide === 'L') { castle(false, leftCol); camp(true, rightCol); }
  else { camp(false, leftCol); camp(true, rightCol); }
}

function drawCloud() {
  const c = mk(30, 12), g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(6, 4, 18, 6); g.fillRect(2, 6, 26, 4); g.fillRect(10, 1, 8, 4); g.fillRect(18, 3, 6, 3);
  g.fillStyle = '#dfeefa'; g.fillRect(2, 9, 26, 1); g.fillRect(6, 10, 18, 1);
  return c;
}
