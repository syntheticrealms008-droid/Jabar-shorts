// Episode 002 — The Pig War (1859). Paper-puppet style; time quantized to 12fps for stop-motion feel.
function frame(svg, g, lt) { paperSetup(svg); return boil(svg, lt); }
function rifle(g, x, y, s = 1, r = 0) { const f = el('g', {}, g); tf(f, x, y, s, r); pc(f, { d: 'M-60 -10 L220 -16 L220 0 L-20 10 L-70 34 L-90 22 Z', fill: PP.brown }); pc(f, { x: 40, y: -20, width: 200, height: 10, fill: PP.ink }); return f; }
function stamp(g, s, x, y, k, color = PP.red, rot = -10, size = 110) {
  if (k <= 0) return; const st = el('g', {}, g); tf(st, x, y, 1 + 0.6 * (1 - clamp(k)), rot); op(st, clamp(k * 2));
  const w = s.length * size * 0.62 + 70, h = size * 1.45;
  pc(st, { x: -w / 2, y: -h / 2, width: w, height: h, rx: 14, fill: 'none', stroke: color, 'stroke-width': 14 });
  const t = el('text', { x: 0, y: size * 0.36, 'font-family': 'Lucky', 'font-size': size, fill: color, 'text-anchor': 'middle' }, st); t.textContent = s;
}
function bunting(g, y, t) {
  const cols = [PP.red, PP.mustard, PP.blue, PP.white, PP.sage];
  el('path', { d: `M-50 ${y} Q540 ${y + 90} 1130 ${y}`, stroke: PP.brownDark, 'stroke-width': 5, fill: 'none' }, g);
  for (let i = 0; i < 14; i++) { const x = -20 + i * 82, yy = y + 90 * 4 * (x / 1080) * (1 - x / 1080) * 0.9 + 4;
    pc(g, { d: `M${x - 30} ${yy} L${x + 30} ${yy} L${x} ${yy + 60 + Math.sin(t * 6 + i) * 4} Z`, fill: cols[i % 5] }); }
}

SCENES.hook = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g);
  pc(bg, { x: -100, y: -100, width: 1280, height: 2120, fill: PP.cream });
  const rays = layer(bg, true);
  for (let i = 0; i < 12; i++) pc(rays, { d: 'M540 900 L640 -900 L440 -900 Z', fill: i % 2 ? '#f0d9a8' : '#ecc995', transform: `rotate(${i * 30} 540 900)` });
  const L = layer(g);
  const yk = popIn(q, 0.05);
  if (yk > 0) { const t = tag(L, '1859', 540, 300, 120, PP.navy, PP.white, -3); tf(t, 540, 300, yk, -3); }
  const ak = easeOut(q / 0.35);
  if (ak > 0) { usFlag(L, lerp(-300, 90, ak), 1000, 0.9, Math.sin(q * 5)); const p = puppet(L, 'usSoldier'); puppetPose(p, { x: lerp(-300, 240, ak), y: 1330, s: 1.2, mouth: q > c.word(0, 11) ? 'o' : 'flat', brow: q > c.word(0, 11) ? -1 : 1, look: 1 }); }
  const bk = easeOut((q - 0.15) / 0.35);
  if (bk > 0) { ukFlag(L, lerp(1300, 790, bk), 1000, 0.9, Math.sin(q * 5 + 1)); const p = puppet(L, 'brit'); puppetPose(p, { x: lerp(1300, 850, bk), y: 1330, s: 1.2, flip: true, mouth: q > c.word(0, 11) ? 'o' : 'flat', brow: q > c.word(0, 11) ? -1 : 1, look: 1 }); }
  const wk = popIn(q, c.word(0, 8) - 0.05, 0.3);
  if (wk > 0 && q < c.word(0, 11) - 0.05) { const b = el('g', {}, L); tf(b, 540, 700, wk, -6); burst(b, 0, 0, 170, PP.red, 12); bigText(b, 'WAR?!', 0, 40, 110, PP.white); }
  const pk = q - c.word(0, 11) + 0.15;
  if (pk > 0) { const p = pig(L); const drop = easeOutBack(pk / 0.4); pigPose(p, { x: 520, y: lerp(400, 1300, clamp(pk / 0.3)) , s: 0.9 * (0.7 + 0.3 * drop) }); bigText(L, '?!', 640, 900, 120, PP.mustard, 10); }
  grainOverlay(g);
};

SCENES.island = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); paperSky(bg); pcloud(layer(bg, true), 220, 320, 0.9);
  const W = layer(g, true); waves(W, 880, q);
  const L = layer(g);
  island(L, 540, 1060, 1.45);
  usFlag(L, 250, 960, 0.75, Math.sin(q * 5)); ukFlag(L, 700, 940, 0.75, Math.sin(q * 5 + 1));
  const m1 = popIn(q, c.word(0, 2) - 0.1), m2 = popIn(q, c.word(0, 4));
  if (m1 > 0) { const t = tag(L, 'MINE!', 290, 560, 80, PP.blue, PP.white, -6); tf(t, 290, 560, m1, -6); }
  if (m2 > 0) { const t = tag(L, 'NO, MINE!', 760, 470, 80, PP.redcoat, PP.white, 5); tf(t, 760, 470, m2, 5); }
  grainOverlay(g);
};

SCENES.potato = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); paperSky(bg, '#b9dcea', '#b9dcea');
  const B = layer(g, true);
  for (let i = 0; i < 9; i++) pc(B, { x: -40 + i * 130, y: 780, width: 90, height: 220, rx: 8, fill: i % 2 ? '#c9a777' : '#bd9a69' });
  pc(B, { x: -100, y: 980, width: 1280, height: 1100, fill: '#8f6a48' });
  for (let r = 0; r < 3; r++) pc(B, { x: -100, y: 1030 + r * 110, width: 1280, height: 30, fill: '#7a5a3c' });
  const L = layer(g);
  [[120, 1110, .9, 10], [330, 1220, 1, -8], [880, 1110, .9, 20], [160, 1330, 1.1, 5], [930, 1320, 1, -15]].forEach(([x, y, s, r]) => potato(L, x, y, s, r));
  for (const [x, y] of [[250, 1050], [820, 1040], [450, 1060]]) { const b = el('g', {}, L); tf(b, x, y); pc(b, { d: 'M-50 0 Q-60 -70 0 -80 Q60 -70 50 0 Z', fill: PP.green }); }
  const p = pig(L); const munch = Math.max(0, Math.sin(q * 10)) ;
  pigPose(p, { x: 660, y: 1290, s: 1.2, munch, bob: wobble(q, 2, 3) });
  potato(L, 830, 1170, 0.8, 30);
  const fk = easeOut((q - c.word(0, 3) + 0.3) / 0.4);
  if (fk > 0) { const f = puppet(L, 'farmer'); const angry = q > c.word(0, 8) - 0.1;
    puppetPose(f, { x: lerp(-250, 190, fk), y: 1360, s: 1.15, mouth: angry ? 'yell' : 'flat', brow: angry ? 1.5 : 0, look: 1, armL: angry ? 150 + wobble(q, 4, 15) : 0, armR: angry ? -150 - wobble(q, 4, 15) : 0 }); }
  const hk = popIn(q, c.word(0, 8) - 0.1);
  if (hk > 0) { const t = tag(L, 'HEY!!', 300, 520, 110, PP.terra, PP.white, -8); tf(t, 300, 520, hk, -8); }
  const ck = popIn(q, c.word(0, 11) - 0.1);
  if (ck > 0) { const t = tag(L, 'MY POTATOES', 560, 360, 70, PP.white, PP.ink, 4); tf(t, 560, 360, ck, 4); }
  grainOverlay(g);
};

SCENES.bang = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); pc(bg, { x: -100, y: -100, width: 1280, height: 2120, fill: '#e7b07a' });
  const L = layer(g);
  const f = puppet(L, 'farmer'); puppetPose(f, { x: 250, y: 1350, s: 1.15, mouth: 'flat', brow: 1.2, look: 1, armR: -80, armL: -60 });
  rifle(L, 380, 940, 1.1, -4);
  const bk = popIn(q, c.word(0, 2) - 0.05, 0.25);
  if (bk > 0) { const b = el('g', {}, L); tf(b, 760, 700, bk, 8); burst(b, 0, 0, 200, PP.mustard, 14); bigText(b, 'BANG!', 0, 45, 130, PP.red); }
  const ak = q - c.word(0, 2) - 0.25;
  if (ak > 0) { const A = el('g', {}, L); tf(A, 0, -ak * 260);
    wings(A, 790, 1060, 0.9, Math.sin(q * 18) * 12); const p = pig(A); pigPose(p, { x: 760, y: 1200, s: 0.62 }); halo(A, 840, 980, 0.9); }
  grainOverlay(g);
};

SCENES.offer = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g);
  pc(bg, { x: -100, y: -100, width: 640, height: 2120, fill: '#c9dbe8' }); pc(bg, { x: 540, y: -100, width: 640, height: 2120, fill: '#ecd3c9' });
  const L = layer(g);
  const f = puppet(L, 'farmer'); puppetPose(f, { x: 240, y: 1360, s: 1.15, mouth: 'smile', look: 1, armR: -110 });
  const tk = popIn(q, c.word(0, 2) - 0.1);
  if (tk > 0) bill(L, 300, 760, '$10', 0.95 * tk, -8);
  const ok = easeOut((q - c.word(0, 5) + 0.3) / 0.35);
  if (ok > 0) { const o = puppet(L, 'owner'); puppetPose(o, { x: lerp(1300, 840, ok), y: 1360, s: 1.15, flip: true, mouth: q > c.word(0, 8) ? 'grin' : 'frown', brow: 1.2, look: 1, armR: -110 }); }
  const hk = popIn(q, c.word(0, 8) - 0.1);
  if (hk > 0) bill(L, 780, 560, '$100', 1.2 * hk, 8);
  if (q > c.word(0, 8) + 0.2) bigText(L, 'NOPE', 780, 400, 90, PP.red, -4);
  grainOverlay(g);
};

SCENES.wanted = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); pc(bg, { x: -100, y: -100, width: 1280, height: 2120, fill: '#a5785a' });
  const B = layer(bg, true); for (let i = 0; i < 10; i++) pc(B, { x: -100, y: -100 + i * 220, width: 1280, height: 12, fill: '#8f6449' });
  const L = layer(g);
  const pk = popIn(q, 0, 0.35);
  const P = el('g', {}, L); tf(P, 470, 820, pk, -3);
  pc(P, { x: -300, y: -440, width: 600, height: 820, fill: '#efdcb2' });
  const t1 = el('text', { x: 0, y: -320, 'font-family': 'Lucky', 'font-size': 130, fill: PP.ink, 'text-anchor': 'middle' }, P); t1.textContent = 'WANTED';
  const face = puppet(P, 'farmer'); puppetPose(face, { x: 0, y: 330, s: 0.9, mouth: 'o', brow: -1 });
  pc(P, { x: -300, y: 120, width: 600, height: 260, fill: '#efdcb2' });
  const t2 = el('text', { x: 0, y: 220, 'font-family': 'Fred', 'font-weight': 700, 'font-size': 62, fill: PP.ink, 'text-anchor': 'middle' }, P); t2.textContent = 'FOR: ONE (1) PIG';
  const o = puppet(L, 'brit'); puppetPose(o, { x: 900, y: 1370, s: 1.0, flip: true, mouth: 'yell', brow: 1.4, armR: -120 + wobble(q, 3, 10) });
  stamp(L, 'ARREST HIM', 480, 1080, (q - c.word(0, 3) + 0.1) / 0.2);
  grainOverlay(g);
};

SCENES.army = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); paperSky(bg);
  const W = layer(g, true); waves(W, 1000, q);
  const Lnd = layer(g, true); pc(Lnd, { d: 'M-100 980 L560 960 Q600 1100 520 1300 L-100 1320 Z', fill: PP.sage }); pc(Lnd, { d: 'M-100 1300 L520 1290 L480 2100 L-100 2100 Z', fill: PP.sageDark });
  const L = layer(g);
  const ak = (q - c.word(0, 1) + 0.2);
  [0, 1, 2].forEach(i => { const k = clamp((ak - i * 0.15) / 1.1); if (k <= 0) return;
    const p = puppet(L, 'usSoldier'); puppetPose(p, { x: lerp(-250, 90 + i * 150, easeOut(k)), y: 1290 + i * 20, s: 0.85, walk: k < 1 ? 2.2 : 0, t: q, look: 1, mouth: 'flat', brow: 1 });
    if (i === 2) rifle(p.prop, 70, -160, 0.6, -40); });
  const sk = easeOut((q - c.word(0, 4) + 0.2) / 1.0);
  if (sk > 0) warship(L, lerp(1500, 850, sk), 1150, 0.62, q);
  const t1 = popIn(q, c.word(0, 1) - 0.1), t2 = popIn(q, c.word(0, 4) - 0.1);
  if (t1 > 0) { const t = tag(L, 'USA', 260, 520, 90, PP.blue, PP.white, -4); tf(t, 260, 520, t1, -4); }
  if (t2 > 0) { const t = tag(L, 'BRITAIN', 800, 420, 90, PP.redcoat, PP.white, 4); tf(t, 800, 420, t2, 4); }
  grainOverlay(g);
};

SCENES.standoff = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); paperSky(bg, '#9fcde3', '#9fcde3');
  const W = layer(g, true); waves(W, 560, q);
  const L = layer(g);
  const shk = q - c.word(0, 8) + 0.3;
  for (let i = 0; i < 5; i++) { const k = easeOut((shk - i * 0.08) / 0.5); if (k > 0) warship(L, 130 + i * 205, lerp(300, 760, k) - (i % 2) * 40, 0.3, q + i); }
  const Lnd = layer(g, true); pc(Lnd, { d: 'M-100 1000 Q540 940 1180 1010 L1180 2100 L-100 2100 Z', fill: PP.sage });
  const L2 = layer(g);
  const ck = q - c.word(0, 5) + 0.2;
  for (let i = 0; i < 5; i++) { const k = popIn(ck, i * 0.08, 0.3); if (k > 0) cannon(L2, 120 + i * 210, 1130, 0.75 * k); }
  const sk = q - c.word(0, 1) + 0.2;
  for (let i = 0; i < 6; i++) { const k = popIn(sk, i * 0.06, 0.3); if (k > 0) { const p = puppet(L2, 'usSoldier'); puppetPose(p, { x: 90 + i * 180, y: 1360, s: 0.55 * k, look: 0, mouth: 'flat', brow: 1 }); } }
  const a = popIn(q, c.word(0, 1) - 0.05), b = popIn(q, c.word(0, 5) - 0.05), d = popIn(q, c.word(0, 8) - 0.05);
  if (a > 0) { const t = tag(L2, '400 SOLDIERS', 290, 950, 62, PP.blue, PP.white, -3); tf(t, 290, 950, a, -3); }
  if (b > 0) { const t = tag(L2, '14 CANNONS', 790, 950, 62, PP.ink, PP.white, 3); tf(t, 790, 950, b, 3); }
  if (d > 0) { const t = tag(L2, '5 WARSHIPS', 540, 330, 80, PP.redcoat, PP.white, -2); tf(t, 540, 330, d, -2); }
  grainOverlay(g);
};

SCENES.admiral = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); paperSky(bg, '#9fcde3', '#9fcde3');
  const W = layer(g, true); waves(W, 900, q);
  const D = layer(g, true); pc(D, { x: -100, y: 1080, width: 1280, height: 1000, fill: '#a8774f' });
  for (let i = 0; i < 6; i++) pc(D, { x: -100, y: 1100 + i * 70, width: 1280, height: 8, fill: '#8a5e3c' });
  pc(D, { x: -100, y: 1040, width: 1280, height: 50, fill: PP.brownDark });
  const L = layer(g);
  cannon(L, 860, 1210, 0.95, true);
  const no = q > c.word(0, 4) - 0.1;
  const p = puppet(L, 'admiral');
  puppetPose(p, { x: 370, y: 1370, s: 1.3, mouth: no ? 'frown' : 'flat', brow: no ? 1.2 : 0, tilt: no && q < c.word(0, 7) ? Math.sin(q * 16) * 5 : 0, armL: no ? 120 : 0, armR: no ? -120 : 0 });
  const nk = popIn(q, c.word(0, 4) - 0.05);
  if (nk > 0 && q < c.word(0, 7)) { const t = tag(L, 'NOPE.', 720, 820, 100, PP.white, PP.ink, 6); tf(t, 720, 820, nk, 6); }
  const qk = popIn(q, c.word(0, 7) - 0.1, 0.35);
  if (qk > 0) { const Q = el('g', {}, L); tf(Q, 540, 470, qk, -2);
    pc(Q, { x: -470, y: -230, width: 940, height: 440, rx: 12, fill: PP.white });
    const lines = ['“...A WAR OVER', 'A SQUABBLE', 'ABOUT A PIG.”'];
    lines.forEach((s, i) => { const t = el('text', { x: 0, y: -110 + i * 100, 'font-family': 'Lucky', 'font-size': 86, fill: i === 2 ? PP.red : PP.ink, 'text-anchor': 'middle' }, Q); t.textContent = s; });
    const a = el('text', { x: 0, y: 180, 'font-family': 'Fred', 'font-weight': 700, 'font-size': 40, fill: '#6b5d52', 'text-anchor': 'middle' }, Q); a.textContent = '— REAR ADMIRAL R. L. BAYNES'; }
  grainOverlay(g);
};

SCENES.camp = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); paperSky(bg, '#f2c58f', '#f6dcb3');
  const B = layer(g, true); pc(B, { d: 'M-100 960 Q540 900 1180 970 L1180 2100 L-100 2100 Z', fill: PP.sage });
  tent(B, 140, 1050, 0.9, '#dfe8f2'); tent(B, 940, 1050, 0.9, '#f2dfdc');
  const L = layer(g);
  usFlag(L, 60, 1000, 0.55, Math.sin(q * 4)); ukFlag(L, 1000, 1000, 0.55, Math.sin(q * 4 + 1));
  const party = q > c.word(0, 13) - 0.1;
  if (party) bunting(L, 760, q);
  // campfire
  const F = el('g', {}, L); tf(F, 540, 1310);
  pc(F, { x: -80, y: -20, width: 160, height: 26, rx: 10, fill: PP.brown, transform: 'rotate(12)' }); pc(F, { x: -80, y: -20, width: 160, height: 26, rx: 10, fill: PP.brownDark, transform: 'rotate(-12)' });
  const fl = 1 + 0.15 * Math.sin(q * 20);
  pc(F, { d: `M-50 -20 Q-60 ${-120 * fl} 0 ${-190 * fl} Q60 ${-120 * fl} 50 -20 Z`, fill: PP.terra }); pc(F, { d: `M-26 -20 Q-30 ${-80 * fl} 0 ${-120 * fl} Q30 ${-80 * fl} 26 -20 Z`, fill: PP.mustard });
  [['usSoldier', 280, 0], ['brit', 800, 1], ['usSoldier', 150, 2], ['brit', 930, 3]].forEach(([k, x, i]) => {
    const p = puppet(L, k); const dance = party ? Math.abs(Math.sin(q * 6 + i)) * 40 : 0;
    puppetPose(p, { x, y: 1370 - (i > 1 ? -20 : 0) - dance, s: i > 1 ? 0.75 : 0.95, flip: x > 540, mouth: party ? 'grin' : 'smile', look: 1, armL: party ? 140 + Math.sin(q * 6 + i) * 25 : 10, armR: party ? -140 - Math.sin(q * 6 + i) * 25 : -10 });
    if (party) { const h = el('g', {}, p.hat); pc(h, { d: 'M-36 -70 L0 -190 L36 -70 Z', fill: [PP.mustard, PP.pink, PP.sage, PP.terra][i] }); pc(h, { cx: 0, cy: -190, r: 12, fill: PP.white }); }
  });
  const yk = popIn(q, c.word(0, 9) - 0.1);
  if (yk > 0) { const C = el('g', {}, L); tf(C, 540, 360, yk, -3);
    pc(C, { x: -190, y: -150, width: 380, height: 300, rx: 16, fill: PP.white }); pc(C, { x: -190, y: -150, width: 380, height: 80, rx: 16, fill: PP.red });
    const n = Math.min(12, Math.max(1, Math.floor((q - c.word(0, 9) + 0.1) * 9) + 1));
    const t = el('text', { x: 0, y: 80, 'font-family': 'Lucky', 'font-size': 150, fill: PP.ink, 'text-anchor': 'middle' }, C); t.textContent = n;
    const t2 = el('text', { x: 0, y: -92, 'font-family': 'Fred', 'font-weight': 700, 'font-size': 48, fill: PP.white, 'text-anchor': 'middle' }, C); t2.textContent = 'YEARS'; }
  grainOverlay(g);
};

SCENES.kaiser = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); pc(bg, { x: -100, y: -100, width: 1280, height: 2120, fill: '#d8c7a6' });
  const B = layer(bg, true); for (let i = 0; i < 8; i++) pc(B, { x: -100 + i * 160, y: -100, width: 70, height: 2120, fill: '#cdb999' });
  const L = layer(g);
  const yk = popIn(q, c.word(0, 1) - 0.1);
  if (yk > 0) { const t = tag(L, '1872', 540, 260, 110, PP.navy, PP.white, 3); tf(t, 540, 260, yk, 3); }
  const kk = easeOut((q - c.word(0, 2) + 0.4) / 0.5);
  const k = puppet(L, 'kaiser');
  const slam = q > c.word(0, 5) - 0.1, sk = clamp((q - c.word(0, 5) + 0.1) / 0.15);
  puppetPose(k, { x: 540, y: lerp(1650, 1200, kk), s: 1.25, mouth: slam ? 'grin' : 'flat', brow: 0.8, armR: slam ? lerp(-150, -60, sk) : -150 });
  const desk = layer(g); pc(desk, { x: 60, y: 1060, width: 960, height: 260, rx: 10, fill: PP.brown }); pc(desk, { x: 40, y: 1040, width: 1000, height: 40, rx: 8, fill: PP.brownDark });
  const doc = el('g', {}, desk); tf(doc, 600, 1000, 1, -4); pc(doc, { x: -200, y: -120, width: 400, height: 260, fill: PP.white });
  island(doc, 0, 10, 0.45);
  stamp(desk, 'USA', 640, 970, (q - c.word(0, 5) + 0.05) / 0.15, PP.blue, -14, 100);
  const ak = popIn(q, c.word(0, 7) - 0.1);
  if (ak > 0) { const t = tag(L, 'ISLAND → USA', 540, 520, 80, PP.blue, PP.white, -3); tf(t, 540, 520, ak, -3); }
  grainOverlay(g);
};

SCENES.end = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); paperSky(bg, '#f5d0d6', '#fbe8ea');
  const Cl = layer(g, true); pcloud(Cl, 200, 420, 1.1); pcloud(Cl, 880, 300, 0.8); pcloud(Cl, 820, 760, 0.7);
  const L = layer(g);
  const bob = Math.sin(q * 3) * 16;
  const cl = el('g', {}, L); tf(cl, 540, 1240 + bob, 2.2); pc(cl, { d: 'M-110 20 Q-130 -30 -70 -34 Q-50 -90 10 -70 Q60 -100 90 -40 Q140 -30 120 20 Z', fill: PP.white });
  wings(L, 560, 1050 + bob, 1.1, Math.sin(q * 14) * 14);
  const p = pig(L); pigPose(p, { x: 520, y: 1210 + bob, s: 0.95 });
  halo(L, 640, 920 + bob, 1.1);
  const a = popIn(q, c.word(0, 2) - 0.1);
  if (a > 0) { const t = tag(L, 'CASUALTIES: 1', 540, 400, 96, PP.ink, PP.white, -2); tf(t, 540, 400, a, -2); }
  const b = popIn(q, c.word(0, 8) - 0.05);
  if (b > 0) { const t = tag(L, '(THE PIG)', 540, 570, 80, PP.pinkDark, PP.white, 3); tf(t, 540, 570, b, 3); }
  grainOverlay(g);
};
