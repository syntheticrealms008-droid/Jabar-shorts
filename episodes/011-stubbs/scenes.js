// Episode 011 — Stubbs the cat, honorary mayor of Talkeetna (sticker style)
function cat(parent, o = {}) {
  const r = el('g', {}, parent), tail = el('g', {}, r); tf(tail, 100, -50);
  inkLine(tail, 'M0 0 Q50 -10 40 -70', '#f0a24a', 36);
  blob(r, { d: 'M-115 0 Q-135 -150 0 -172 Q135 -150 115 0 Q60 24 0 24 Q-60 24 -115 0Z', fill: '#f0a24a' });
  blob(r, { cx: 0, cy: -62, rx: 62, ry: 84, fill: '#ffe3b8', 'stroke-width': 0 });
  for (const [x, y] of [[-95, -110], [-100, -70], [95, -110], [100, -70]]) el('path', { d: `M${x} ${y} l${x < 0 ? 40 : -40} 10`, stroke: '#c9742a', 'stroke-width': 9, 'stroke-linecap': 'round' }, r);
  const paws = [-42, 42].map(x => blob(r, { cx: x, cy: 6, rx: 34, ry: 22, fill: '#ffe3b8', 'stroke-width': 7 }));
  if (o.sash) { blob(r, { d: 'M-108 -150 L-70 -170 L110 -20 L70 8 Z', fill: PAL.red, 'stroke-width': 7 }); }
  const head = el('g', {}, r); tf(head, 0, -232);
  for (const sd of [-1, 1]) { blob(head, { d: `M${sd * 40} -78 L${sd * 104} -146 L${sd * 112} -44 Z`, fill: '#f0a24a' }); blob(head, { d: `M${sd * 60} -74 L${sd * 98} -118 L${sd * 100} -64 Z`, fill: '#f5a3a3', 'stroke-width': 0 }); }
  blob(head, { cx: 0, cy: 0, r: 104, fill: '#f0a24a' }); blob(head, { cx: 0, cy: 36, rx: 62, ry: 46, fill: '#ffe3b8', 'stroke-width': 0 });
  for (const x of [-30, 0, 30]) el('path', { d: `M${x} -100 L${x} -66`, stroke: '#c9742a', 'stroke-width': 9, 'stroke-linecap': 'round' }, head);
  const eyes = [-40, 40].map(x => { const e = el('g', {}, head); tf(e, x, -6); blob(e, { cx: 0, cy: 0, rx: 22, ry: 28, fill: '#fff', 'stroke-width': 6 }); const pu = blob(e, { cx: 4, cy: 2, rx: 11, ry: 20, fill: '#2b2b2b', 'stroke-width': 0 }); return { e, pu, x }; });
  blob(head, { d: 'M-12 26 L12 26 L0 42 Z', fill: '#f08aa0', 'stroke-width': 5 });
  const mth = el('path', { d: 'M-24 52 Q-12 66 0 48 Q12 66 24 52', fill: 'none', stroke: INK, 'stroke-width': 6, 'stroke-linecap': 'round' }, head);
  for (const sd of [-1, 1]) for (const dy of [0, 16]) el('path', { d: `M${sd * 50} ${40 + dy} L${sd * 140} ${26 + dy * 1.6}`, stroke: INK, 'stroke-width': 4, 'stroke-linecap': 'round' }, head);
  const hat = el('g', {}, head);
  if (o.hat) { blob(hat, { cx: 0, cy: -100, rx: 112, ry: 18, fill: '#2b2b2b' }); blob(hat, { d: 'M-60 -104 L-56 -214 L56 -214 L60 -104Z', fill: '#2b2b2b' }); el('rect', { x: -58, y: -150, width: 116, height: 22, fill: PAL.red, stroke: INK, 'stroke-width': 5 }, hat); }
  return { g: r, tail, head, eyes, mth, paws, hat };
}
function catPose(c, { x = 0, y = 0, s = 1, flip = false, t = 0, blink = false, bob = 0, tilt = 0, look = 0 } = {}) {
  tf(c.g, x, y, flip ? -s : s, 0, s); tf(c.tail, 100, -50, 1, Math.sin(t * 3) * 12); tf(c.head, 0, -232 + bob, 1, tilt);
  c.eyes.forEach(({ e, pu, x: ex }) => { tf(e, ex, -6, 1, 0, blink ? 0.1 : 1); pu.setAttribute('cx', 4 + look * 6); });
}
function mountains(g, svg) { skyBg(g, svg, '#7fb4ec', '#e6f2ff'); el('path', { d: 'M-100 1000 L240 560 L400 760 L620 400 L860 780 L1000 640 L1200 1000 Z', fill: '#fff', stroke: INK, 'stroke-width': 9, 'stroke-linejoin': 'round' }, g); el('path', { d: 'M620 400 L560 520 L620 500 L680 560 Z', fill: '#a8c8e8' }, g); ground(g, 1100, '#e8f0f4', '#c8d8e0'); }
function tourist(g, col, hat, flip) { const p = makePerson(g, { hat, color: col, pants: '#3a4a6a', belt: false, armColor: col, mouth: 'grin' }); return p; }

SCENES.hook = (g, lt, c, svg) => {
  skyBg(g, svg, '#ffd9a8', '#fff2d6'); ground(g, 1250, '#9bd17c', PAL.grassDark); confetti(g, lt, 5, 24);
  const ct = cat(g, { hat: true, sash: true }); catPose(ct, { x: 540, y: 1520, s: 1.35, t: lt, blink: (lt % 3) > 2.85, bob: Math.sin(lt * 3) * 4 });
  const k = popIn(lt, c.word(0, 4) - 0.1); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 500, k, -4); burst(b, 0, 0, 240, PAL.red, 16); txt(b, 'MAYOR!', 0, 36, 110, '#fff'); }
  const y = popIn(lt, c.word(0, 9)); if (y > 0) { const b = el('g', {}, g); tf(b, 540, 800, y, 4); txt(b, '20 YEARS', 0, 0, 100, PAL.sun); }
};

SCENES.town = (g, lt, c, svg) => {
  mountains(g, svg); for (let i = 0; i < 6; i++) { const x = 120 + i * 160, h = 90 + (i % 3) * 30; el('rect', { x, y: 1100 - h, width: 110, height: h, fill: ['#c9744a', '#e0b050', '#6a9a8a'][i % 3], stroke: INK, 'stroke-width': 7 }, g); el('path', { d: `M${x - 8} ${1100 - h} L${x + 55} ${1100 - h - 50} L${x + 118} ${1100 - h} Z`, fill: '#7a4a3a', stroke: INK, 'stroke-width': 7, 'stroke-linejoin': 'round' }, g); }
  nameTag(g, 'TALKEETNA, ALASKA', 540, 400, popIn(lt, c.word(0, 0)));
  const k = popIn(lt, c.word(0, 4)); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 1480, k, -3); blob(b, { d: 'M-380 -90 L380 -90 L380 90 L-380 90Z', fill: '#fff' }); txt(b, 'NO OFFICIAL MAYOR', 0, 28, 84, PAL.red, { sw: 0 }); }
};

SCENES.stubbs = (g, lt, c, svg) => {
  skyBg(g, svg, '#ffd9a8', '#fff2d6'); ground(g, 1250, '#9bd17c', PAL.grassDark);
  const ct = cat(g, { hat: true, sash: true }); catPose(ct, { x: 540, y: 1560, s: 1.3, t: lt, blink: (lt % 3) > 2.85, bob: Math.sin(lt * 3) * 4 });
  const yr = lt < c.word(0, 7) ? '1997' : (lt < c.word(0, 11) ? '...' : '2017'); const b = el('g', {}, g); tf(b, 540, 560, 1, 0); txt(b, yr, 0, 0, 190, PAL.sun);
  nameTag(g, 'STUBBS', 540, 380, popIn(lt, c.word(0, 1) - 0.2));
};

SCENES.store = (g, lt, c, svg) => {
  skyBg(g, svg, '#cfe6ff', '#f4faff'); ground(g, 1300, '#e8f0f4', '#c8d8e0');
  el('rect', { x: 100, y: 560, width: 880, height: 740, fill: '#b5532f', stroke: INK, 'stroke-width': 10 }, g); el('rect', { x: 60, y: 500, width: 960, height: 90, fill: '#7a3a22', stroke: INK, 'stroke-width': 10 }, g);
  el('rect', { x: 220, y: 700, width: 220, height: 220, fill: '#bfe3ff', stroke: INK, 'stroke-width': 8 }, g); el('rect', { x: 640, y: 760, width: 190, height: 540, fill: '#6a3a22', stroke: INK, 'stroke-width': 8 }, g);
  txt(g, 'GENERAL STORE', 540, 580, 74, '#fff2d6'); const ct = cat(g, { hat: true, sash: true }); catPose(ct, { x: 540, y: 1440, s: 0.85, t: lt, bob: Math.sin(lt * 3) * 3 });
  const k = clamp((lt - c.word(0, 0)) / 1.4);
  [[120, '#d8574a', 'straw'], [250, '#4a8fd8', 'cap'], [840, '#6aa86a', 'flat'], [960, '#d8a84a', 'straw']].forEach(([x, col, hat], i) => { const p = tourist(g, col, hat); personPose(p, { x: lerp(x < 500 ? -150 : 1230, x, easeOut(k)), y: 1560 + (i % 2) * 20, s: 0.7, flip: x > 500, walk: k < 1 ? 2.4 : 0, t: lt, armR: -100, look: [x < 500 ? 0.8 : -0.8, 0] }); });
  const f = popIn(lt, c.word(0, 4)); if (f > 0) { const b = el('g', {}, g); tf(b, 540, 360, f, -3); txt(b, 'TOURISTS FROM EVERYWHERE', 0, 0, 62, PAL.sun); }
};

SCENES.end = (g, lt, c, svg) => {
  skyBg(g, svg, '#ffd9a8', '#fff2d6'); ground(g, 1250, '#9bd17c', PAL.grassDark); confetti(g, lt, 8, 50);
  const ct = cat(g, { hat: true, sash: true }); catPose(ct, { x: 540, y: 1500, s: 1.4, t: lt, blink: (lt % 3) > 2.85, bob: Math.abs(Math.sin(lt * 4)) * -10 });
  const k = popIn(lt, c.word(0, 1) - 0.1); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 520, k, -4); burst(b, 0, 0, 270, PAL.teal, 16); txt(b, 'BEST MAYOR EVER', 0, 30, 82, '#fff'); }
};
