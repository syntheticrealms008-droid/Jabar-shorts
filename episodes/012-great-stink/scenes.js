// Episode 012 — The Great Stink of 1858 (paper style)
function frame(svg, g, lt) { paperSetup(svg); return boil(svg, lt); }
function stinkCloud(g, x, y, s, t, a = 1) { const c = el('g', { opacity: a }, g); tf(c, x, y + Math.sin(t * 1.4 + x) * 10, s); pc(c, { d: 'M-90 20 Q-120 -30 -60 -40 Q-40 -90 20 -70 Q70 -100 100 -40 Q140 -20 110 30 Q60 50 -20 40 Z', fill: '#9cb04a' }); pc(c, { d: 'M-40 -10 Q-30 -30 -10 -10 M20 0 Q30 -25 50 0', stroke: '#6e8030', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }); return c; }
function parliament(g, x, y, s) { const p = el('g', {}, g); tf(p, x, y, s); pc(p, { x: -330, y: -170, width: 660, height: 170, fill: '#cdb98a' });
  for (let i = -5; i <= 5; i++) { pc(p, { x: i * 56 - 14, y: -130, width: 28, height: 56, rx: 12, fill: '#6a5a3a' }); }
  pc(p, { x: 230, y: -430, width: 90, height: 430, fill: '#c2ad7a' }); pc(p, { d: 'M220 -430 L275 -540 L330 -430 Z', fill: '#7a6a4a' }); pc(p, { cx: 275, cy: -350, r: 30, fill: PP.cream }); pc(p, { d: 'M275 -350 L275 -372 M275 -350 L292 -344', stroke: PP.ink, 'stroke-width': 6, fill: 'none' });
  pc(p, { x: -250, y: -300, width: 70, height: 300, fill: '#c2ad7a' }); pc(p, { d: 'M-260 -300 L-215 -380 L-170 -300 Z', fill: '#7a6a4a' }); return p; }
function thames(g, y, q, dirty = true) { waves(g, y, q, dirty ? '#7a8a50' : PP.sea, dirty ? '#5a6a38' : PP.seaDark); }

SCENES.hook = (g, lt, c, svg) => {
  const q = frame(svg, g, lt); const bg = el('g', {}, g); paperSky(bg, '#d8d9a0', '#f0ecc8'); const R = layer(bg, true); parliament(R, 540, 1140, 1.35); const L = layer(g); thames(L, 1200, q);
  for (let i = 0; i < 5; i++) stinkCloud(L, 120 + i * 220, 900 - ((q * 60 + i * 80) % 500), 0.8 + (i % 2) * 0.3, q, 0.85);
  const p = puppet(L, 'owner'); puppetPose(p, { x: 300, y: 1620, s: 1.0, mouth: 'o', armR: -150, brow: 1, look: 1, bob: wobble(q, 3, 4) });
  const k = popIn(q, c.word(0, 6) - 0.1); if (k > 0) { const t = bigText(L, 'THE GREAT STINK', 540, 480, 120, PP.mustard, -4); tf(t, 540, 480, k, -4); }
  grainOverlay(g);
};
SCENES.heat = (g, lt, c, svg) => {
  const q = frame(svg, g, lt); const bg = el('g', {}, g); paperSky(bg, '#ffd27a', '#fff0c8'); const R = layer(bg, true); pc(R, { cx: 880, cy: 360, r: 150 + Math.sin(q * 3) * 6, fill: '#ffb03a' }); const L = layer(g);
  pc(L, { x: -100, y: 1180, width: 1280, height: 900, fill: '#7a8a50' }); thames(L, 1220, q);
  for (let i = 0; i < 6; i++) { const ph = (q * 0.7 + i / 6) % 1; pc(L, { cx: 140 + i * 160, cy: 1400 - ph * 220, r: 14 + ph * 22, fill: '#a3b75a', opacity: 1 - ph }); }
  for (let i = 0; i < 4; i++) stinkCloud(L, 200 + i * 230, 1050 - ((q * 40 + i * 90) % 220), 0.7, q, 0.8);
  const p = puppet(L, 'owner'); puppetPose(p, { x: 760, y: 1640, s: 1.0, mouth: 'frown', armR: -40 + Math.sin(q * 6) * 25, brow: -0.8, look: -1 });
  const k = popIn(q, c.word(0, 2)); if (k > 0) { const t = bigText(L, 'HOT SUMMER', 340, 520, 100, PP.white, -4); tf(t, 340, 520, k, -4); }
  grainOverlay(g);
};
SCENES.curtains = (g, lt, c, svg) => {
  const q = frame(svg, g, lt); const bg = el('g', {}, g); pc(bg, { x: -100, y: -100, width: 1280, height: 2120, fill: '#d9c8a0' }); const R = layer(bg, true); pc(R, { x: 160, y: 300, width: 760, height: 1000, fill: '#bfe0d0' }); pc(R, { x: -100, y: 1300, width: 1280, height: 800, fill: '#8a6a4a' });
  [[160, 1], [920, -1]].forEach(([x, sd]) => pc(R, { d: `M${x} 280 Q${x + sd * 60} 700 ${x + sd * 20} 1320 L${x + sd * 220} 1320 Q${x + sd * 240} 700 ${x + sd * 200} 280 Z`, fill: '#a8304a' }));
  const L = layer(g); for (let i = 0; i < 4; i++) stinkCloud(L, 300 + i * 160, 700 - ((q * 80 + i * 70) % 380), 0.7, q, 0.75);
  const sp = clamp((q - c.word(0, 6)) / 1.0); const p = puppet(L, 'owner'); puppetPose(p, { x: 540, y: 1660, s: 1.1, mouth: sp > 0.9 ? 'frown' : 'grin', armR: -110 + Math.sin(q * 8) * 20, brow: sp > 0.9 ? -1 : 0.3, look: 0 });
  const t = tag(L, 'CHLORIDE OF LIME', 540, 1060, 70, PP.white, PP.ink, -3);
  const k = popIn(q, c.word(0, 14) - 0.05); if (k > 0) { const b = bigText(L, "IT DIDN'T WORK", 540, 520, 104, PP.red, 4); tf(b, 540, 520, k, 4); }
  grainOverlay(g);
};
SCENES.law = (g, lt, c, svg) => {
  const q = frame(svg, g, lt); const bg = el('g', {}, g); paperSky(bg, '#cfe3ef', '#eef6fa'); const R = layer(bg, true); pc(R, { x: -100, y: 1000, width: 1280, height: 1100, fill: '#8a6a4a' }); const L = layer(g);
  const grow = easeOut(clamp((q - 0.6) / 2.4));
  for (let i = 0; i < 5; i++) { pc(L, { x: -100, y: 1100 + i * 120, width: 1280 * grow, height: 60, rx: 30, fill: i % 2 ? '#a9b4bd' : '#8d9aa5' }); pc(L, { x: 120 + i * 190, y: 1100, width: 56, height: 120 * (i + 1) * grow, rx: 28, fill: '#a9b4bd' }); }
  const p = puppet(L, 'exec'); puppetPose(p, { x: 540, y: 960, s: 0.9, mouth: 'grin', armR: -120, brow: 0.4, look: 0 });
  const k = popIn(q, c.word(0, 9)); if (k > 0) { const b = tag(L, 'JOSEPH BAZALGETTE', 540, 380, 70, PP.navy, PP.white, -3); tf(b, 540, 380, k, -3); }
  const m = popIn(q, c.word(0, 6)); if (m > 0) { const b = bigText(L, 'NEW SEWERS', 540, 640, 130, PP.mustard, -4); tf(b, 540, 640, m, -4); }
  grainOverlay(g);
};
SCENES.end = (g, lt, c, svg) => {
  const q = frame(svg, g, lt); const bg = el('g', {}, g); paperSky(bg, PP.sky, '#e6f4fa'); const R = layer(bg, true); parliament(R, 540, 1140, 1.35); const L = layer(g); thames(L, 1200, q, false);
  for (let i = 0; i < 8; i++) pc(L, { cx: 90 + i * 130, cy: 1130 + (i % 2) * 24, r: 10, fill: i % 2 ? PP.pink : PP.mustard });
  const p = puppet(L, 'owner'); puppetPose(p, { x: 300, y: 1620, s: 1.0, mouth: 'grin', armR: -150, armL: 150, brow: 0.5, bob: Math.abs(Math.sin(q * 4)) * -14 });
  const k = popIn(q, c.word(0, 7)); if (k > 0) { const t = bigText(L, 'BEST FIX EVER', 560, 480, 120, PP.mustard, -4); tf(t, 560, 480, k, -4); }
  grainOverlay(g);
};
