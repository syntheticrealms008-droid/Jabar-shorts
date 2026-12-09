// Episode 007 — The Kentucky Meat Shower (sticker style)
function meat(g, x, y, s = 1, r = 0, a = 1) {
  const m = el('g', { opacity: a }, g); tf(m, x, y, s, r);
  blob(m, { d: 'M-34 -8 Q-38 -36 -6 -40 Q24 -46 38 -18 Q48 8 24 26 Q-4 40 -28 24 Q-42 10 -34 -8Z', fill: '#e0566a', 'stroke-width': 7 });
  el('path', { d: 'M-18 -12 Q0 -26 20 -12 M-14 8 Q6 -2 22 8', stroke: '#ffd6dc', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, m); return m;
}
function farmhouse(g, x, y, s = 1) {
  const h = el('g', {}, g); tf(h, x, y, s);
  el('rect', { x: 120, y: -330, width: 50, height: 120, fill: '#8a4a3a', stroke: INK, 'stroke-width': 8 }, h);
  el('rect', { x: -170, y: -200, width: 340, height: 200, fill: '#ecc99c', stroke: INK, 'stroke-width': 8 }, h);
  blob(h, { d: 'M-200 -196 L0 -340 L200 -196 Z', fill: '#b85a44' });
  el('rect', { x: -40, y: -120, width: 70, height: 120, rx: 8, fill: '#7a4a2a', stroke: INK, 'stroke-width': 7 }, h);
  el('rect', { x: 70, y: -160, width: 70, height: 70, fill: '#bfe3ff', stroke: INK, 'stroke-width': 7 }, h);
  el('path', { d: 'M105 -160 L105 -90 M70 -125 L140 -125', stroke: INK, 'stroke-width': 6 }, h);
}
function kettle(g, x, y, s, t) {
  const k = el('g', {}, g); tf(k, x, y, s);
  for (let i = 0; i < 3; i++) blob(k, { d: `M${-60 + i * 60} 0 Q${-40 + i * 60 + Math.sin(t * 9 + i) * 10} -70 ${-60 + i * 60 + 30} 0 Z`, fill: i % 2 ? PAL.sun : '#ff8a3a', 'stroke-width': 6 });
  blob(k, { d: 'M-110 -40 Q-120 -200 0 -205 Q120 -200 110 -40 Q60 -10 0 -10 Q-60 -10 -110 -40Z', fill: '#2f2f38' });
  blob(k, { rx: 100, ry: 22, cx: 0, cy: -190, fill: '#f4ede0' });
  for (let i = 0; i < 4; i++) { const ph = (t * 0.9 + i * 0.25) % 1; blob(k, { cx: -60 + i * 40 + Math.sin(t * 5 + i) * 8, cy: -200 - ph * 120, r: 12 + 10 * (1 - ph), fill: '#fff', 'stroke-width': 5, opacity: 1 - ph }); }
}
function woman(g, mood = 'smile') { const p = makePerson(g, { hat: 'bun', color: '#7a4a8a', pants: '#5a3a6a', belt: false, armColor: '#7a4a8a', hairColor: '#7a4a24', mouth: mood });
  el('rect', { x: -52, y: -150, width: 104, height: 112, rx: 12, fill: '#fff', stroke: INK, 'stroke-width': 6 }, p.torso); return p; }
function vulture(g) {
  const v = el('g', {}, g); const wl = el('g', {}, v), wr = el('g', {}, v);
  for (const [w, sd] of [[wl, -1], [wr, 1]]) blob(w, { d: `M0 0 Q${sd * 120} -150 ${sd * 300} -60 L${sd * 270} -20 L${sd * 290} 20 L${sd * 220} 30 L${sd * 230} 70 Q${sd * 110} 40 0 70 Z`, fill: '#2a201e' });
  blob(v, { cx: 0, cy: 20, rx: 80, ry: 70, fill: '#3b2d2a' }); blob(v, { d: 'M-20 -40 Q-26 -100 0 -130 Q26 -100 20 -40 Z', fill: '#e08a7a' });
  const head = el('g', {}, v); tf(head, 0, -138);
  blob(head, { cx: 0, cy: 0, r: 40, fill: '#e08a7a' }); blob(head, { d: 'M10 10 Q70 8 66 50 Q40 34 10 38 Z', fill: PAL.sun });
  const e = eye(head, -4, -8, 16); return { g: v, wl, wr, head, eye: e };
}
function vulturePose(v, { x = 0, y = 0, s = 1, flip = false, flap = 0, t = 0, look = [0.6, 0] } = {}) {
  tf(v.g, x, y, flip ? -s : s, 0, s); const f = flap ? Math.sin(t * flap * Math.PI * 2) : 0; tf(v.wl, -50, 0, 1, -f * 22); tf(v.wr, 50, 0, 1, f * 22); v.eye.look(look[0], look[1]);
}
function labBg(g) { el('rect', { x: -100, y: -100, width: 1280, height: 2120, fill: '#efe3c6' }, g); el('rect', { x: -100, y: 1300, width: 1280, height: 700, fill: '#b9a47a' }, g); el('rect', { x: 120, y: 700, width: 280, height: 180, fill: '#bfe3ff', stroke: INK, 'stroke-width': 8 }, g); }
function microscope(g, x, y, s) {
  const m = el('g', {}, g); tf(m, x, y, s); el('rect', { x: -110, y: -30, width: 220, height: 40, rx: 10, fill: '#3a3f47', stroke: INK, 'stroke-width': 8 }, m);
  inkLine(m, 'M60 -30 Q120 -150 40 -280', '#4a5058', 36); el('rect', { x: -50, y: -330, width: 60, height: 210, rx: 12, fill: '#6a7078', stroke: INK, 'stroke-width': 8, transform: 'rotate(16 -20 -220)' }, m);
  blob(m, { cx: -70, cy: -110, rx: 70, ry: 14, fill: '#e8e8e8' }); return m;
}
function skyFarm(g, svg, ground0 = 1250) { skyBg(g, svg, '#5bbcf5', '#cdeeff'); cloud(g, 200, 300, 1.2); cloud(g, 820, 460, 1.0); ground(g, ground0, '#9bd17c', PAL.grassDark); }
function chunksRain(g, lt, n, seed, from = 0, ground0 = 1330) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const x = 80 + r() * 920, t0 = from + i * 0.26, d = 0.95, k = (lt - t0) / d; if (k < 0) continue;
    if (k < 1) meat(g, x, lerp(-80, ground0, k * k), 0.9, k * 540 + i * 40); else { meat(g, x, ground0 + 20 + (i % 3) * 30, 0.9, i * 50, 1); if (k < 1.25) burst(g, x, ground0, 50, '#e0566a', 8); } }
}

SCENES.hook = (g, lt, c, svg) => {
  skyFarm(g, svg); farmhouse(g, 250, 1260, 1.25);
  const p = woman(g, 'o'); personPose(p, { x: 760, y: 1400, s: 1.05, look: [0, -0.9], armR: -150, armL: 150, brow: 1, bob: wobble(lt, 6, 5) });
  chunksRain(g, lt + 1.2, 16, 4);
};

SCENES.soap = (g, lt, c, svg) => {
  skyFarm(g, svg); farmhouse(g, 780, 1250, 1.2);
  kettle(g, 560, 1380, 1.2, lt);
  const p = woman(g, 'smile'); personPose(p, { x: 280, y: 1400, s: 1.1, flip: false, armR: -40 + Math.sin(lt * 5) * 25, look: [0.8, 0.2] });
  inkLine(p.armR, 'M14 104 L230 40', '#8a5a2b', 12);
  nameTag(g, 'MRS. CROUCH', 540, 470, popIn(lt, c.word(0, 0)));
};

SCENES.fall = (g, lt, c, svg) => {
  skyFarm(g, svg); farmhouse(g, 780, 1250, 1.2); kettle(g, 560, 1380, 1.2, lt);
  const p = woman(g, 'o'); const sh = lt > 0.5;
  personPose(p, { x: 280, y: 1400, s: 1.1, look: [0, sh ? -0.9 : 0], armR: sh ? -150 : -40, armL: sh ? 150 : 0, brow: sh ? 1.2 : 0, bob: sh ? wobble(lt, 7, 5) : 0 });
  chunksRain(g, lt, 14, 9, 0.3);
  const k = popIn(lt, c.word(0, 1)); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 560, k, -4); txt(b, 'MEAT?!', 0, 0, 130, '#fff'); }
};

SCENES.taste = (g, lt, c, svg) => {
  skyBg(g, svg, '#8fd3ff', '#e6f6ff'); ground(g, 1250, '#9bd17c', PAL.grassDark);
  [[300, 'straw', false], [780, 'flat', true]].forEach(([x, hat, fl], i) => {
    const p = makePerson(g, { hat, color: i ? '#6a7a9a' : '#9a6a4a', pants: '#4a4a52', mustache: true, belt: false, armColor: i ? '#6a7a9a' : '#9a6a4a' });
    const chew = lt > c.word(0, 3);
    personPose(p, { x, y: 1380, s: 1.0, flip: fl, look: [0, 0.4], armR: -120, brow: 0.5, bob: chew ? wobble(lt, 5, 6, i) : 0 }); p.mouth.set(chew ? (i ? 'smug' : 'grin') : 'smile');
    meat(p.armR, 18, 150, 0.7, 10);
  });
  const a = popIn(lt, c.word(0, 10)), b = popIn(lt, c.word(0, 12));
  if (a > 0) { const t = el('g', {}, g); tf(t, 300, 700, a, -5); txt(t, 'MUTTON?', 0, 0, 100, '#fff'); }
  if (b > 0) { const t = el('g', {}, g); tf(t, 770, 560, b, 5); txt(t, 'VENISON?', 0, 0, 100, PAL.sun); }
};

SCENES.lab = (g, lt, c, svg) => {
  labBg(g); microscope(g, 760, 1380, 1.15);
  const p = makePerson(g, { hat: 'hair', color: '#fff', pants: '#3a4a6a', belt: false, armColor: '#fff', hairColor: '#7a5a3a', mouth: 'flat' });
  personPose(p, { x: 380, y: 1400, s: 1.05, flip: false, look: [0.9, 0.3], armR: -70, brow: 0.8, tilt: 4 });
  [-30, 30].forEach(dx => el('circle', { cx: dx, cy: -10, r: 30, fill: 'none', stroke: INK, 'stroke-width': 6 }, p.head));
  const items = [['LUNG', 3], ['MUSCLE', 4], ['CARTILAGE', 6]];
  const board = el('g', {}, g); tf(board, 540, 480); el('rect', { x: -380, y: -90, width: 760, height: 420, rx: 20, fill: '#fff', stroke: INK, 'stroke-width': 9 }, board);
  items.forEach(([s, w], i) => { const k = popIn(lt, c.word(0, w)), y = 20 + i * 120; txt(board, s, -330, y + 30, 72, INK, { anchor: 'start', sw: 0 });
    if (k > 0) { const ck = el('g', {}, board); tf(ck, 290, y, k); el('path', { d: 'M-40 0 L-10 36 L50 -40', stroke: PAL.teal, 'stroke-width': 18, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ck); } });
};

SCENES.culprit = (g, lt, c, svg) => {
  skyBg(g, svg, '#5bbcf5', '#cdeeff'); cloud(g, 220, 380, 1.3); cloud(g, 800, 560, 1.1); ground(g, 1320, '#9bd17c', PAL.grassDark);
  const k = popIn(lt, c.word(0, 3) - 0.1, 0.35);
  if (k < 0.05) for (let i = 0; i < 3; i++) { const q = el('g', {}, g); tf(q, 260 + i * 270, 700 + Math.sin(lt * 4 + i) * 20, 1, i * 8 - 8); txt(q, '?', 0, 0, 220 + i * 20, PAL.sun); }
  else { const v = vulture(g); vulturePose(v, { x: 540, y: 900, s: 1.4 * k, flap: 1.3, t: lt, look: [0.7, 0.1] }); const b = el('g', {}, g); tf(b, 540, 1290, k, -3); burst(b, 0, 0, 220, PAL.red, 14); txt(b, 'VULTURES!', 0, 36, 100, '#fff'); }
};

SCENES.vomit = (g, lt, c, svg) => {
  skyBg(g, svg, '#5bbcf5', '#cdeeff'); cloud(g, 180, 300, 1.1); cloud(g, 860, 700, 1.3);
  const scared = lt > c.word(0, 3) - 0.1, up = clamp((lt - c.word(0, 8)) / 1.0);
  const v = vulture(g); vulturePose(v, { x: 540 + Math.sin(lt * 30) * (scared && up < 0.1 ? 8 : 0), y: lerp(1000, 120, easeIn(up)), s: 1.15, flap: scared ? 2.2 : 1.0, t: lt, look: [scared ? 0 : 0.7, scared ? -0.6 : 0] });
  if (scared) { const b = el('g', {}, g); tf(b, 800, 520, popIn(lt, c.word(0, 3) - 0.1), 6); txt(b, '!!!', 0, 0, 150, PAL.sun); }
  const sp = c.word(0, 5);
  if (lt > sp && up < 0.6) for (let i = 0; i < 6; i++) { const ph = (lt - sp - i * 0.14) / 0.8; if (ph > 0 && ph < 1) meat(g, 600 + i * 22 + ph * 60, 1050 + ph * 700, 0.6, ph * 400); }
  const k = popIn(lt, c.word(0, 10) - 0.1); if (k > 0) { const t = el('g', {}, g); tf(t, 540, 1480, k, -4); txt(t, 'LIGHTER!', 0, 0, 130, '#fff'); }
};

SCENES.end = (g, lt, c, svg) => {
  skyFarm(g, svg); farmhouse(g, 800, 1250, 1.1);
  const p = woman(g, 'frown'); personPose(p, { x: 360, y: 1400, s: 1.15, look: [0, 0.3], armR: -20, armL: 20, brow: -1.2, tilt: wobble(lt, 1.2, 3) });
  meat(p.head, 10, -150, 0.9, -12);
  const a = popIn(lt, c.word(0, 3) - 0.05); if (a > 0) { const t = el('g', {}, g); tf(t, 700, 620, a, 5); txt(t, 'PROBABLY', 0, 0, 110, PAL.sun); }
  const b = popIn(lt, c.word(0, 5) - 0.05); if (b > 0) { const t = el('g', {}, g); tf(t, 540, 820, b, -4); burst(t, 0, 0, 260, PAL.teal, 16); txt(t, 'VULTURE VOMIT', 0, 30, 88, '#fff'); }
};
