// Episode 014 — The Great Hanoi Rat Hunt, 1902 (paper style)
function frame(svg, g, lt) { paperSetup(svg); return boil(svg, lt); }
function rat(g, x, y, s = 1, tail = true, flip = false, t = 0) { const r = el('g', {}, g); tf(r, x, y + Math.abs(Math.sin(t * 8 + x)) * -8, flip ? -s : s, 0, s);
  if (tail) pc(r, { d: 'M-70 -20 Q-130 -30 -150 -80', stroke: '#e6a5a5', 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round' });
  pc(r, { rx: 80, ry: 50, cx: 0, cy: -50, fill: '#8a8a94' }); pc(r, { cx: 70, cy: -60, rx: 44, ry: 34, fill: '#9a9aa6' }); pc(r, { cx: 40, cy: -96, r: 18, fill: '#e6a5a5' }); pc(r, { cx: 100, cy: -60, r: 8, fill: '#e6a5a5' }); pc(r, { cx: 84, cy: -72, r: 6, fill: PP.ink }); return r; }
function hanoi(g) { const bg = el('g', {}, g); paperSky(bg, '#f1d9a8', '#fbeccc'); const R = layer(bg, true);
  [[40, '#e0b84a', 560], [380, '#d99a6a', 480], [720, '#c9c27a', 600]].forEach(([x, col, h]) => { pc(R, { x, y: 1260 - h, width: 330, height: h, fill: col }); for (let i = 0; i < 3; i++) for (let j = 0; j < Math.floor(h / 180); j++) { pc(R, { x: x + 36 + i * 100, y: 1260 - h + 50 + j * 150, width: 50, height: 90, fill: '#5a7a6a' }); pc(R, { x: x + 20 + i * 100, y: 1260 - h + 50 + j * 150, width: 14, height: 90, fill: '#3a5a4a' }); } });
  pc(R, { x: -100, y: 1260, width: 1280, height: 800, fill: '#b99a6a' }); return layer(g); }

SCENES.hook = (g, lt, c, svg) => { const q = frame(svg, g, lt); const L = hanoi(g);
  for (let i = 0; i < 7; i++) rat(L, ((q * 140 + i * 190) % 1500) - 150, 1450 + (i % 3) * 70, 0.6, true, false, q + i);
  const p = puppet(L, 'gendarme'); puppetPose(p, { x: 220, y: 1560, s: 1.0, mouth: 'o', armR: -140, brow: 1, look: 1 });
  const k = popIn(q, c.word(0, 8) - 0.1); if (k > 0) { const t = bigText(L, 'RAT PROBLEM', 640, 560, 130, PP.mustard, -4); tf(t, 640, 560, k, -4); } grainOverlay(g); };
SCENES.bounty = (g, lt, c, svg) => { const q = frame(svg, g, lt); const L = hanoi(g);
  const p = puppet(L, 'gendarme'); puppetPose(p, { x: 260, y: 1560, s: 1.05, mouth: 'smile', armR: -70, look: 1 }); const d = puppet(L, 'dealer'); puppetPose(d, { x: 820, y: 1560, s: 1.05, flip: true, mouth: 'grin', armR: -100, look: -1 });
  const k = popIn(q, c.word(0, 4)); if (k > 0) { for (let i = 0; i < 4; i++) pc(L, { cx: 520 + i * 18, cy: 1330 - i * 14, rx: 34, ry: 12, fill: PP.brass }); const b = bigText(L, 'REWARD', 540, 560, 130, PP.mustard, -4); tf(b, 540, 560, k, -4); }
  const t = popIn(q, c.word(0, 8)); if (t > 0) { const e = el('g', {}, L); tf(e, 540, 900, t, 3); pc(e, { d: 'M-20 0 Q-100 -40 -140 20', stroke: '#e6a5a5', 'stroke-width': 18, fill: 'none', 'stroke-linecap': 'round' }); const l = bigText(L, 'PER TAIL', 640, 900, 84, PP.white, 3); } grainOverlay(g); };
SCENES.tails = (g, lt, c, svg) => { const q = frame(svg, g, lt); const L = hanoi(g);
  const cut = c.word(0, 11); for (let i = 0; i < 5; i++) rat(L, 130 + i * 190, 1420 + (i % 2) * 90, 0.62, q < cut, i % 2 === 1, q + i);
  const p = puppet(L, 'dealer2'); puppetPose(p, { x: 540, y: 1700, s: 0.9, mouth: q > cut ? 'grin' : 'smile', armR: q > cut ? -120 : -30, look: 1 });
  const n = popIn(q, c.word(0, 6)); if (n > 0) { const b = bigText(L, 'NO TAILS?!', 540, 520, 130, PP.red, -4); tf(b, 540, 520, n, -4); }
  const r = popIn(q, c.word(0, 17)); if (r > 0) { const b = bigText(L, 'LET THEM GO', 540, 760, 100, PP.white, 3); tf(b, 540, 760, r, 3); } grainOverlay(g); };
SCENES.farms = (g, lt, c, svg) => { const q = frame(svg, g, lt); const bg = el('g', {}, g); paperSky(bg, '#d9e8c8', '#f2f6e6'); const R = layer(bg, true); pc(R, { x: -100, y: 1100, width: 1280, height: 1000, fill: '#8aa86a' }); const L = layer(g);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { pc(L, { x: 80 + i * 250, y: 1000 + r * 330, width: 220, height: 220, rx: 10, fill: '#c9a870' }); pc(L, { x: 96 + i * 250, y: 1016 + r * 330, width: 188, height: 188, rx: 6, fill: '#f1e3c0' }); rat(L, 190 + i * 250, 1170 + r * 330, 0.32, true, i % 2 === 0, q + i + r); for (let k = 0; k < 4; k++) pc(L, { x: 120 + i * 250 + k * 44, y: 1016 + r * 330, width: 6, height: 188, fill: '#8a6a40' }); }
  const p = puppet(L, 'dealer'); puppetPose(p, { x: 540, y: 1840, s: 0.8, mouth: 'smug', armR: -60, look: 0 });
  const k = popIn(q, c.word(0, 3)); if (k > 0) { const b = bigText(L, 'RAT FARMS', 540, 560, 140, PP.mustard, -4); tf(b, 540, 560, k, -4); } grainOverlay(g); };
SCENES.end = (g, lt, c, svg) => { const q = frame(svg, g, lt); const L = hanoi(g);
  for (let i = 0; i < 12; i++) rat(L, ((q * 90 + i * 130) % 1400) - 100, 1380 + (i % 4) * 60, 0.45, true, false, q + i);
  const p = puppet(L, 'gendarme'); puppetPose(p, { x: 540, y: 1700, s: 0.95, mouth: 'frown', armR: -20, brow: -1, look: 0, tilt: wobble(q, 1.2, 3) });
  const k = popIn(q, c.word(0, 9)); if (k > 0) { const b = bigText(L, 'THE COBRA EFFECT', 540, 520, 118, PP.mustard, -4); tf(b, 540, 520, k, -4); } grainOverlay(g); };
