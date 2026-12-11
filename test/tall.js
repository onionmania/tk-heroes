/* 5등신 시안: 장수 틀 */
function drawTall(L, mounted) {
  const W = 120, H = 150;
  const body = mk(W, H), weap = mk(W, H);
  let ctx = body.getContext('2d');
  const F = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const skin = L.skin || '#f4c9a0', skinS = shade(skin, .84), skinD = shade(skin, .68);
  const hair = L.hair || '#231a1a', hairL = mix(hair, '#ffffff', .22);
  const main = L.main, mainS = shade(main, .72), mainL = shade(main, 1.28), mainD = mix(main, INK, .4);
  const sub = L.sub || '#e9c46a', subS = shade(sub, .75), subL = mix(sub, '#ffffff', .4);
  const steel = '#e6ecf2', steelS = '#9aa6b5', wood = '#8a5a2b', gold = '#f2c14e', dark = '#3a2a22';
  const pants = shade(main, .5), pantsS = shade(main, .38);
  const robe = L.body === 'robe';
  const hx = mounted ? 46 : 54;
  const seatY = 98;
  const ht = mounted ? seatY - 47 : 42;
  const s0 = ht + 23, belt = s0 + 24;

  /* 망토 */
  if (L.cape) {
    const ch = mounted ? 30 : 58, cs = shade(L.cape, .75);
    F(hx - 15, s0 + 1, 7, ch, L.cape); F(hx - 17, s0 + 8, 3, ch - 6, L.cape); F(hx - 19, s0 + 18, 3, ch - 14, cs);
    F(hx - 13, s0 + 4, 1, ch - 6, mix(L.cape, '#ffffff', .3)); F(hx - 16, s0 + 14, 1, ch - 12, cs);
  }
  /* 뒤쪽 팔 */
  if (robe) { F(hx - 17, s0 + 3, 7, 22, mainS); F(hx - 17, s0 + 24, 7, 2, subS); F(hx - 15, s0 + 26, 4, 4, skinS); }
  else { F(hx - 15, s0 + 4, 5, 11, mainS); F(hx - 15, s0 + 15, 5, 10, mainD); F(hx - 15, s0 + 25, 5, 4, skinS); }
  /* 말 */
  if (mounted) {
    const c = L.horse || '#8a5a34', cs = shade(c, .76), hl = mix(c, '#ffffff', .25), mane = shade(c, .45), manL = mix(mane, '#ffffff', .25);
    const x = hx;
    F(x - 31, seatY + 1, 5, 5, mane); F(x - 34, seatY + 5, 5, 20, mane); F(x - 33, seatY + 8, 1, 15, manL); F(x - 35, seatY + 20, 3, 8, mane);
    F(x - 18, seatY + 17, 5, 29, cs); F(x + 16, seatY + 17, 5, 29, cs);
    F(x - 18, seatY + 44, 5, 2, '#3a3440'); F(x + 16, seatY + 44, 5, 2, '#3a3440');
    F(x - 27, seatY + 2, 50, 18, c); F(x - 29, seatY + 5, 2, 12, c); F(x + 23, seatY + 3, 3, 14, c);
    F(x - 25, seatY + 20, 46, 2, cs); F(x - 25, seatY + 16, 46, 4, cs);
    F(x - 23, seatY + 2, 42, 1, hl); F(x - 26, seatY + 5, 2, 8, hl);
    F(x + 17, seatY - 10, 10, 16, c); F(x + 20, seatY - 16, 9, 8, c);
    F(x + 24, seatY - 23, 14, 9, c); F(x + 33, seatY - 17, 7, 8, c); F(x + 36, seatY - 12, 4, 3, cs);
    F(x + 25, seatY - 27, 3, 4, c); F(x + 26, seatY - 26, 1, 2, cs);
    F(x + 30, seatY - 20, 2, 2, INK); F(x + 30, seatY - 20, 1, 1, '#ffffff'); F(x + 38, seatY - 12, 1, 1, shade(c, .4));
    F(x + 22, seatY - 8, 2, 12, hl); F(x + 26, seatY - 22, 8, 1, hl);
    F(x + 15, seatY - 22, 5, 24, mane); F(x + 16, seatY - 20, 1, 20, manL); F(x + 18, seatY - 24, 3, 3, mane);
    F(x - 24, seatY + 16, 6, 30, c); F(x + 12, seatY + 16, 6, 30, c);
    F(x - 23, seatY + 20, 1, 20, hl); F(x + 13, seatY + 20, 1, 20, hl);
    F(x - 24, seatY + 44, 6, 2, '#3a3440'); F(x + 12, seatY + 44, 6, 2, '#3a3440');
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
    F(hx - 8, s0 + 42, 6, 28, pantsS); F(hx + 1, s0 + 42, 6, 28, pants); F(hx + 2, s0 + 44, 1, 22, mix(pants, '#ffffff', .2));
    F(hx - 9, s0 + 68, 8, 9, dark); F(hx + 1, s0 + 68, 10, 9, dark);
    F(hx - 9, s0 + 68, 8, 1, '#6a5242'); F(hx + 1, s0 + 68, 10, 1, '#6a5242'); F(hx + 7, s0 + 75, 4, 2, dark);
  }
  /* 몸통 */
  if (robe) {
    const bottom = mounted ? belt + 10 : ht + 100;
    for (let y = s0; y < bottom; y++) {
      const t = y - s0, l = hx - 11 - Math.floor(Math.max(0, t - 20) / 6), r = hx + 11 + Math.floor(Math.max(0, t - 20) / 7);
      F(l, y, r - l, 1, main); F(l, y, 3, 1, mainS);
    }
    F(hx - 3, s0, 6, 2, sub); F(hx - 2, s0 + 2, 4, 3, sub); F(hx - 1, s0 + 5, 2, 2, sub);        // 옷깃
    F(hx - 8, s0 + 2, 6, 1, mainL); F(hx + 4, s0 + 2, 5, 1, mainL);
    F(hx - 11, belt, 22, 3, sub); F(hx - 11, belt, 22, 1, subL); F(hx + 1, belt + 3, 3, 8, sub); F(hx + 2, belt + 11, 2, 3, subS);
    if (!mounted) {
      [-6, 5].forEach(d => F(hx + d, belt + 6, 1, bottom - belt - 10, mainS));
      F(hx - 16, bottom - 3, 30, 3, subS); F(hx - 7, bottom, 6, 3, dark); F(hx + 3, bottom, 8, 3, dark);
    }
  } else {
    for (let y = 0; y < 24; y++) {
      const n = y > 14 ? Math.floor((y - 14) / 4) : 0, l = hx - 11 + n, r = hx + 11 - n;
      F(l, s0 + y, r - l, 1, main); F(l, s0 + y, 2, 1, mainS);
    }
    F(hx - 7, s0 + 2, 12, 2, mainL); F(hx - 8, s0 + 4, 3, 6, mainL);
    for (let y = s0 + 7; y < s0 + 22; y += 3) for (let x = hx - 8 + ((y - s0) % 2 ? 2 : 0); x < hx + 9; x += 4) F(x, y, 2, 1, mainD);
    F(hx - 3, s0, 6, 2, sub);
    F(hx - 10, belt, 20, 3, sub); F(hx - 10, belt, 20, 1, subL); F(hx - 1, belt, 3, 3, gold); F(hx, belt + 1, 1, 1, '#9a6b12');
    const tl = mounted ? 7 : 15;
    for (let x = hx - 11; x < hx + 11; x += 4) { F(x, belt + 3, 4, tl, (x / 4 | 0) % 2 ? main : mainS); F(x, belt + 3, 1, tl, mainL); }
    F(hx - 11, belt + 3 + tl, 22, 2, sub);
    F(hx - 15, s0 - 1, 8, 8, sub); F(hx - 15, s0 - 1, 8, 1, subL); F(hx - 15, s0 + 6, 8, 2, subS); F(hx - 13, s0 + 2, 1, 1, '#ffffff');
    F(hx + 8, s0 - 1, 8, 8, sub); F(hx + 8, s0 - 1, 8, 1, subL); F(hx + 8, s0 + 6, 8, 2, subS); F(hx + 10, s0 + 2, 1, 1, '#ffffff');
  }
  /* 목 */
  F(hx - 2, ht + 20, 5, 4, skinS);
  /* 머리 */
  F(hx - 9, ht + 1, 16, 8, hair); F(hx - 10, ht + 4, 4, 14, hair); F(hx - 8, ht, 13, 1, hair);
  F(hx - 6, ht + 4, 14, 15, skin); F(hx - 5, ht + 19, 11, 1, skin); F(hx - 4, ht + 20, 9, 1, skinS);
  F(hx + 8, ht + 9, 1, 8, skin); F(hx + 8, ht + 11, 2, 2, skin); F(hx + 8, ht + 13, 1, 1, skinS);
  F(hx - 6, ht + 4, 2, 15, skinS);
  F(hx - 5, ht + 9, 3, 5, skinS); F(hx - 4, ht + 10, 1, 3, skinD);
  F(hx - 6, ht + 3, 12, 3, hair); F(hx + 2, ht + 5, 5, 2, hair); F(hx - 4, ht + 1, 7, 1, hairL); F(hx - 9, ht + 6, 1, 9, hairL);
  const bc0 = (L.hair && L.hair !== '#231a1a') ? shade(L.hair, .8) : '#231a1a';
  F(hx - 2, ht + 8, 3, 1, bc0); F(hx + 3, ht + 8, 5, 1, bc0);
  if (L.brow === 'angry') { F(hx + 3, ht + 7, 1, 1, bc0); F(hx, ht + 9, 1, 1, bc0); }
  F(hx - 1, ht + 10, 2, 3, INK); F(hx + 4, ht + 10, 2, 3, INK); F(hx - 1, ht + 10, 1, 1, '#ffffff'); F(hx + 4, ht + 10, 1, 1, '#ffffff');
  F(hx + 4, ht + 12, 2, 1, L.eye || '#4a3a66');
  F(hx + 3, ht + 16, 3, 1, '#8a3b3b');
  F(hx + 6, ht + 14, 2, 1, mix(skin, '#ff5a7a', .3));
  /* 수염 */
  const bc = L.beardC || hair, bst = isDark(bc) ? mix(bc, '#ffffff', .2) : mix(bc, '#000000', .18);
  if (L.beard === 'long') {
    F(hx + 1, ht + 15, 8, 1, bc); F(hx - 2, ht + 16, 11, 3, bc); F(hx - 1, ht + 19, 10, 5, bc);
    F(hx, ht + 24, 8, 8, bc); F(hx + 1, ht + 32, 6, 5, bc); F(hx + 2, ht + 37, 4, 3, bc); F(hx + 3, ht + 40, 2, 2, bc);
    F(hx + 3, ht + 16, 3, 1, '#8a3b3b');
    [1, 3, 5, 7].forEach((d, i) => F(hx + d, ht + 19 + (i % 2) * 2, 1, 14 + (i === 1 || i === 2 ? 6 : 0), bst));
  } else if (L.beard === 'goatee') {
    F(hx + 1, ht + 15, 3, 1, bc); F(hx + 6, ht + 15, 2, 1, bc); F(hx + 3, ht + 17, 4, 4, bc); F(hx + 4, ht + 21, 2, 3, bc); F(hx + 4, ht + 18, 1, 5, bst);
  } else if (L.beard === 'short') {
    F(hx - 3, ht + 15, 12, 4, bc); F(hx - 1, ht + 19, 8, 2, bc); F(hx + 3, ht + 16, 3, 1, '#8a3b3b');
  }
  /* 모자 */
  const hc = L.hatC || '#8a8f99', hcS = shade(hc, .72), hcL = shade(hc, 1.3);
  if (L.hat === 'turban') {
    F(hx - 8, ht - 2, 15, 3, hc); F(hx - 10, ht + 1, 19, 5, hc); F(hx - 7, ht - 1, 10, 1, hcL); F(hx - 9, ht + 3, 17, 1, hcS);
    F(hx - 13, ht + 2, 4, 5, hc); F(hx - 15, ht + 6, 3, 11, hcS); F(hx - 14, ht + 7, 1, 8, hc);
  } else if (L.hat === 'lord') {
    F(hx - 3, ht - 4, 6, 5, hair); F(hx - 6, ht - 7, 12, 5, gold); F(hx - 6, ht - 3, 12, 1, shade(gold, .75));
    F(hx - 1, ht - 6, 2, 2, '#e0473c'); F(hx - 5, ht - 9, 1, 2, gold); F(hx + 4, ht - 9, 1, 2, gold); F(hx - 4, ht - 6, 1, 2, '#fff2b8');
    F(hx - 11, ht - 4, 22, 1, gold); F(hx - 11, ht - 4, 1, 3, gold); F(hx + 10, ht - 4, 1, 3, gold);
  } else if (L.hat === 'scholar') {
    F(hx - 7, ht - 8, 13, 3, hc); F(hx - 8, ht - 5, 15, 7, hc); F(hx - 9, ht + 1, 17, 3, shade(hc, .9));
    F(hx - 5, ht - 7, 8, 1, mix(hc, '#ffffff', .5)); F(hx - 8, ht - 2, 15, 1, shade(hc, .85));
    F(hx - 12, ht + 1, 3, 3, hc); F(hx - 13, ht + 4, 2, 14, shade(hc, .88)); F(hx - 11, ht + 4, 1, 11, shade(hc, .8));
  }
  /* 앞쪽 팔 */
  if (robe) {
    F(hx + 8, s0 + 2, 6, 12, main); F(hx + 10, s0 + 12, 7, 9, main); F(hx + 11, s0 + 20, 7, 2, sub); F(hx + 9, s0 + 3, 1, 9, mainL);
    F(hx + 13, s0 + 22, 5, 4, skin);
  } else {
    F(hx + 9, s0 + 4, 5, 10, main); F(hx + 11, s0 + 13, 5, 5, main); F(hx + 13, s0 + 17, 5, 5, mainS); F(hx + 10, s0 + 5, 1, 8, mainL);
    F(hx + 12, s0 + 21, 6, 1, sub); F(hx + 13, s0 + 22, 5, 4, skin);
  }
  /* 무기 */
  ctx = weap.getContext('2d');
  const px = hx + 15, py = s0 + 24;
  if (L.weapon === 'glaive') {
    F(px - 1, py - 62, 2, 92, wood); for (let y = py - 58; y < py + 28; y += 6) F(px, y, 1, 2, shade(wood, .7));
    F(px + 1, py - 70, 5, 18, steel); F(px + 6, py - 66, 2, 12, steel); F(px + 8, py - 62, 1, 6, steelS); F(px + 1, py - 70, 1, 16, '#ffffff');
    F(px - 3, py - 56, 3, 4, steelS); F(px - 2, py - 52, 5, 2, gold); F(px - 2, py - 50, 2, 6, '#d33d33');
  } else if (L.weapon === 'sword') {
    F(px - 1, py - 32, 3, 30, steel); F(px - 1, py - 33, 2, 1, steel); F(px + 1, py - 30, 1, 28, steelS); F(px - 1, py - 31, 1, 28, '#ffffff');
    F(px - 4, py - 2, 9, 2, gold); F(px - 1, py, 3, 6, wood);
  } else if (L.weapon === 'fan') {
    F(px - 1, py - 4, 2, 9, wood);
    F(px - 4, py - 20, 12, 16, '#ffffff'); F(px - 2, py - 22, 8, 2, '#ffffff'); F(px - 5, py - 16, 1, 9, '#ffffff'); F(px + 8, py - 16, 1, 9, '#ffffff');
    for (let i = 0; i < 5; i++) F(px - 3 + i * 2 + 1, py - 19, 1, 14, '#c4d0de');
    F(px - 1, py - 5, 3, 2, '#5aa7d8');
  }
  return { body: outline(body), weap: outline(weap), pivot: [px, py] };
}
