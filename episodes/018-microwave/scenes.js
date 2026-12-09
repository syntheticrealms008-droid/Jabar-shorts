// Episode 018 — The melted candy bar and the microwave (sticker style)
function plain(g, svg, top = '#cfe9f5', bot = '#f4fbff') { skyBg(g, svg, top, bot); ground(g, 1300, '#d9c9a8', '#b9a888'); }
function candy(g, x, y, s = 1, melt = 0, r = 0) { const c = el('g', {}, g); tf(c, x, y, s, r);
  blob(c, { d: 'M-90 -34 L90 -34 L90 34 L-90 34 Z', fill: '#8a5a2c' }); blob(c, { d: 'M-90 -34 L-30 -34 L-30 34 L-90 34 Z', fill: '#e4473b', 'stroke-width': 7 }); txt(c, 'YUM', 36, 14, 40, '#fff', { sw: 0 });
  for (let i = 0; i < 4; i++) { const h = melt * (30 + i * 22); if (h > 2) blob(c, { d: `M${-60 + i * 50} 30 L${-40 + i * 50} 30 L${-40 + i * 50} ${30 + h} Q${-50 + i * 50} ${40 + h} ${-60 + i * 50} ${30 + h} Z`, fill: '#8a5a2c', 'stroke-width': 6 }); }
  return c; }
function radar(g, x, y, s = 1, t = 0) { const r = el('g', {}, g); tf(r, x, y, s);
  blob(r, { d: 'M-130 0 L-130 -200 L130 -200 L130 0 Z', fill: '#6d7a88' }); blob(r, { cx: 0, cy: -260, r: 90, fill: '#9aa8b6' }); blob(r, { d: 'M-20 -200 L20 -200 L20 -150 L-20 -150Z', fill: '#4a525c', 'stroke-width': 7 });
  for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; el('circle', { cx: 0, cy: -260, r: 100 + ph * 220, fill: 'none', stroke: '#e4473b', 'stroke-width': 10, opacity: 1 - ph }, r); }
  blob(r, { d: 'M-90 -60 L90 -60 L90 -30 L-90 -30Z', fill: '#e4b43a', 'stroke-width': 6 }); return r; }
function kernel(g, x, y, s, pop) { const k = el('g', {}, g); tf(k, x, y - pop * 120, s * (0.6 + pop * 0.6), pop * 360);
  if (pop < 0.3) blob(k, { d: 'M-24 -26 Q0 -44 24 -26 L18 26 L-18 26 Z', fill: '#e8b83a', 'stroke-width': 6 });
  else { blob(k, { cx: -16, cy: 0, r: 22, fill: '#fff7e0', 'stroke-width': 6 }); blob(k, { cx: 16, cy: -6, r: 24, fill: '#fff7e0', 'stroke-width': 6 }); blob(k, { cx: 0, cy: 14, r: 22, fill: '#fff7e0', 'stroke-width': 6 }); } return k; }
function oven(g, x, y, s = 1, glow = 0) { const o = el('g', {}, g); tf(o, x, y, s);
  blob(o, { d: 'M-190 0 L-190 -300 Q-190 -330 -160 -330 L160 -330 Q190 -330 190 -300 L190 0 Z', fill: '#d8dde4' });
  blob(o, { d: 'M-160 -280 L50 -280 L50 -40 L-160 -40 Z', fill: glow ? '#ffd877' : '#2a3340', 'stroke-width': 7 }); blob(o, { d: 'M80 -280 L160 -280 L160 -40 L80 -40Z', fill: '#aeb6c0', 'stroke-width': 6 });
  for (let i = 0; i < 3; i++) blob(o, { cx: 120, cy: -230 + i * 60, r: 14, fill: '#e4473b', 'stroke-width': 5 }); return o; }
function percy(g, mouth = 'smile') { return makePerson(g, { hat: 'hair', color: '#f4f4f4', pants: '#4a4f58', belt: false, armColor: '#f4f4f4', mouth }); }

SCENES.hook = (g, lt, c, svg) => {
  plain(g, svg); radar(g, 800, 1300, 1.45, lt);
  const p = percy(g, 'o'); personPose(p, { x: 300, y: 1560, s: 1.45, t: lt, look: [0.8, 0], brow: 1, armR: -60 });
  const m = clamp((lt - c.word(0, 14)) / 3); candy(g, 300, 1330, 1.0, m, -12);
  const k = popIn(lt, c.word(0, 15) - 0.1); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 560, k, -4); burst(b, 0, 0, 260, PAL.red, 16); txt(b, 'IT MELTED!', 0, 34, 110, '#fff'); } };
SCENES.popcorn = (g, lt, c, svg) => {
  plain(g, svg, '#ffe9b8', '#fff8e4'); radar(g, 830, 1300, 1.3, lt);
  const p = percy(g, 'grin'); personPose(p, { x: 250, y: 1560, s: 1.4, t: lt, look: [0.5, -0.2], armR: -80 });
  const t0 = c.word(0, 3); for (let i = 0; i < 9; i++) { const pop = clamp((lt - t0 - i * 0.12) / 0.6); kernel(g, 420 + (i % 5) * 90, 1400 - Math.floor(i / 5) * 80, 1.4, pop); }
  const k = popIn(lt, 0.1); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 560, k, -4); burst(b, 0, 0, 240, PAL.red, 14); txt(b, 'POP POP POP', 0, 30, 96, '#fff'); } };
SCENES.patent = (g, lt, c, svg) => {
  plain(g, svg, '#d8d2e8', '#f2eef8');
  const doc = el('g', {}, g); const d0 = popIn(lt, 0.2); tf(doc, 540, 1000, 1.2 * d0, -3);
  blob(doc, { d: 'M-230 -300 L230 -300 L230 300 L-230 300 Z', fill: '#fff4d6' }); for (let i = 0; i < 6; i++) el('rect', { x: -170, y: -230 + i * 62, width: i % 3 === 0 ? 280 : 340, height: 14, rx: 6, fill: '#bfb89a' }, doc);
  blob(doc, { cx: 120, cy: 210, r: 58, fill: PAL.red }); txt(doc, '1945', 0, -250, 70, INK, { sw: 0 });
  const k = popIn(lt, c.word(0, 0)); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 520, k, -4); burst(b, 0, 0, 250, PAL.red, 14); txt(b, 'PATENT!', 0, 34, 120, '#fff'); } };
SCENES.big = (g, lt, c, svg) => {
  plain(g, svg, '#cfe9f5', '#f4fbff'); const k = popIn(lt, 0.1); oven(g, 690, 1450, 2.2 * Math.min(1, k), lt > c.word(0, 8));
  const p = percy(g, 'o'); personPose(p, { x: 120, y: 1540, s: 0.8, t: lt, look: [0.9, -0.3], brow: 1, armR: -40 });
  const a = popIn(lt, c.word(0, 6)); if (a > 0) { const b = el('g', {}, g); tf(b, 540, 440, a, -4); burst(b, 0, 0, 230, PAL.red, 14); txt(b, '6 FEET TALL', 0, 30, 80, '#fff'); }
  const w = popIn(lt, c.word(0, 11)); if (w > 0) { const b = el('g', {}, g); tf(b, 540, 700, w, 3); burst(b, 0, 0, 220, PAL.teal, 14); txt(b, '~750 LBS', 0, 30, 84, '#fff'); } };
SCENES.end = (g, lt, c, svg) => {
  plain(g, svg, '#ffe0b8', '#fff4e0'); oven(g, 540, 1450, 1.7, true);
  for (let i = 0; i < 3; i++) { const ph = (lt * 0.7 + i / 3) % 1; el('circle', { cx: 400 + i * 140, cy: 1000 - ph * 260, r: 18 + ph * 20, fill: '#fff', opacity: 0.7 * (1 - ph) }, g); }
  confetti(g, lt, 7, 40);
  const k = popIn(lt, c.word(0, 1)); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 560, k, -4); burst(b, 0, 0, 250, PAL.teal, 16); txt(b, 'IN YOUR KITCHEN', 0, 30, 84, '#fff'); } };
