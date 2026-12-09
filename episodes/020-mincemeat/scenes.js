// Episode 020 — Operation Mincemeat, 1943 (paper style placeholder uses sticker kit)
function sea(g, svg, top = '#6a8aa8', bot = '#c8dcea') { skyBg(g, svg, top, bot); }
function waves(g, y, t, col = '#3a6a8a') { for (let r = 0; r < 4; r++) { let d = `M-40 ${y + r * 80}`; for (let i = 1; i <= 24; i++) d += ` L${-40 + i * 50} ${y + r * 80 + Math.sin(i * 0.9 + t * 2 + r) * 14}`; d += ' L1100 2000 L-40 2000 Z'; blob(g, { d, fill: r % 2 ? '#4a7a9a' : col, 'stroke-width': 6 }); } }
function sub(g, x, y, s = 1, t = 0) { const u = el('g', {}, g); tf(u, x, y + Math.sin(t * 2) * 8, s);
  blob(u, { rx: 260, ry: 70, cx: 0, cy: 0, fill: '#4a525c' }); blob(u, { d: 'M-40 -60 L-20 -140 L60 -140 L80 -60Z', fill: '#5a626c', 'stroke-width': 7 }); blob(u, { d: 'M20 -140 L20 -190 L40 -190', fill: 'none' });
  for (let i = 0; i < 4; i++) blob(u, { cx: -150 + i * 100, cy: 4, r: 12, fill: '#e4b43a', 'stroke-width': 5 }); return u; }
function papers(g, x, y, s = 1, t = 0) { const p = el('g', {}, g); tf(p, x, y + Math.sin(t * 2 + x) * 6, s, Math.sin(t) * 6); blob(p, { d: 'M-90 -60 L90 -60 L90 60 L-90 60Z', fill: '#fff4d6' }); for (let i = 0; i < 4; i++) el('rect', { x: -70, y: -40 + i * 26, width: 120 + (i % 2) * 20, height: 10, rx: 4, fill: '#bfb89a' }, p); blob(p, { cx: 60, cy: 36, r: 14, fill: PAL.red, 'stroke-width': 5 }); return p; }
function officer(g, mouth = 'flat') { return makePerson(g, { hat: 'cap', color: '#3a5a8a', pants: '#2a3a5a', belt: true, armColor: '#3a5a8a', mouth }); }
function boat(g, x, y, s = 1, t = 0) { const b = el('g', {}, g); tf(b, x, y + Math.sin(t * 2) * 8, s, Math.sin(t * 1.4) * 3); blob(b, { d: 'M-200 -30 L200 -30 L150 60 L-150 60Z', fill: '#8a5a3a' }); blob(b, { d: 'M0 -30 L0 -260', fill: 'none', stroke: INK, 'stroke-width': 10 }); blob(b, { d: 'M10 -250 L120 -80 L10 -80Z', fill: '#fff4d6', 'stroke-width': 7 }); return b; }
function blobMap(g, x, y, s, col, label, k = 1) { const m = el('g', {}, g); tf(m, x, y, s * k); blob(m, { d: 'M-120 -40 Q-130 -100 -60 -110 Q20 -130 100 -70 Q140 -10 80 50 Q0 90 -80 60 Q-130 40 -120 -40Z', fill: col }); txt(m, label, 0, 16, 52, '#fff'); return m; }

SCENES.hook = (g, lt, c, svg) => { sea(g, svg); const s0 = clamp(lt / 4); sub(g, lerp(-200, 360, easeInOut(s0)), 1300, 1.1, lt); waves(g, 1380, lt); papers(g, 760, 1360, 1.3, lt);
  const k = popIn(lt, c.word(0, 4) - 0.1); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 560, k, -4); burst(b, 0, 0, 260, PAL.red, 16); txt(b, 'FAKE PAPERS', 0, 34, 110, '#fff'); } };
SCENES.who = (g, lt, c, svg) => { skyBg(g, svg, '#d8dce8', '#f4f6fb'); ground(g, 1320, '#a8b0bc', '#8a929e');
  const o = officer(g); personPose(o, { x: 280, y: 1560, s: 1.35, t: lt, look: [0.8, 0], armR: -30 });
  const id = el('g', {}, g); const k = popIn(lt, c.word(0, 8)); tf(id, 700, 1060, 1.1 * k, -3);
  blob(id, { d: 'M-230 -150 L230 -150 L230 150 L-230 150Z', fill: '#fff4d6' }); blob(id, { d: 'M-200 -120 L-80 -120 L-80 20 L-200 20Z', fill: '#cfd6e0', 'stroke-width': 6 }); txt(id, 'MAJOR', 40, -70, 54, INK, { sw: 0 }); txt(id, 'WILLIAM MARTIN', 0, 60, 52, INK, { sw: 0 });
  const t = popIn(lt, c.word(0, 6)); if (t > 0) { const b = el('g', {}, g); tf(b, 540, 520, t, -4); burst(b, 0, 0, 240, PAL.teal, 14); txt(b, 'MADE-UP OFFICER', 0, 30, 70, '#fff'); } };
SCENES.found = (g, lt, c, svg) => { sea(g, svg, '#f0c8a0', '#fff0dc'); waves(g, 1340, lt, '#5a8aa8'); boat(g, 340, 1330, 1.1, lt);
  const f = makePerson(g, { hat: 'straw', color: '#c9744a', pants: '#4a4f58', belt: false, armColor: '#c9744a', mouth: 'o' }); personPose(f, { x: 330, y: 1360, s: 0.7, t: lt, look: [0.8, 0], armR: -60 });
  const p = popIn(lt, c.word(0, 7)); papers(g, 800, 1100, 1.4 * Math.min(1, p), lt);
  blobMap(g, 740, 640, 1.0, '#4a8fd8', 'GREECE', popIn(lt, c.word(0, 15)) ); const k = popIn(lt, c.word(0, 13)); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 440, k, -4); burst(b, 0, 0, 230, PAL.red, 14); txt(b, 'INVADE GREECE?', 0, 30, 66, '#fff'); } };
SCENES.sicily = (g, lt, c, svg) => { sea(g, svg, '#8fb8d8', '#e0f0fa'); ground(g, 1500, '#d9c9a8', '#b9a888'); waves(g, 1250, lt, '#4a7a9a');
  blobMap(g, 380, 900, 1.5, '#7a9a5a', 'SICILY', popIn(lt, 0.2)); const a = clamp((lt - 0.8) / 1.2); el('path', { d: `M120 1400 L${120 + a * 200} ${1400 - a * 360}`, stroke: PAL.red, 'stroke-width': 24, 'stroke-linecap': 'round' }, g);
  const k = popIn(lt, c.word(0, 5)); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 520, k, -4); burst(b, 0, 0, 250, PAL.red, 16); txt(b, 'JULY 1943', 0, 34, 100, '#fff'); } };
SCENES.end = (g, lt, c, svg) => { skyBg(g, svg, '#d8d2e8', '#f2eef8'); ground(g, 1320, '#a8b0bc', '#8a929e');
  const s = el('g', {}, g); tf(s, 540, 1290, 1.3, Math.sin(lt * 1.4) * 3); blob(s, { d: 'M-10 0 L10 0 L10 -300 L-10 -300Z', fill: '#6a5a4a' }); blob(s, { d: 'M-260 -300 L260 -300 L260 -270 L-260 -270Z', fill: '#8a7a6a' });
  for (const sx of [-1, 1]) { el('path', { d: `M${sx * 240} -285 L${sx * 150} -140 M${sx * 240} -285 L${sx * 330} -140`, stroke: INK, 'stroke-width': 7 }, s); blob(s, { d: `M${sx * 150 - 20} -140 Q${sx * 240} -60 ${sx * 330 + 20} -140 Z`, fill: '#e0b070', 'stroke-width': 7 }); }
  txt(s, 'FACTS', -240, -180, 40, INK, { sw: 0 }); txt(s, 'LUCK', 240, -180, 40, INK, { sw: 0 });
  const k = popIn(lt, c.word(0, 6)); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 520, k, -4); burst(b, 0, 0, 250, PAL.teal, 16); txt(b, 'HARD TO MEASURE', 0, 30, 72, '#fff'); } };
