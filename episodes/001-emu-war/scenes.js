// Episode 001 — The Emu War (1932). Each scene redraws itself from local time lt.
function slouchHat(parent, s = 1) {
  const h = el('g', {}, parent); tf(h, 0, 0, s);
  blob(h, { d: 'M-50 0 Q-46 -62 0 -64 Q46 -62 50 0 Z', fill: PAL.olive, 'stroke-width': 7 });
  blob(h, { rx: 92, ry: 16, cx: 10, cy: 0, fill: PAL.olive, 'stroke-width': 7 });
  blob(h, { d: 'M-50 -2 Q-74 -56 -54 -84 Q-36 -52 -30 -4 Z', fill: PAL.olive, 'stroke-width': 6 });
  blob(h, { cx: -52, cy: -50, r: 9, fill: PAL.sun, 'stroke-width': 4 });
  return h;
}
function outback(g, svg, horizon = 1000) {
  skyBg(g, svg, '#5bbcf5', '#bfe9ff');
  cloud(g, 220, 300, 0.9); cloud(g, 820, 210, 0.7);
  ground(g, horizon, PAL.dirt, PAL.dirtDark);
}
function label(g, s, x, y, size = 70, fill = '#fff') { return txt(g, s, x, y, size, fill); }

SCENES.hook = (g, lt, c, svg) => {
  el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: '#4fb3f6' }, g);
  el('path', { d: 'M640 -200 L1280 -200 L1280 2200 L380 2200 Z', fill: '#f4a261', stroke: INK, 'stroke-width': 12 }, g);
  australia(g, 280, 600, 480, '#7fd1ff');
  // year stamp
  const yk = popIn(lt, c.word(0, 1) - 0.1);
  if (yk > 0) { const yg = el('g', {}, g); tf(yg, 540, 330, yk, -4); txt(yg, '1932', 0, 0, 190, PAL.sun); }
  // soldier (Australia)
  const sIn = easeOut(lt / 0.35);
  if (sIn > 0) {
    const p = makePerson(g, { hat: 'slouch', mouth: lt > c.word(0, 7) ? 'o' : 'smug' });
    personPose(p, { x: lerp(-300, 250, sIn), y: 1260, s: 1.35, bob: wobble(lt, 1.2, 4), look: [0.8, 0], brow: lt > c.word(0, 7) ? -1.4 : 0.6 });
    label(g, 'AUSTRALIA', lerp(-300, 250, sIn), 1320, 62);
  }
  // VS burst
  const vk = popIn(lt, c.word(0, 5) - 0.05, 0.3);
  if (vk > 0) { const v = el('g', {}, g); tf(v, 540, 760, vk, wobble(lt, 0.8, 6)); burst(v, 0, 0, 150, PAL.red); txt(v, 'VS', 0, 42, 130, '#fff'); }
  // emu
  const eIn = easeOut((lt - c.word(0, 7) + 0.15) / 0.4);
  if (eIn > 0) {
    const e = makeEmu(g);
    emuPose(e, { x: lerp(1400, 810, eIn), y: 1260, s: 1.0, flip: true, bob: wobble(lt, 2, 6), look: [0.9, 0.2] });
    label(g, 'EMUS?!', lerp(1400, 810, eIn), 1320, 62, PAL.sun);
  }
};

SCENES.farm = (g, lt, c, svg) => {
  skyBg(g, svg); sun(g, 880, 330, 90); cloud(g, 200, 520, 0.8);
  ground(g, 960, '#e8c85a', '#cfa93a');
  wheatPatch(g, 540, 1010, 26, 3, 0.75);
  const spots = [[200, 1130, .66], [560, 1110, .64], [880, 1140, .62], [330, 1300, .86], [760, 1310, .84]];
  spots.forEach(([x, y, s], i) => {
    const e = makeEmu(g);
    const pk = Math.max(0, Math.sin(lt * 5 + i * 1.7)) ** 2;
    emuPose(e, { x, y, s, flip: i % 2 === 1, peck: pk, look: [0.6, 0.8] });
  });
  wheatPatch(g, 540, 1380, 30, 9, 0.95);
  // counter
  const n = Math.round(20000 * easeOut(lt / 1.0));
  const cg = el('g', {}, g); tf(cg, 540, 330, 1 + 0.08 * Math.sin(lt * 9) * (lt < 1 ? 1 : 0));
  txt(cg, n.toLocaleString('en-US'), 0, 0, 170, PAL.sun);
  txt(cg, 'HUNGRY EMUS', 0, 100, 74, '#fff');
};

SCENES.army = (g, lt, c, svg) => {
  outback(g, svg);
  const smug = lt > c.line(1) - 0.1;
  const xs = [190, 540, 880];
  xs.forEach((fx, i) => {
    const k = (lt - i * 0.18) / 1.2;
    const x = lerp(-350 - i * 120, fx, easeOut(k));
    const walking = k < 1;
    const p = makePerson(g, { hat: 'slouch', mouth: smug ? 'smug' : 'flat', mustache: i === 1 });
    personPose(p, { x, y: 1300 + (i === 1 ? 20 : 0), s: i === 1 ? 1.35 : 1.12, walk: walking ? 2.2 : 0, t: lt, look: smug ? [0.2, -0.1] : [0.9, 0],
      brow: smug ? 0.8 : 0, tilt: smug && i === 1 ? -5 : 0, armR: i === 1 && lt > c.word(0, 6) ? -60 : 0 });
    if (i === 1 && lt > c.word(0, 6) - 0.1) {
      const gk = popIn(lt, c.word(0, 6) - 0.1, 0.3);
      const gun = makeGun(p.prop); tf(p.prop, 40, -150, gk, -8);
      if (lt < c.word(0, 6) + 0.6) { const b = el('g', {}, g); tf(b, x + 190, 1080, gk); burst(b, 0, 0, 90, '#fff', 10); }
    }
  });
  if (smug) {
    const sk = popIn(lt, c.line(1), 0.3);
    for (const [sx, sy, ss] of [[640, 860, 1], [700, 780, 0.6], [430, 820, 0.7]]) {
      const st = el('g', {}, g); tf(st, sx, sy, ss * sk * (0.85 + 0.15 * Math.sin(lt * 10)), lt * 40);
      burst(st, 0, 0, 40, '#fff', 4);
    }
    const bk = popIn(lt, c.line(1) + 0.1, 0.35);
    const bub = el('g', {}, g); tf(bub, 540, 420, bk, -3);
    blob(bub, { d: 'M-260 -110 L260 -110 Q300 -110 300 -70 L300 60 Q300 100 260 100 L40 100 L0 170 L-30 100 L-260 100 Q-300 100 -300 60 L-300 -70 Q-300 -110 -260 -110 Z', fill: '#fff', 'stroke-width': 10 });
    txt(bub, 'EASY.', 0, 40, 130, INK, { sw: 0 });
  }
};

SCENES.scatter = (g, lt, c, svg) => {
  outback(g, svg);
  const split = c.word(0, 3) - 0.1;
  const dirs = [[-1, -0.1], [1, -0.15], [-1, 0.25], [1, 0.3], [-0.6, -0.35], [0.7, -0.4], [0.2, 0.45]];
  const r = rng(11);
  dirs.forEach(([dx, dy], i) => {
    const bx = 540 + (r() - 0.5) * 300, by = 1250 + (r() - 0.5) * 120;
    const run = lt > split;
    const d = run ? (lt - split) * (190 + i * 30) : 0;
    const x = bx + dx * d, y = by + dy * d * 0.35;
    if (run && i % 2 === 0) dust(g, x - dx * 150, y - 10, 1.0, 1 - ((lt - split) * 2 % 1));
    const e = makeEmu(g);
    emuPose(e, { x, y, s: 0.75, flip: dx < 0, run: run ? 4 : 0, t: lt + i * 0.13, bob: run ? 0 : wobble(lt, 1.5, 5, i * 0.2), look: [0.8, 0] });
    if (run) speedLines(g, x - dx * 190, y - 220, 160, 3, i + 5, 0.9);
  });
  // NOPE stamp
  const nk = popIn(lt, 0, 0.25);
  if (lt < split + 0.4) { const n = el('g', {}, g); tf(n, 540, 420, nk * 1.1, -12); op(n, 1 - clamp((lt - split) / 0.4));
    blob(n, { d: 'M-300 -110 L300 -110 L300 110 L-300 110 Z', fill: 'none', stroke: PAL.red, 'stroke-width': 22 }); txt(n, 'NOPE', 0, 60, 190, PAL.red, { sw: 0 }); }
  // 30 MPH sign
  const mk = popIn(lt, c.word(0, 10) - 0.1, 0.35);
  if (mk > 0) {
    const sgn = el('g', {}, g); tf(sgn, 540, 470, mk, wobble(lt, 3, 4));
    blob(sgn, { d: 'M-190 -170 L190 -170 Q220 -170 220 -140 L220 140 Q220 170 190 170 L-190 170 Q-220 170 -220 140 L-220 -140 Q-220 -170 -190 -170 Z', fill: '#fff', 'stroke-width': 14 });
    txt(sgn, '30', 0, 50, 200, INK, { sw: 0 }); txt(sgn, 'MPH', 0, 135, 70, INK, { sw: 0 });
  }
};

SCENES.truck = (g, lt, c, svg) => {
  const part2 = lt > c.line(1) - 0.1;
  outback(g, svg, 960);
  // road + scrolling dashes
  el('path', { d: 'M-200 1160 L1280 1160 L1280 1340 L-200 1340 Z', fill: '#d18a45', stroke: INK, 'stroke-width': 10 }, g);
  const off = part2 ? (lt * 900) % 240 : 0;
  for (let x = -240; x < 1320; x += 240) el('rect', { x: x - off, y: 1242, width: 110, height: 16, rx: 8, fill: '#fff1d6' }, g);
  // emus running away (part 2)
  if (part2) {
    const pt = lt - c.line(1);
    [[740, 1230], [880, 1270], [990, 1220]].forEach(([x0, y0], i) => {
      const e = makeEmu(g);
      emuPose(e, { x: x0 + pt * (40 + i * 12), y: y0, s: 0.56, run: 4.5, t: lt + i * 0.2, look: [-0.9, 0] });
    });
  }
  // truck
  const tin = easeOut(lt / 1.2);
  const bumpy = part2 ? 1 : 0.15;
  const bump = Math.abs(Math.sin(lt * 9)) * 26 * bumpy, rot = Math.sin(lt * 7.3) * 5 * bumpy;
  const tx = part2 ? 360 + Math.sin(lt * 1.3) * 20 : lerp(-600, 420, tin);
  if (part2) for (let i = 0; i < 3; i++) dust(g, tx - 430 - i * 100, 1270 - i * 35, 0.9 + i * 0.3, 0.8 - i * 0.2);
  const truck = makeTruck(g);
  tf(truck.g, tx, 1320 - bump, 1.2, rot);
  truck.wheels.forEach((w, i) => tf(w, i ? 230 : -200, -38, 1, lt * 400));
  // gunner + gun on the bed
  const gk = popIn(lt, c.word(0, 4) - 0.15, 0.3);
  if (gk > 0) {
    const hop = part2 ? Math.abs(Math.sin(lt * 9 + 1)) * 60 : 0;
    const p = makePerson(truck.bed, { hat: 'slouch', mouth: part2 ? 'o' : 'smile' });
    personPose(p, { x: 20, y: -hop, s: 0.62 * gk, tilt: part2 ? Math.sin(lt * 11) * 14 : 0,
      look: part2 ? [Math.sin(lt * 13), Math.cos(lt * 11)] : [0.8, 0], brow: part2 ? -1 : 0.4 });
    const gun = makeGun(truck.bed); tf(gun, 120, -170 - hop * 0.6, 0.9 * gk, part2 ? Math.sin(lt * 15) * 22 : -6);
  }
  // BUMP pops
  if (part2) {
    const hits = [c.word(1, 9), c.word(1, 10), c.word(1, 11)];
    hits.forEach((h, i) => { const k = popIn(lt, h, 0.2); if (k > 0 && lt < h + 0.5) { const b = el('g', {}, g); tf(b, [260, 560, 400][i], [700, 640, 560][i], k, [-10, 8, -4][i]); op(b, 1 - clamp((lt - h - 0.3) / 0.2)); txt(b, 'BUMP!', 0, 0, 110, PAL.sun); } });
  }
};

SCENES.bullets = (g, lt, c, svg) => {
  el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: '#17636b' }, g);
  blob(g, { cx: 540, cy: 860, r: 520, fill: '#1f7d86', 'stroke-width': 0 });
  const start = 0.25, gap = 0.11;
  for (let i = 0; i < 10; i++) {
    const t0 = start + i * gap; if (lt < t0) continue;
    const row = Math.floor(i / 5), col = i % 5;
    const fx = 200 + col * 170, fy = 700 + row * 260;
    const k = easeOut((lt - t0) / 0.25);
    const b = makeBullet(g); tf(b, fx, lerp(fy - 500, fy, k), 1.8, (1 - k) * 30);
  }
  const ck = popIn(lt, c.word(0, 6) - 0.05, 0.3);
  if (ck > 0) { const t = el('g', {}, g); tf(t, 540, 380, ck); txt(t, '10 BULLETS', 0, 0, 140, PAL.sun); }
  const ek = popIn(lt, c.word(0, 9) - 0.1, 0.35);
  if (ek > 0) {
    const t = el('g', {}, g); tf(t, 320, 1170, ek, -3); txt(t, '= 1 EMU', 0, 0, 130, '#fff');
    const e = makeEmu(g); emuPose(e, { x: 800, y: 1310, s: 0.62 * ek, bob: wobble(lt, 1.5, 4), look: [-0.9, -0.3] });
  }
};

SCENES.quote = (g, lt, c, svg) => {
  outback(g, svg);
  const p = makePerson(g, { hat: 'cap', mustache: true, color: '#9c8a5a', mouth: Math.sin(lt * 14) > 0 ? 'o' : 'flat' });
  personPose(p, { x: 220, y: 1320, s: 1.3, look: [0.9, -0.1], brow: -0.6, armR: -40 + wobble(lt, 1.5, 10) });
  const qk = popIn(lt, 0.15, 0.35);
  const q = el('g', {}, g); tf(q, 540, 430, qk, -2);
  blob(q, { d: 'M-440 -200 L440 -200 Q470 -200 470 -170 L470 170 Q470 200 440 200 L-440 200 Q-470 200 -470 170 L-470 -170 Q-470 -200 -440 -200 Z', fill: PAL.cream, 'stroke-width': 12 });
  txt(q, '“...THE INVULNERABILITY', 0, -70, 66, INK, { sw: 0 });
  txt(q, 'OF TANKS.”', 0, 30, 110, PAL.red, { sw: 0 });
  txt(q, '— MAJOR G.P.W. MEREDITH, EMU WAR COMMANDER', 0, 130, 40, '#555', { sw: 0, font: 'Fred' });
  const tk = easeOut((lt - c.word(0, 10) + 0.4) / 0.5);
  if (tk > 0) {
    const x = lerp(1350, 780, tk);
    const tread = makeTread(g); tf(tread.g, x, 1330, 0.85);
    const e = makeEmu(g); emuPose(e, { x: x + 25, y: 1265, s: 0.85, flip: true, look: [0.9, 0.1], bob: wobble(lt, 6, 3) });
    const barrel = el('g', {}, g); tf(barrel, x - 90, 1050, 0.85);
    blob(barrel, { d: 'M0 -16 L-220 -16 L-220 16 L0 16 Z', fill: '#4b5320', 'stroke-width': 7 });
    if (lt > c.word(0, 11) + 0.15) { const pf = (lt - c.word(0, 11) - 0.15); dust(g, x - 300 - pf * 120, 1050 - pf * 60, 0.8 + pf, 1 - clamp(pf / 0.8)); }
  }
};

SCENES.retreat = (g, lt, c, svg) => {
  skyBg(g, svg, '#6a4c93', '#ff9a5a');
  sun(g, 540, 980, 170);
  ground(g, 1000, '#c4743a', '#a65d2a');
  const e = makeEmu(g); emuPose(e, { x: 900, y: 1180, s: 0.6, flip: true, look: [0.9, 0], bob: wobble(lt, 1, 3) });
  [0, 1, 2].forEach(i => {
    const x = lerp(520 + i * 170, 60 + i * 170, lt / 2.4);
    const p = makePerson(g, { hat: 'slouch', mouth: 'frown' });
    personPose(p, { x, y: 1320 - (i === 1 ? 10 : 0), s: 1.05, flip: true, walk: 1.3, t: lt + i * 0.3, look: [0.6, 0.5], brow: -1.6 });
    if (i === 1) { const f = makeFlag(p.prop); tf(p.prop, 70, -140, 1.5, -6); f.cloth.setAttribute('d', `M4 -196 Q50 ${-214 + wobble(lt, 2, 10)} 96 -196 L96 -130 Q50 ${-148 + wobble(lt, 2, 10)} 4 -130 Z`); }
  });
};

SCENES.victory = (g, lt, c, svg) => {
  el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: '#ffb347' }, g);
  const rays = el('g', {}, g); tf(rays, 540, 900, 1, lt * 20);
  for (let i = 0; i < 16; i++) el('path', { d: 'M0 0 L120 -1600 L-120 -1600 Z', fill: '#ffd23f', transform: `rotate(${i * 22.5})` }, rays);
  ground(g, 1080, PAL.grass, PAL.grassDark);
  // scoreboard
  const sk = popIn(lt, 0.1, 0.4);
  const sb = el('g', {}, g); tf(sb, 540, 400, sk);
  blob(sb, { d: 'M-430 -170 L430 -170 Q460 -170 460 -140 L460 140 Q460 170 430 170 L-430 170 Q-460 170 -460 140 L-460 -140 Q-460 -170 -430 -170 Z', fill: '#2b2d42', 'stroke-width': 12 });
  txt(sb, 'EMUS', -230, -70, 70, '#fff'); txt(sb, 'AUSTRALIA', 230, -70, 70, '#fff');
  txt(sb, '1', -230, 110, 190, PAL.sun); txt(sb, '0', 230, 110, 190, '#ff6b6b');
  el('path', { d: 'M0 -130 L0 140', stroke: '#555', 'stroke-width': 8 }, sb);
  // celebrating emus
  [[230, 1300, 0.72, 0], [540, 1330, 0.9, 1], [850, 1300, 0.72, 2]].forEach(([x, y, s, i]) => {
    const hop = Math.abs(Math.sin(lt * 4.5 + i)) * 70;
    const e = makeEmu(g);
    emuPose(e, { x, y: y - hop, s, flip: i === 2, look: [0.5, -0.6], tilt: Math.sin(lt * 4.5 + i) * 6 });
    if (i === 1) slouchHat(e.hatSlot, 0.95);
  });
  confetti(g, lt, 7, 70);
};
