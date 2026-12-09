// Episode 010 — Dagen H: Sweden switches sides of the road (paper style)
function frame(svg, g, lt) { paperSetup(svg); return boil(svg, lt); }
function car(g, x, y, s = 1, col = PP.terra, flip = false, driver = true) {
  const c = el('g', {}, g); tf(c, x, y, flip ? -s : s, 0, s);
  pc(c, { d: 'M-170 0 L-170 -70 Q-170 -90 -140 -92 L-90 -92 L-50 -150 Q-40 -160 -20 -160 L90 -160 Q110 -160 120 -148 L150 -92 L170 -88 Q190 -84 190 -60 L190 0Z', fill: col });
  pc(c, { d: 'M-70 -96 L-40 -142 L10 -142 L10 -96Z', fill: PP.sky }); pc(c, { d: 'M26 -96 L26 -142 L84 -142 L118 -96Z', fill: PP.sky });
  if (driver) { const p = puppet(c, 'driver'); puppetPose(p, { x: -30, y: -70, s: 0.36, mouth: 'smile', look: 1 }); }
  for (const wx of [-95, 110]) { pc(c, { cx: wx, cy: 0, r: 42, fill: PP.ink }); pc(c, { cx: wx, cy: 0, r: 20, fill: '#c9ced6' }); } return c;
}
function roadBg(g, q, sky = [PP.sky, '#d9eef6']) { const bg = el('g', {}, g); paperSky(bg, sky[0], sky[1]); const R = layer(bg, true); pc(R, { x: -100, y: 1060, width: 1280, height: 1000, fill: PP.sageDark }); pc(R, { x: -100, y: 1180, width: 1280, height: 420, fill: '#6a707a' });
  for (let i = 0; i < 9; i++) pc(R, { x: -60 + i * 150, y: 1380, width: 90, height: 18, fill: PP.cream }); return layer(g); }
function flagSE(g, x, y, s = 1, wave = 0) { const f = el('g', {}, g); tf(f, x, y, s, wave); pc(f, { x: -90, y: -60, width: 180, height: 120, fill: '#2f6db3' }); pc(f, { x: -90, y: -12, width: 180, height: 26, fill: PP.mustard }); pc(f, { x: -36, y: -60, width: 26, height: 120, fill: PP.mustard }); pc(f, { x: -96, y: -64, width: 12, height: 260, fill: PP.brownDark }); return f; }
function roadSign(g, x, y, s = 1, kind = 'arrow', r = 0) { const t = el('g', {}, g); tf(t, x, y, s, r); pc(t, { x: -8, y: 0, width: 16, height: 150, fill: '#8a8f98' });
  if (kind === 'arrow') { pc(t, { cx: 0, cy: -10, r: 70, fill: '#2f6db3' }); pc(t, { d: 'M-40 -10 L10 -10 L10 -40 L50 -10 L10 20 L10 -10', fill: PP.white }); }
  else if (kind === 'nocar') { pc(t, { cx: 0, cy: -10, r: 70, fill: PP.white }); pc(t, { cx: 0, cy: -10, r: 60, fill: 'none', stroke: PP.red, 'stroke-width': 14 }); pc(t, { d: 'M-42 32 L42 -52', stroke: PP.red, 'stroke-width': 14, fill: 'none' }); }
  else { pc(t, { d: 'M-70 -70 L70 -70 L0 60Z', fill: PP.mustard }); pc(t, { x: -8, y: -50, width: 16, height: 56, fill: PP.ink }); } return t; }

SCENES.hook = (g, lt, c, svg) => {
  const q = frame(svg, g, lt); const L = roadBg(g, q);
  const sw = easeInOut(clamp((q - 1.0) / 1.6)); car(L, 300 + q * 70, lerp(1290, 1480, sw), 1.05, PP.terra, false);
  const ar = popIn(q, 1.0); if (ar > 0) pc(L, { d: 'M700 1290 L900 1290 L900 1250 L1000 1340 L900 1430 L900 1390 L700 1390 Z', fill: PP.mustard, transform: `scale(${ar})` });
  flagSE(L, 160, 560, 1.4, Math.sin(q * 3) * 3);
  const k = popIn(q, c.word(0, 3) - 0.1); if (k > 0) { const t = bigText(L, 'SEPT 3, 1967', 640, 540, 112, PP.mustard, -3); tf(t, 640, 540, k, -3); }
  grainOverlay(g);
};

SCENES.why = (g, lt, c, svg) => {
  const q = frame(svg, g, lt); const L = roadBg(g, q, ['#cfe3ef', '#f1f6f8']);
  const r = popIn(q, c.word(0, 4)); if (r > 0) { roadSign(L, 220, 900, 1.5 * r, 'arrow', 0); car(L, 220, 1420, 0.6, PP.sage, false); }
  const k = popIn(q, c.word(0, 13)); if (k > 0) { const w = el('g', {}, L); tf(w, 790, 880, k * 1.3); pc(w, { cx: 0, cy: 0, r: 120, fill: 'none', stroke: PP.ink, 'stroke-width': 26 }); pc(w, { cx: 0, cy: 0, r: 26, fill: PP.ink }); pc(w, { d: 'M-120 0 L120 0 M0 0 L0 120', stroke: PP.ink, 'stroke-width': 24, fill: 'none' });
    const t = tag(L, 'LEFT', 790, 1120, 84, PP.mustard, PP.ink, -3); tf(t, 790, 1120, k, -3); }
  grainOverlay(g);
};

SCENES.night = (g, lt, c, svg) => {
  const q = frame(svg, g, lt); const dawn = clamp((q - c.word(0, 11)) / 1.6); const sky = dawn > 0 ? ['#f6b878', '#ffe3b0'] : ['#1f2a4a', '#3a4a7a']; const L = roadBg(g, q, sky);
  if (dawn < 0.5) { for (let i = 0; i < 18; i++) pc(L, { cx: 80 + ((i * 163) % 920), cy: 140 + ((i * 97) % 640), r: 4 + (i % 3) * 2, fill: PP.cream }); pc(L, { cx: 820, cy: 360, r: 70, fill: PP.cream }); }
  const n = popIn(q, c.word(0, 2)); if (n > 0) roadSign(L, 300, 900, 1.6 * n, 'nocar');
  const k = popIn(q, c.word(0, 12) - 0.1); if (k > 0) { const t = el('g', {}, L); tf(t, 700, 700, k * 1.2); pc(t, { cx: 0, cy: 0, r: 150, fill: PP.white }); pc(t, { cx: 0, cy: 0, r: 150, fill: 'none', stroke: PP.ink, 'stroke-width': 14 }); pc(t, { d: 'M0 0 L0 -100 M0 0 L-70 20', stroke: PP.ink, 'stroke-width': 16, fill: 'none', 'stroke-linecap': 'round' }); bigText(L, '5:00 AM', 700, 1020, 96, PP.mustard, -3); }
  grainOverlay(g);
};

SCENES.signs = (g, lt, c, svg) => {
  const q = frame(svg, g, lt); const L = roadBg(g, q);
  const kinds = ['arrow', 'nocar', 'warn']; const r = rng(7);
  for (let i = 0; i < 12; i++) { const k = popIn(q, 0.2 + i * 0.22); if (k > 0) roadSign(L, 90 + (i % 6) * 180, 760 + Math.floor(i / 6) * 330, 0.8 * k, kinds[i % 3], (r() - 0.5) * 0.3); }
  const w = puppet(L, 'driver'); puppetPose(w, { x: 540, y: 1620, s: 0.9, mouth: 'o', armR: -150, look: 0, bob: wobble(q, 2, 4) });
  const n = popIn(q, c.word(0, 4)); if (n > 0) { const t = bigText(L, '350,000', 540, 480, 170, PP.mustard, -3); tf(t, 540, 480, n, -3); }
  grainOverlay(g);
};

SCENES.end = (g, lt, c, svg) => {
  const q = frame(svg, g, lt); const bg = el('g', {}, g); paperSky(bg, '#d9eef6', '#f1f6f8'); const R = layer(bg, true); pc(R, { x: -100, y: 1300, width: 1280, height: 800, fill: PP.sageDark }); const L = layer(g);
  pc(L, { x: 160, y: 520, width: 760, height: 700, rx: 24, fill: PP.white });
  const drop = easeOut(clamp((q - c.word(0, 6)) / 0.8));
  [['BEFORE', 520], ['AFTER', 330 + (1 - drop) * 190]].forEach(([s, h], i) => { pc(L, { x: 260 + i * 330, y: 1130 - h, width: 200, height: h, fill: i ? PP.sage : PP.red }); bigText(L, s, 360 + i * 330, 1200, 46, PP.ink, 0); });
  const k = popIn(q, c.word(0, 4)); if (k > 0) { const t = bigText(L, 'ACCIDENTS DROPPED', 540, 440, 84, PP.mustard, -3); tf(t, 540, 440, k, -3); }
  const p = puppet(L, 'driver'); puppetPose(p, { x: 540, y: 1700, s: 0.85, mouth: 'grin', armR: -150, armL: 150, bob: Math.abs(Math.sin(q * 5)) * -16, brow: 0.4 });
  grainOverlay(g);
};
