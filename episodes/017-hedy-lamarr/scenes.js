// Episode 017 — Hedy Lamarr, frequency hopping (paper style)
function frame(svg, g, lt) { paperSetup(svg); return boil(svg, lt); }
function hedy(L) { const p = puppet(L, 'exec'); const hr = el('g', {}, p.head); pc(hr, { d: 'M-80 -6 Q-104 96 -66 150 Q-40 120 -44 40 Z', fill: '#2a1a14' }); pc(hr, { d: 'M80 -6 Q104 96 66 150 Q40 120 44 40 Z', fill: '#2a1a14' }); p.head.insertBefore(hr, p.head.firstChild); pc(p.head, { d: 'M-14 40 Q0 50 14 40 Q0 36 -14 40Z', fill: '#c8443b' }); return p; }
function stage(g, top = '#4a2a48', bot = '#8a4a6a') { const bg = el('g', {}, g); paperSky(bg, top, bot); const R = layer(bg, true);
  pc(R, { x: 40, y: 200, width: 120, height: 1100, fill: '#7a1f3a' }); pc(R, { x: 920, y: 200, width: 120, height: 1100, fill: '#7a1f3a' });
  for (let i = 0; i < 9; i++) pc(R, { cx: 100 + i * 110, cy: 160, r: 14, fill: PP.mustard });
  pc(R, { x: -100, y: 1300, width: 1280, height: 800, fill: '#5a3a3a' }); return layer(g); }
function lab(g, top = '#cfe3ea', bot = '#eef6f8') { const bg = el('g', {}, g); paperSky(bg, top, bot); const R = layer(bg, true);
  pc(R, { x: 80, y: 260, width: 360, height: 420, rx: 10, fill: '#f6f0dc' }); pc(R, { x: 640, y: 260, width: 360, height: 420, rx: 10, fill: '#f6f0dc' });
  pc(R, { x: -100, y: 1280, width: 1280, height: 800, fill: '#a99a82' }); return layer(g); }
function wave(g, x, y, w, col, f, q, amp = 40) { let d = `M${x} ${y}`; for (let i = 1; i <= 40; i++) d += ` L${x + (w * i) / 40} ${y + Math.sin(i * f + q * 6) * amp}`; pc(g, { d, fill: 'none', stroke: col, 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); }
function torpedo(g, x, y, s = 1, r = 0) { const t = el('g', {}, g); tf(t, x, y, s, r); pc(t, { rx: 150, ry: 42, cx: 0, cy: 0, fill: '#7f8a94' }); pc(t, { d: 'M140 -30 L210 0 L140 30 Z', fill: '#5a6670' }); pc(t, { d: 'M-130 -30 L-190 -70 L-170 0 L-190 70 L-130 30 Z', fill: PP.red }); pc(t, { x: -40, y: -42, width: 14, height: 84, fill: PP.mustard }); return t; }
function phone(g, x, y, s = 1) { const p = el('g', {}, g); tf(p, x, y, s); pc(p, { x: -50, y: -90, width: 100, height: 180, rx: 18, fill: PP.ink }); pc(p, { x: -40, y: -72, width: 80, height: 130, rx: 6, fill: '#bfe0f0' }); pc(p, { cx: 0, cy: 74, r: 8, fill: PP.cream }); return p; }
function bluetoothRune(g, x, y, s, col = '#4a8fd8') { const b = el('g', {}, g); tf(b, x, y, s); pc(b, { d: 'M-40 -60 L40 60 L0 100 L0 -100 L40 -60 L-40 60', fill: 'none', stroke: col, 'stroke-width': 16, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); return b; }

SCENES.hook = (g, lt, c, svg) => { const q = frame(svg, g, lt); const L = stage(g);
  const st = el('g', {}, L); tf(st, 640, 920, 1.0 + Math.sin(q * 2) * 0.03, Math.sin(q * 1.2) * 4); let sd = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 150 : 330; sd += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); } pc(st, { d: sd + 'Z', fill: PP.mustard }); pc(st, { d: sd + 'Z', fill: 'none', stroke: '#fff3c0', 'stroke-width': 10, 'stroke-linejoin': 'round', opacity: 0.6 });
  const h = hedy(L); puppetPose(h, { x: 400, y: 1640, s: 1.15, mouth: 'smile', armR: -50 + Math.sin(q * 3) * 10, look: 1, tilt: wobble(q, 1.2, 2) });
  for (let i = 0; i < 6; i++) { const f = 0.6 + 0.4 * Math.sin(q * 9 + i * 1.7); pc(L, { d: `M${760 + (i % 3) * 90} ${520 + Math.floor(i / 3) * 90} l20 -34 l20 34 l20 -34`, fill: 'none', stroke: PP.mustard, 'stroke-width': 8, opacity: f }); }
  const k = popIn(q, c.word(0, 6) - 0.1); if (k > 0) { const t = bigText(L, 'MOVIE STAR + INVENTOR', 540, 520, 82, PP.mustard, -3); tf(t, 540, 520, k, -3); } grainOverlay(g); };
SCENES.idea = (g, lt, c, svg) => { const q = frame(svg, g, lt); const L = lab(g);
  const h = hedy(L); puppetPose(h, { x: 280, y: 1660, s: 1.05, mouth: 'grin', armR: -110, brow: 0.6, look: 1 });
  const a = puppet(L, 'owner'); puppetPose(a, { x: 800, y: 1660, s: 1.05, flip: true, mouth: 'smile', armL: -90, look: -1 });
  const tp = clamp((q - c.word(0, 11)) / 3.0); torpedo(L, lerp(300, 780, easeInOut(tp)), 1010 + Math.sin(q * 3) * 12, 0.8, -4);
  const hop = Math.floor(q * 4) % 3; const cols = ['#d8574a', '#4a8fd8', '#e9b44c']; wave(L, 150, 760, 780, cols[hop], 0.5 + hop * 0.3, q, 36);
  const k = popIn(q, c.word(0, 16)); if (k > 0) { const t = bigText(L, 'FREQUENCY HOPPING', 540, 500, 96, PP.white, -3); tf(t, 540, 500, k, -3); } grainOverlay(g); };
SCENES.patent = (g, lt, c, svg) => { const q = frame(svg, g, lt); const L = lab(g, '#d8d2e8', '#f2eef8');
  const doc = el('g', {}, L); const k0 = popIn(q, c.word(0, 1)); tf(doc, 540, 1000, 1.2 * k0, -3);
  pc(doc, { x: -230, y: -300, width: 460, height: 600, rx: 10, fill: '#f6f0dc' }); for (let i = 0; i < 7; i++) pc(doc, { x: -180, y: -240 + i * 62, width: i % 3 === 0 ? 300 : 360, height: 14, rx: 6, fill: '#bfb89a' });
  pc(doc, { cx: 120, cy: 220, r: 60, fill: PP.red }); pc(doc, { cx: 120, cy: 220, r: 40, fill: 'none', stroke: '#f6d0cc', 'stroke-width': 6 });
  const k = popIn(q, c.word(0, 3)); if (k > 0) { const t = bigText(L, 'PATENT 1942', 540, 480, 120, PP.mustard, -4); tf(t, 540, 480, k, -4); }
  const n = popIn(q, c.word(0, 10)); if (n > 0) { const t = bigText(L, 'NOT USED YET', 540, 1480, 100, PP.red, 3); tf(t, 540, 1480, n, 3); } grainOverlay(g); };
SCENES.later = (g, lt, c, svg) => { const q = frame(svg, g, lt); const bg = el('g', {}, g); paperSky(bg, '#bfe0f0', '#eaf6fb'); const R = layer(bg, true); pc(R, { x: -100, y: 1300, width: 1280, height: 800, fill: '#a99a82' }); const L = layer(g);
  phone(L, 540, 1100 + Math.sin(q * 2) * 10, 2.2);
  for (let i = 0; i < 3; i++) { const ph = (q * 0.8 + i / 3) % 1; pc(L, { cx: 540, cy: 1100, r: 220 + ph * 260, fill: 'none', stroke: '#4a8fd8', 'stroke-width': 10, opacity: 1 - ph }); }
  const k = popIn(q, c.word(0, 9)); if (k > 0) { const b = bluetoothRune(L, 540, 1100, 1.5 * k); const t = bigText(L, 'BLUETOOTH', 540, 520, 130, '#4a8fd8', -3); tf(t, 540, 520, k, -3); } grainOverlay(g); };
SCENES.end = (g, lt, c, svg) => { const q = frame(svg, g, lt); const L = stage(g, '#3a2a58', '#7a5a9a');
  const h = hedy(L); puppetPose(h, { x: 540, y: 1660, s: 1.2, mouth: 'grin', armL: -130 + Math.sin(q * 5) * 14, armR: -130 - Math.sin(q * 5) * 14, look: 0, tilt: wobble(q, 1.4, 2) });
  const k = popIn(q, c.word(0, 5)); if (k > 0) { const t = bigText(L, 'INVENTORS HALL OF FAME', 540, 520, 78, PP.mustard, -3); tf(t, 540, 520, k, -3); const y = bigText(L, '2014', 540, 640, 130, PP.white, 3); tf(y, 540, 640, k, 3); } grainOverlay(g); };
