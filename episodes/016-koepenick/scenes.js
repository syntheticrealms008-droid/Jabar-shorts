// Episode 016 — The Captain of Köpenick, 1906 (paper style)
function frame(svg, g, lt) { paperSetup(svg); return boil(svg, lt); }
function street(g, top = '#cfd8e0', bot = '#eef1f2') { const bg = el('g', {}, g); paperSky(bg, top, bot); const R = layer(bg, true);
  [[20, '#c9a870', 520], [370, '#b98a6a', 620], [740, '#c9b98a', 480]].forEach(([x, col, h]) => { pc(R, { x, y: 1240 - h, width: 320, height: h, fill: col });
    pc(R, { d: `M${x - 10} ${1240 - h} L${x + 160} ${1240 - h - 120} L${x + 330} ${1240 - h} Z`, fill: '#7a4a3a' });
    for (let i = 0; i < 3; i++) for (let j = 0; j < Math.floor(h / 190); j++) pc(R, { x: x + 36 + i * 96, y: 1240 - h + 40 + j * 150, width: 50, height: 84, rx: 4, fill: '#f1e3c0' }); });
  pc(R, { x: -100, y: 1240, width: 1280, height: 800, fill: '#a99a82' }); return layer(g); }
function rifle(g, x, y, s = 1) { const r = el('g', {}, g); tf(r, x, y, s); pc(r, { x: -8, y: -170, width: 16, height: 190, rx: 6, fill: '#5a4a3a' }); pc(r, { x: -4, y: -200, width: 8, height: 40, fill: '#8a8a94' }); return r; }
function marks(g, x, y, s = 1, t = 0) { const m = el('g', {}, g); tf(m, x, y + Math.sin(t * 3 + x) * 6, s); pc(m, { x: -70, y: -40, width: 140, height: 80, rx: 8, fill: '#8fb996' }); pc(m, { x: -58, y: -28, width: 116, height: 56, rx: 4, fill: 'none', stroke: '#5a8a66', 'stroke-width': 4 }); pc(m, { cx: 0, cy: 0, r: 20, fill: '#5a8a66' }); return m; }

SCENES.hook = (g, lt, c, svg) => { const q = frame(svg, g, lt); const L = street(g);
  const v = puppet(L, 'dealer'); puppetPose(v, { x: 270, y: 1620, s: 1.0, mouth: 'smile', armR: -20, look: 1, bob: wobble(q, 2, 3) });
  const o = puppet(L, 'gendarme'); puppetPose(o, { x: 800, y: 1620, s: 1.05, flip: true, mouth: 'smug', armL: -40, look: -1, brow: 0.5 });
  const k = popIn(q, c.word(0, 10)); if (k > 0) { const t = bigText(L, 'USED UNIFORM', 540, 520, 118, PP.mustard, -4); tf(t, 540, 520, k, -4); } grainOverlay(g); };
SCENES.soldiers = (g, lt, c, svg) => { const q = frame(svg, g, lt); const L = street(g);
  const cap = puppet(L, 'gendarme'); puppetPose(cap, { x: 300, y: 1640, s: 1.1, mouth: 'yell', armR: -120, brow: -0.6, look: 1, bob: wobble(q, 4, 3) });
  const hold = c.word(0, 8); for (let i = 0; i < 3; i++) { const sx = 640 + i * 150, sm = q > hold ? 0 : 1; const p = puppet(L, 'usSoldier'); puppetPose(p, { x: sx + (q > hold ? -(q - hold) * 20 : 0), y: 1640 - i * 10, s: 0.82, flip: true, walk: q > hold ? q * 8 : 0, mouth: sm ? 'o' : 'flat', look: -1, bob: wobble(q + i, 3, 2) }); rifle(L, sx - 70, 1520 - i * 10, 0.8); }
  const k = popIn(q, c.word(0, 4)); if (k > 0) { const t = bigText(L, 'FOLLOW ME!', 540, 520, 130, PP.red, -4); tf(t, 540, 520, k, -4); } grainOverlay(g); };
SCENES.hall = (g, lt, c, svg) => { const q = frame(svg, g, lt); const bg = el('g', {}, g); pc(bg, { x: -100, y: -100, width: 1280, height: 2120, fill: '#d8c8a0' }); const R = layer(bg, true);
  pc(R, { x: 100, y: 280, width: 880, height: 1000, fill: '#c9b98a' }); pc(R, { d: 'M80 280 L540 90 L1000 280 Z', fill: '#7a4a3a' }); pc(R, { cx: 540, cy: 380, r: 60, fill: PP.cream }); pc(R, { d: 'M540 380 L540 346 M540 380 L566 392', stroke: PP.ink, 'stroke-width': 8, 'stroke-linecap': 'round' });
  for (let i = 0; i < 3; i++) pc(R, { x: 190 + i * 270, y: 560, width: 140, height: 220, rx: 8, fill: '#f1e3c0' }); pc(R, { x: 440, y: 860, width: 200, height: 420, rx: 10, fill: '#6a4a3a' });
  pc(R, { x: -100, y: 1280, width: 1280, height: 800, fill: '#a99a82' }); const L = layer(g);
  const arrest = c.word(0, 7); const m = puppet(L, 'owner'); puppetPose(m, { x: 800, y: 1660, s: 1.0, flip: true, mouth: q > arrest ? 'o' : 'flat', armL: q > arrest ? -150 : 0, armR: q > arrest ? -150 : 0, brow: q > arrest ? 1 : 0, look: -1 });
  const cap = puppet(L, 'gendarme'); puppetPose(cap, { x: 300, y: 1660, s: 1.1, mouth: 'smug', armR: -80, look: 1, brow: 0.3 });
  for (let i = 0; i < 2; i++) { const p = puppet(L, 'usSoldier'); puppetPose(p, { x: 120 + i * 160, y: 1780, s: 0.7, mouth: 'flat', look: 1 }); }
  const k = popIn(q, c.word(0, 3)); if (k > 0) { const t = bigText(L, 'TOWN HALL SEIZED', 540, 1000, 96, PP.white, 3); tf(t, 540, 1000, k, 3); } grainOverlay(g); };
SCENES.money = (g, lt, c, svg) => { const q = frame(svg, g, lt); const L = street(g, '#e8dca8', '#f6efd0');
  const cap = puppet(L, 'gendarme'); puppetPose(cap, { x: 360, y: 1640, s: 1.1, walk: q * 6, mouth: 'grin', armR: -30, look: 1, bob: wobble(q, 4, 3) });
  const k = popIn(q, c.word(0, 4)); for (let i = 0; i < 6; i++) { const a = popIn(q, c.word(0, 4) + i * 0.05); if (a > 0) marks(L, 640 + (i % 3) * 150, 1480 - Math.floor(i / 3) * 90, 1.0 * a, q + i); }
  if (k > 0) { const t = bigText(L, '4,000 MARKS', 540, 520, 120, PP.mustard, -4); tf(t, 540, 520, k, -4); } grainOverlay(g); };
SCENES.end = (g, lt, c, svg) => { const q = frame(svg, g, lt); const bg = el('g', {}, g); paperSky(bg, '#e6d6e8', '#f8f0f6'); const R = layer(bg, true); pc(R, { x: -100, y: 1300, width: 1280, height: 800, fill: '#a99a82' }); const L = layer(g);
  const kz = puppet(L, 'kaiser'); puppetPose(kz, { x: 760, y: 1660, s: 1.1, flip: true, mouth: q > c.word(0, 8) ? 'grin' : 'smug', armL: -60, look: -1 });
  const v = puppet(L, 'dealer'); puppetPose(v, { x: 300, y: 1660, s: 1.0, mouth: 'smile', armR: q > c.word(0, 8) ? -130 + Math.sin(q * 6) * 20 : 0, look: 1, tilt: wobble(q, 1.5, 2) });
  const k = popIn(q, c.word(0, 8)); if (k > 0) { const t = bigText(L, 'PARDONED', 540, 520, 130, PP.mustard, -4); tf(t, 540, 520, k, -4); } grainOverlay(g); };
