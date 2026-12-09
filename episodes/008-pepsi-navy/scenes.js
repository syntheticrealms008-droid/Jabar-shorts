// Episode 008 — Pepsi gets paid in Soviet submarines (paper style, generic soda can, no brand logos)
function frame(svg, g, lt) { paperSetup(svg); return boil(svg, lt); }
function can(g, x, y, s = 1, r = 0) { const c = el('g', {}, g); tf(c, x, y, s, r); pc(c, { x: -40, y: -120, width: 80, height: 130, rx: 14, fill: PP.blue }); pc(c, { x: -40, y: -84, width: 80, height: 46, fill: PP.red });
  pc(c, { d: 'M-40 -62 Q0 -84 40 -62 L40 -50 Q0 -72 -40 -50Z', fill: PP.white }); pc(c, { x: -34, y: -128, width: 68, height: 12, rx: 5, fill: '#c9ced6' }); return c; }
function bottle(g, x, y, s = 1, r = 0) { const b = el('g', {}, g); tf(b, x, y, s, r); pc(b, { d: 'M-26 0 L-26 -130 Q-26 -170 -10 -190 L-10 -250 L10 -250 L10 -190 Q26 -170 26 -130 L26 0 Z', fill: '#cfe6ee' }); pc(b, { x: -12, y: -262, width: 24, height: 20, rx: 4, fill: PP.red }); pc(b, { x: -26, y: -120, width: 52, height: 60, fill: PP.white }); return b; }
function sub(g, x, y, s = 1, rock = 0) { const u = el('g', {}, g); tf(u, x, y, s, rock); pc(u, { d: 'M-210 0 L-262 -40 L-262 40 Z', fill: '#586874' });
  pc(u, { d: 'M-210 0 Q-210 -70 -120 -74 L130 -74 Q220 -70 220 0 Q220 66 130 70 L-120 70 Q-210 66 -210 0Z', fill: '#6f808c' }); pc(u, { x: -40, y: -134, width: 110, height: 70, rx: 18, fill: '#586874' });
  pc(u, { x: 22, y: -196, width: 12, height: 70, fill: '#3a4650' }); pc(u, { x: 22, y: -196, width: 46, height: 12, fill: '#3a4650' });
  for (let i = 0; i < 3; i++) { pc(u, { cx: -120 + i * 90, cy: 0, r: 24, fill: '#3a4650' }); pc(u, { cx: -120 + i * 90, cy: 0, r: 17, fill: PP.sky }); } return u; }
function modernShip(g, x, y, s = 1, rock = 0) { const u = el('g', {}, g); tf(u, x, y, s, rock);
  pc(u, { d: 'M-260 -20 L260 -20 L220 50 L-220 50 Z', fill: '#7d8a94' }); pc(u, { x: -130, y: -110, width: 200, height: 90, rx: 8, fill: '#9aa6b0' }); pc(u, { x: -60, y: -170, width: 90, height: 64, rx: 8, fill: '#b4bec6' });
  pc(u, { x: 90, y: -90, width: 40, height: 70, fill: '#586874' }); pc(u, { x: 170, y: -62, width: 80, height: 14, fill: '#3a4650' }); pc(u, { x: -180, y: -50, width: 60, height: 14, fill: '#3a4650' }); pc(u, { x: -22, y: -230, width: 8, height: 64, fill: '#3a4650' });
  for (let i = 0; i < 4; i++) pc(u, { cx: -100 + i * 50, cy: -70, r: 9, fill: PP.sky }); return u; }
function seaBg(g, q, sky = [PP.sky, '#d9eef6']) { const bg = el('g', {}, g); paperSky(bg, sky[0], sky[1]); const R = layer(bg, true); waves(R, 1180, q); return layer(g); }

SCENES.hook = (g, lt, c, svg) => {
  const q = frame(svg, g, lt); const L = seaBg(g, q);
  const u = sub(L, 540, 1190, 1.5, Math.sin(q * 1.6) * 2); can(L, 580, 960, 1.3, -6);
  const a = puppet(L, 'exec'); puppetPose(a, { x: 170, y: 1500, s: 1.0, mouth: 'o', armR: -150, brow: 0.4, look: 1 });
  const b = puppet(L, 'dealer'); puppetPose(b, { x: 910, y: 1500, s: 1.0, flip: true, mouth: 'grin', armR: -150, look: -1 });
  const k = popIn(q, c.word(0, 6) - 0.1); if (k > 0) { const t = bigText(L, 'SUBMARINES?!', 540, 520, 118, PP.mustard, -4); tf(t, 540, 520, k, -4); }
  grainOverlay(g);
};

SCENES.money = (g, lt, c, svg) => {
  const q = frame(svg, g, lt); const bg = el('g', {}, g); paperSky(bg, '#f1d9a8', '#f6e8c8'); const R = layer(bg, true); pc(R, { x: -100, y: 1250, width: 1280, height: 800, fill: '#d9bd86' }); const L = layer(g);
  const a = puppet(L, 'exec'); puppetPose(a, { x: 220, y: 1500, s: 1.0, mouth: lt > c.word(0, 6) ? 'smile' : 'frown', armR: -40, look: 1, brow: 0.2 });
  const b = puppet(L, 'dealer'); puppetPose(b, { x: 860, y: 1500, s: 1.0, flip: true, mouth: 'flat', armR: -40, look: -1 });
  const k1 = popIn(q, c.word(0, 1)); if (k1 > 0) { bill(L, 600, 840, 'RUBLES', 1.4 * k1, -6); }
  const x = popIn(q, c.word(0, 4)); if (x > 0) { const t = el('g', {}, L); tf(t, 600, 830, x, 0); pc(t, { d: 'M-120 -120 L120 120 M120 -120 L-120 120', stroke: PP.red, 'stroke-width': 40, fill: 'none', 'stroke-linecap': 'round' }); }
  const v = popIn(q, c.word(0, 12)); if (v > 0) { bottle(L, 560, 1280, 1.5 * v, 0); bottle(L, 760, 1300, 1.3 * v, 6); bigText(L, 'VODKA', 660, 760, 120, PP.white, -5); }
  grainOverlay(g);
};

SCENES.deal = (g, lt, c, svg) => {
  const q = frame(svg, g, lt); const L = seaBg(g, q);
  const s1 = popIn(q, c.word(0, 7)); [0, 1, 2, 3, 4, 5].forEach(i => { if (s1 > 0) sub(L, 150 + (i % 3) * 330, 1150 + Math.floor(i / 3) * 150, 0.55 * s1, Math.sin(q * 2 + i) * 3); });
  const w1 = popIn(q, c.word(0, 9)), w2 = popIn(q, c.word(0, 11)), w3 = popIn(q, c.word(0, 14));
  if (w1 > 0) modernShip(L, 220, 880, 0.7 * w1, Math.sin(q * 2) * 2); if (w2 > 0) modernShip(L, 560, 880, 0.6 * w2, Math.sin(q * 2 + 1) * 2); if (w3 > 0) modernShip(L, 880, 880, 0.55 * w3, Math.sin(q * 2 + 2) * 2);
  const k = popIn(q, c.word(0, 5)); if (k > 0) { const t = bigText(L, '17 SUBS', 540, 480, 150, PP.mustard, -4); tf(t, 540, 480, k, -4); }
  grainOverlay(g);
};

SCENES.scrap = (g, lt, c, svg) => {
  const q = frame(svg, g, lt); const bg = el('g', {}, g); paperSky(bg, '#cfd8dc', '#e6ecef'); const R = layer(bg, true); pc(R, { x: -100, y: 1250, width: 1280, height: 800, fill: '#9a9078' }); const L = layer(g);
  const tilt = clamp((q - c.word(0, 2)) / 1.2) * -14; sub(L, 540, 1130, 1.15, tilt);
  const r = rng(5); for (let i = 0; i < 9; i++) pc(L, { d: `M${80 + r() * 880} 1420 l${40 + r() * 60} -${30 + r() * 60} l${30 + r() * 40} ${20 + r() * 40} z`, fill: ['#6f808c', '#586874', '#8a6a4a'][i % 3] });
  const a = puppet(L, 'owner'); puppetPose(a, { x: 190, y: 1520, s: 0.9, mouth: 'grin', armR: -40, look: 1 });
  const k = popIn(q, c.word(0, 6) - 0.05); if (k > 0) { const t = bigText(L, 'SCRAP!', 700, 560, 150, PP.white, 5); tf(t, 700, 560, k, 5); const m = bigText(L, '$', 880, 360, 150, PP.mustard, -8); }
  grainOverlay(g);
};

SCENES.joke = (g, lt, c, svg) => {
  const q = frame(svg, g, lt); const bg = el('g', {}, g); paperSky(bg, '#e3d3e8', '#f4ecf5'); const R = layer(bg, true); pc(R, { x: -100, y: 1250, width: 1280, height: 800, fill: '#bfa9c6' }); const L = layer(g);
  const j = lt > c.word(0, 9);
  const a = puppet(L, 'exec'); puppetPose(a, { x: 260, y: 1500, s: 1.05, mouth: j ? 'grin' : 'smile', armR: j ? -140 : -30, look: 1, brow: 0.3, bob: wobble(q, 3, 4) });
  const b = puppet(L, 'dealer'); puppetPose(b, { x: 840, y: 1500, s: 1.05, flip: true, mouth: lt > c.word(0, 14) ? 'o' : 'flat', look: -1, brow: lt > c.word(0, 14) ? 1 : 0 });
  const k = popIn(q, c.word(0, 14) - 0.05); if (k > 0) { const t = tag(L, 'FASTER THAN YOU!', 540, 620, 96, PP.white, PP.ink, -3); tf(t, 540, 620, k, -3); }
  grainOverlay(g);
};

SCENES.end = (g, lt, c, svg) => {
  const q = frame(svg, g, lt); const L = seaBg(g, q, ['#ffd9a8', '#fff0d6']);
  [[200, 1230, 0.6], [520, 1200, 0.7], [860, 1240, 0.6]].forEach(([x, y, s], i) => sub(L, x, y, s, Math.sin(q * 2 + i) * 3)); modernShip(L, 540, 960, 0.8, Math.sin(q * 2) * 2); can(L, 540, 620, 1.2, Math.sin(q * 2) * 4);
  const a = puppet(L, 'exec'); puppetPose(a, { x: 540, y: 1650, s: 0.95, mouth: 'grin', armR: -120, look: 0, brow: 0.3 });
  const k = popIn(q, c.word(0, 11) - 0.1); if (k > 0) { const t = bigText(L, 'SODA FLEET', 540, 420, 140, PP.mustard, -3); tf(t, 540, 420, k, -3); }
  grainOverlay(g);
};
