// Episode 004 — The man who sold the Eiffel Tower (paper style)
function frame(svg, g, lt) { paperSetup(svg); return boil(svg, lt); }
function eiffel(g, x, y, s = 1, sway = 0) {
  const t = el('g', {}, g); tf(t, x, y, s, sway);
  pc(t, { d: 'M-230 0 Q-140 -220 -70 -430 L-46 -700 L-16 -1000 L0 -1090 L16 -1000 L46 -700 L70 -430 Q140 -220 230 0 L140 0 Q70 -170 0 -180 Q-70 -170 -140 0 Z', fill: '#9b7650' });
  pc(t, { x: -110, y: -450, width: 220, height: 34, fill: '#7d5d3e' }); pc(t, { x: -66, y: -720, width: 132, height: 28, fill: '#7d5d3e' });
  for (const [y0, y1, w0, w1] of [[-20, -420, 200, 80], [-450, -700, 62, 42], [-720, -990, 40, 14]]) {
    for (let k = 0; k < 4; k++) { const ya = lerp(y0, y1, k / 4), yb = lerp(y0, y1, (k + 1) / 4), wa = lerp(w0, w1, k / 4), wb = lerp(w0, w1, (k + 1) / 4);
      el('path', { d: `M${-wa} ${ya} L${wb} ${yb} M${wa} ${ya} L${-wb} ${yb}`, stroke: '#6d5034', 'stroke-width': 5, opacity: 0.7 }, t); }
  }
  return t;
}
function parisBg(g, top = '#f6c6a8', bottom = '#fbe3cf') {
  paperSky(g, top, bottom);
  const L = layer(g, true);
  [[60, 1060, 160, 260], [240, 1060, 140, 200], [820, 1060, 180, 240], [990, 1060, 150, 300]].forEach(([x, y, w, h]) => { pc(L, { x: x - w / 2, y: y - h, width: w, height: h, fill: '#d9b8a0' }); pc(L, { d: `M${x - w / 2 - 10} ${y - h} L${x} ${y - h - 60} L${x + w / 2 + 10} ${y - h} Z`, fill: '#5f6f8a' }); });
  pc(L, { x: -100, y: 1060, width: 1280, height: 1000, fill: '#c9b38f' });
}
function train(g, x, y, s, t) {
  const tr = el('g', {}, g); tf(tr, x, y, s);
  pc(tr, { x: -260, y: -230, width: 300, height: 170, rx: 10, fill: '#2f4858' }); pc(tr, { x: 40, y: -170, width: 220, height: 110, rx: 30, fill: '#2f4858' });
  pc(tr, { x: 180, y: -260, width: 50, height: 100, fill: PP.ink }); pc(tr, { x: -230, y: -260, width: 240, height: 30, rx: 8, fill: PP.red });
  pc(tr, { x: -220, y: -200, width: 90, height: 70, rx: 8, fill: '#f8e7b5' }); pc(tr, { x: -110, y: -200, width: 90, height: 70, rx: 8, fill: '#f8e7b5' });
  for (const wx of [-200, -60, 100, 210]) { pc(tr, { cx: wx, cy: -40, r: 44, fill: PP.red }); pc(tr, { cx: wx, cy: -40, r: 14, fill: PP.ink }); }
  for (let i = 0; i < 3; i++) { const ph = (t * 1.5 + i / 3) % 1; pc(tr, { cx: 205 - ph * 260, cy: -300 - ph * 160, r: 30 + ph * 50, fill: PP.white, opacity: 1 - ph }); }
  return tr;
}
function newspaper(g, x, y, s, rot, head) {
  const n = el('g', {}, g); tf(n, x, y, s, rot);
  pc(n, { x: -300, y: -220, width: 600, height: 440, fill: '#efe6d0' });
  const t = el('text', { x: 0, y: -140, 'font-family': 'Lucky', 'font-size': 58, fill: PP.ink, 'text-anchor': 'middle' }, n); t.textContent = head;
  pc(n, { x: -250, y: -100, width: 230, height: 170, fill: '#c9bfa8' });
  for (let i = 0; i < 6; i++) pc(n, { x: 10, y: -96 + i * 30, width: 240, height: 10, fill: '#a89f8a' });
  for (let i = 0; i < 3; i++) pc(n, { x: -250, y: 100 + i * 30, width: 500, height: 10, fill: '#a89f8a' });
  return n;
}
function signBoard(g, s, x, y, k, rot, bg = PP.red) { if (k <= 0) return; const t = tag(g, s, x, y, 84, bg, PP.white, rot); tf(t, x, y, k, rot + Math.sin(Date.now ? 0 : 0)); }

SCENES.hook = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); parisBg(bg);
  const L = layer(g);
  eiffel(L, 600, 1330, 0.88);
  const p = puppet(L, 'conman'); puppetPose(p, { x: 200, y: 1340, s: 1.05, mouth: 'grin', brow: 0.6, look: 1, armR: lt > c.word(0, 5) ? -140 : -20 });
  const sk = popIn(q, c.word(0, 5) - 0.1, 0.35);
  if (sk > 0) { const sg = el('g', {}, L); tf(sg, 640, 1000, sk, Math.sin(q * 3) * 6); el('path', { d: 'M-80 -120 L0 -180 L80 -120', stroke: PP.ink, 'stroke-width': 5, fill: 'none' }, sg); pc(sg, { x: -160, y: -120, width: 320, height: 130, rx: 10, fill: PP.red }); const t = el('text', { x: 0, y: -30, 'font-family': 'Lucky', 'font-size': 100, fill: PP.white, 'text-anchor': 'middle' }, sg); t.textContent = 'SOLD!'; }
  grainOverlay(g);
};

SCENES.paper = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); pc(bg, { x: -100, y: -100, width: 1280, height: 2120, fill: '#e9d3b5' });
  const B = layer(bg, true); for (let i = 0; i < 8; i++) pc(B, { x: -100 + i * 170, y: -100, width: 80, height: 2120, fill: '#e2c9a7' });
  const L = layer(g);
  const p = puppet(L, 'conman'); puppetPose(p, { x: 540, y: 1360, s: 1.2, look: Math.sin(q * 1.5),  brow: lt > c.word(0, 8) ? 0.9 : 0, mouth: lt > c.word(0, 8) ? 'grin' : 'flat', armL: 70, armR: -70 });
  newspaper(L, 540, 1270, 1.15, -2 + Math.sin(q * 2) * 1.5, 'TOWER TOO COSTLY?');
  tag(L, 'VICTOR LUSTIG', 540, 330 + 0 * (1 - popIn(q, 0)), 72, PP.navy, PP.white, -3);
  const ik = popIn(q, c.word(0, 8) - 0.1, 0.35);
  if (ik > 0) { const b = el('g', {}, L); tf(b, 790, 560, ik); pc(b, { cx: 0, cy: 0, r: 70, fill: PP.mustard }); pc(b, { x: -30, y: 60, width: 60, height: 40, rx: 8, fill: '#8a8f99' }); for (let i = 0; i < 8; i++) pc(b, { x: -6, y: -150, width: 12, height: 50, rx: 6, fill: PP.mustard, transform: `rotate(${i * 45})` }); }
  grainOverlay(g);
};

SCENES.meeting = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); pc(bg, { x: -100, y: -100, width: 1280, height: 2120, fill: '#8f3b3b' });
  const B = layer(bg, true); for (let i = 0; i < 9; i++) pc(B, { x: -60 + i * 140, y: -100, width: 26, height: 2120, fill: '#a04848' });
  const L = layer(g);
  [[150, 'dealer'], [360, 'dealer2'], [720, 'dealer'], [930, 'dealer2']].forEach(([x, k], i) => { const d = puppet(L, k); puppetPose(d, { x, y: 1330, s: 0.82, flip: x > 540, look: x > 540 ? -1 : 1, mouth: 'o', brow: 0.4, bob: Math.sin(q * 3 + i) * 4 }); });
  const p = puppet(L, 'conman'); puppetPose(p, { x: 540, y: 1250, s: 1.05, mouth: Math.sin(q * 12) > 0 ? 'o' : 'smile', brow: 0.4, armR: -110 + Math.sin(q * 4) * 15, armL: 20 });
  const T = layer(g, true); pc(T, { x: 0, y: 1180, width: 1080, height: 200, rx: 12, fill: '#5d3b24' }); pc(T, { x: -20, y: 1160, width: 1120, height: 40, rx: 10, fill: '#7a4f31' });
  const ok = popIn(q, c.word(0, 5) - 0.1);
  if (ok > 0) { const t = tag(L, '"GOVERNMENT OFFICIAL"', 540, 560, 64, PP.white, PP.ink, -3); tf(t, 540, 560, ok, -3); }
  const sk = (q - c.word(0, 10) + 0.05) / 0.2;
  if (sk > 0) { const st = el('g', {}, L); tf(st, 540, 330, 1 + 0.6 * (1 - clamp(sk)), -8); op(st, clamp(sk * 2)); pc(st, { x: -330, y: -90, width: 660, height: 180, rx: 14, fill: 'none', stroke: PP.mustard, 'stroke-width': 14 }); const t = el('text', { x: 0, y: 40, 'font-family': 'Lucky', 'font-size': 120, fill: PP.mustard, 'text-anchor': 'middle' }, st); t.textContent = 'TOP SECRET'; }
  grainOverlay(g);
};

SCENES.scrap = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); parisBg(bg, '#a7c7e7', '#d6e6f5');
  const L = layer(g);
  const tear = q > c.word(0, 5) - 0.1;
  eiffel(L, 540, 1300, 0.8, tear ? Math.sin(q * 9) * 2.5 : 0);
  if (tear) { const ang = Math.sin(q * 3) * 40; const wb = el('g', {}, L); tf(wb, 980, 120, 1, ang); el('path', { d: 'M0 0 L0 520', stroke: PP.ink, 'stroke-width': 8 }, wb); pc(wb, { cx: 0, cy: 580, r: 80, fill: PP.ink }); }
  [[180, 'dealer'], [900, 'dealer2']].forEach(([x, k]) => { const d = puppet(L, k); puppetPose(d, { x, y: 1380, s: 0.85, flip: x > 540, look: 0, mouth: 'grin', brow: 0.8, armL: 140, armR: -140 }); });
  const k = popIn(q, c.word(0, 13) - 0.1);
  if (k > 0) { const t = tag(L, '7,300 TONS OF IRON', 540, 300, 70, PP.mustard, PP.ink, -3); tf(t, 540, 300, k, -3); }
  grainOverlay(g);
};

SCENES.bribe = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); pc(bg, { x: -100, y: -100, width: 640, height: 2120, fill: '#c9dbe8' }); pc(bg, { x: 540, y: -100, width: 640, height: 2120, fill: '#e8e0c4' });
  const L = layer(g);
  const p = puppet(L, 'conman'); puppetPose(p, { x: 230, y: 1360, s: 1.1, look: 1, mouth: q > c.word(0, 10) ? 'grin' : 'smile', brow: 0.6, armR: -90 });
  const d = puppet(L, 'dealer2'); puppetPose(d, { x: 830, y: 1360, s: 1.1, flip: true, look: 1, mouth: 'grin', brow: 0.2, armR: -90 });
  const nk = popIn(q, c.word(0, 2) - 0.1);
  if (nk > 0) { const t = tag(L, 'ANDRÉ POISSON', 830, 470, 64, PP.sageDark, PP.white, 3); tf(t, 830, 470, nk, 3); }
  const pay = clamp((q - c.word(0, 10) + 0.1) / 0.6);
  for (let i = 0; i < 3; i++) bill(L, lerp(700, 380, easeInOut(pay)) + i * 14, 820 - i * 22 - Math.sin(pay * Math.PI) * 120, 'FRANCS', 0.7, -6 + i * 4);
  const bk = popIn(q, c.word(0, 13) - 0.1);
  if (bk > 0) { const t = tag(L, '+ A BRIBE', 540, 330, 96, PP.red, PP.white, -4); tf(t, 540, 330, bk, -4); }
  grainOverlay(g);
};

SCENES.flee = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); paperSky(bg, '#b9dcea', '#e4f1e1');
  const H = layer(bg, true); pc(H, { d: 'M-100 1000 Q200 860 500 980 Q800 860 1180 980 L1180 2100 L-100 2100 Z', fill: PP.sage });
  pc(H, { x: -100, y: 1250, width: 1280, height: 30, fill: '#6b4430' });
  for (let i = 0; i < 12; i++) pc(H, { x: -100 + i * 110 - (q * 400 % 110), y: 1240, width: 20, height: 60, fill: '#8a5a3c' });
  const L = layer(g);
  const x = lerp(330, 1350, clamp(q / 3.2));
  train(L, x, 1260, 1.35, q);
  const w = puppet(L, 'conman'); puppetPose(w, { x: x - 160, y: 930, s: 0.72, mouth: 'grin', armR: -150 + Math.sin(q * 12) * 20, brow: 0.6 });
  bill(w.prop, -90, -140, 'FRANCS', 0.45, -10);
  const ak = popIn(q, c.word(0, 6) - 0.1);
  if (ak > 0) { const t = tag(L, '→ AUSTRIA', 540, 400, 110, PP.navy, PP.white, -3); tf(t, 540, 400, ak, -3); }
  grainOverlay(g);
};

SCENES.shame = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); parisBg(bg, '#c7b8d9', '#e6def0');
  const L = layer(g);
  const st = el('g', {}, L); tf(st, 870, 1100); pc(st, { x: -170, y: -360, width: 340, height: 360, fill: '#dcd3c2' }); pc(st, { x: -60, y: -150, width: 120, height: 150, fill: PP.navy }); tag(st, 'POLICE', 0, -280, 54, PP.navy, PP.white, 0);
  const g1 = puppet(L, 'gendarme'); puppetPose(g1, { x: 900, y: 1340, s: 0.75, flip: true, look: 1, mouth: 'flat' });
  const d = puppet(L, 'dealer2'); puppetPose(d, { x: 360, y: 1380, s: 1.15, mouth: 'frown', brow: -1.5, armL: 150, armR: -150, look: 0 });
  pc(d.head, { cx: -40, cy: 20, r: 24, fill: PP.red, opacity: 0.55 }); pc(d.head, { cx: 40, cy: 20, r: 24, fill: PP.red, opacity: 0.55 });
  const k = popIn(q, c.word(0, 3) - 0.1);
  if (k > 0) { const t = tag(L, 'TOO EMBARRASSED', 540, 340, 84, PP.pinkDark, PP.white, -3); tf(t, 540, 340, k, -3); }
  grainOverlay(g);
};

SCENES.again = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); parisBg(bg);
  const L = layer(g);
  eiffel(L, 640, 1320, 0.8);
  const x = lerp(-250, 230, easeOut(q / 0.9));
  const p = puppet(L, 'conman'); puppetPose(p, { x, y: 1360, s: 1.1, walk: q < 0.9 ? 2 : 0, t: q, look: 1, mouth: 'grin', brow: 0.8, armR: q > 0.9 ? -130 : 0 });
  const sk = popIn(q, c.word(0, 9) - 0.15, 0.35);
  if (sk > 0) { const sg = el('g', {}, L); tf(sg, 680, 1010, sk, Math.sin(q * 3) * 5); pc(sg, { x: -220, y: -110, width: 440, height: 170, rx: 10, fill: PP.mustard }); const t = el('text', { x: 0, y: -30, 'font-family': 'Lucky', 'font-size': 76, fill: PP.ink, 'text-anchor': 'middle' }, sg); t.textContent = 'FOR SALE'; const t2 = el('text', { x: 0, y: 36, 'font-family': 'Fred', 'font-weight': 700, 'font-size': 46, fill: PP.ink, 'text-anchor': 'middle' }, sg); t2.textContent = '(AGAIN)'; }
  grainOverlay(g);
};

SCENES.escape = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); parisBg(bg, '#a7c7e7', '#d6e6f5');
  const L = layer(g);
  const run = q > c.word(0, 8) - 0.15;
  const lx = run ? 380 - (q - c.word(0, 8) + 0.15) * 900 : 380;
  const p = puppet(L, 'conman'); puppetPose(p, { x: lx, y: 1360, s: 1.05, flip: true, walk: run ? 4 : 0, t: q, look: 1, mouth: run ? 'grin' : 'o', brow: run ? 0.6 : -1.2 });
  if (run) speedLines(L, lx + 260, 1060, 200, 4, 5, 0.9);
  const pk = easeOut((q - c.word(0, 3) + 0.2) / 0.6);
  if (pk > 0) [0, 1].forEach(i => { const gd = puppet(L, 'gendarme'); puppetPose(gd, { x: lerp(1300 + i * 200, 720 + i * 220, pk), y: 1370, s: 0.95, flip: true, walk: 3, t: q + i * 0.2, look: 1, mouth: 'yell', brow: 1.4, armR: -140 }); });
  const wk = popIn(q, c.word(0, 8) - 0.05, 0.25);
  if (wk > 0) { const t = bigText(L, 'WHOOSH!', 380, 560, 130, PP.mustard, -8); tf(t, 380, 560, wk, -8); }
  grainOverlay(g);
};

SCENES.end = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); parisBg(bg, '#f6c6a8', '#fbe3cf');
  const L = layer(g);
  eiffel(L, 620, 1330, 0.85);
  const sg = el('g', {}, L); tf(sg, 660, 1000, 1, Math.sin(q * 3) * 6); el('path', { d: 'M-80 -120 L0 -180 L80 -120', stroke: PP.ink, 'stroke-width': 5, fill: 'none' }, sg); pc(sg, { x: -160, y: -120, width: 320, height: 130, rx: 10, fill: PP.red }); const t = el('text', { x: 0, y: -30, 'font-family': 'Lucky', 'font-size': 100, fill: PP.white, 'text-anchor': 'middle' }, sg); t.textContent = 'SOLD!';
  const p = puppet(L, 'conman'); puppetPose(p, { x: 220, y: 1350, s: 1.1, look: 1, mouth: 'grin', brow: 0.8, armR: -150, tilt: Math.sin(q * 2) * 3 });
  for (let i = 0; i < 4; i++) { const sp = el('g', {}, L); tf(sp, 160 + i * 250, 420 + (i % 2) * 140, 0.5 + 0.2 * Math.sin(q * 6 + i), q * 90); burst(sp, 0, 0, 60, PP.white, 4); }
  grainOverlay(g);
};
