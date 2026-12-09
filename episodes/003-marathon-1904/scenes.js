// Episode 003 — The 1904 Olympic Marathon (sticker style)
function oldCar(parent) { // 1900s open automobile, origin ground center
  const g = el('g', {}, parent);
  const body = el('g', {}, g);
  blob(body, { d: 'M-190 -70 L150 -70 L170 -150 L230 -150 L240 -70 L250 -40 L-200 -40 Z', fill: '#c0392b' });
  blob(body, { d: 'M-190 -70 L-190 -190 Q-190 -200 -170 -200 L-120 -200 L-110 -70 Z', fill: '#8e2a20' });
  blob(body, { cx: 246, cy: -120, r: 18, fill: PAL.brass, 'stroke-width': 6 });
  inkLine(body, 'M120 -70 L150 -170', '#2b2b2b', 10);
  blob(body, { cx: 150, cy: -172, rx: 30, ry: 10, fill: '#2b2b2b', 'stroke-width': 5 });
  const wheels = [];
  for (const [wx, r] of [[-130, 60], [190, 50]]) {
    const w = el('g', {}, g); tf(w, wx, -r + 4);
    blob(w, { cx: 0, cy: 0, r, fill: '#3b3b3b' }); blob(w, { cx: 0, cy: 0, r: r - 14, fill: '#e8d9b0', 'stroke-width': 5 });
    const sp = el('g', {}, w); for (let i = 0; i < 6; i++) el('path', { d: `M0 0 L0 ${-(r - 14)}`, stroke: INK, 'stroke-width': 5, transform: `rotate(${i * 60})` }, sp);
    blob(w, { cx: 0, cy: 0, r: 9, fill: PAL.brass, 'stroke-width': 4 });
    wheels.push(sp);
  }
  const seat = el('g', {}, g); tf(seat, -60, -70);
  return { g, body, wheels, seat };
}
function runner(g, bib = '', shirt = '#f4f4f4') { return makePerson(g, { hat: 'hair', color: shirt, armColor: PAL.skin, belt: false, pants: '#2f4f7f', bib }); }
function roadBg(g, svg, sky = ['#5bbcf5', '#cdeeff']) {
  skyBg(g, svg, sky[0], sky[1]);
  ground(g, 1000, '#9bd17c', PAL.grassDark);
  el('path', { d: 'M-200 1120 L1280 1080 L1280 1400 L-200 1440 Z', fill: '#d9a066', stroke: INK, 'stroke-width': 10 }, g);
}
function sweat(g, x, y, t, n = 3) { for (let i = 0; i < n; i++) { const ph = (t * 1.6 + i / n) % 1; blob(g, { d: 'M0 -18 Q12 0 0 10 Q-12 0 0 -18Z', fill: '#7fd1ff', 'stroke-width': 4, transform: `translate(${x + (i - 1) * 40 + ph * 30 * (i - 1)} ${y + ph * 80}) scale(${1 - ph * 0.4})` }); } }
function nameTag(g, s, x, y, k, color = PAL.navy) { if (k <= 0) return; const t = el('g', {}, g); tf(t, x, y, k, -3); const w = s.length * 40 + 60; el('rect', { x: -w / 2, y: -50, width: w, height: 90, rx: 16, fill: color, stroke: INK, 'stroke-width': 8 }, t); txt(t, s, 0, 22, 64, '#fff', { sw: 0 }); }

SCENES.hook = (g, lt, c, svg) => {
  roadBg(g, svg);
  for (const px of [80, 1000]) inkLine(g, `M${px} 1120 L${px} 470`, '#8a5a2b', 14);
  el('rect', { x: 80, y: 470, width: 920, height: 120, fill: '#fff4d6', stroke: INK, 'stroke-width': 10 }, g);
  txt(g, 'ST. LOUIS  1904', 540, 560, 84, PAL.red, { sw: 0 });
  const dk = lt > c.word(0, 7) - 0.05;
  [[210, '#f4f4f4'], [540, '#ffe08a'], [870, '#bfe3ff']].forEach(([x, col], i) => {
    const p = runner(g, '', col);
    personPose(p, { x: x + (dk ? Math.sin(lt * 40 + i) * 6 : 0), y: 1320, s: 1.0, bob: Math.abs(Math.sin(lt * 6 + i)) * -14, look: dk ? [0, -0.4] : [0.6, 0], brow: dk ? -1.2 : 0.3, armR: -20, armL: 20 });
    p.mouth.set(dk ? 'o' : 'smile');
  });
  const k = popIn(lt, c.word(0, 7) - 0.05, 0.3);
  if (k > 0) { const b = el('g', {}, g); tf(b, 540, 820, k, -6); burst(b, 0, 0, 240, PAL.red, 16); txt(b, 'DISASTER!', 0, 34, 104, '#fff'); }
};

SCENES.dust = (g, lt, c, svg) => {
  roadBg(g, svg, ['#ffb347', '#ffe3a3']);
  const s = sun(g, 840, 330, 120 + Math.sin(lt * 4) * 6);
  el('path', { d: 'M-40 -20 L-10 -10 M40 -20 L10 -10', stroke: INK, 'stroke-width': 8, 'stroke-linecap': 'round' }, s);
  el('path', { d: 'M-30 40 Q0 20 30 40', fill: 'none', stroke: INK, 'stroke-width': 8, 'stroke-linecap': 'round' }, s);
  for (let i = 0; i < 4; i++) el('path', { d: `M${120 + i * 220} ${700 + Math.sin(lt * 5 + i) * 10} q30 -30 0 -60 q-30 -30 0 -60`, fill: 'none', stroke: '#fff', 'stroke-width': 8, opacity: 0.6 }, g);
  const carT = c.word(0, 8) - 0.3;
  const choke = lt > carT + 0.5;
  [[360, '#f4f4f4'], [700, '#ffe08a']].forEach(([x, col], i) => {
    const p = runner(g, '', col);
    personPose(p, { x, y: 1310, s: 1.0, walk: 2.4, t: lt + i * 0.3, look: choke ? [0, 0.3] : [0.7, 0], brow: choke ? -1.2 : -0.6 });
    p.mouth.set(choke ? 'o' : 'frown'); sweat(g, x, 860, lt + i * 0.5);
  });
  if (lt > carT) {
    const ct = lt - carT, x = -400 + ct * 1300;
    for (let i = 0; i < 6; i++) { const dx = x - 300 - i * 150; if (dx > -300) dust(g, dx, 1260 - i * 25, 1.6 + i * 0.4 + ct * 0.6, clamp(1.1 - i * 0.12)); }
    const car = oldCar(g); tf(car.g, x, 1450, 1.5); car.wheels.forEach(w => tf(w, 0, 0, 1, ct * 900));
    if (choke) { const k = popIn(lt, carT + 0.6, 0.3); const b = el('g', {}, g); tf(b, 540, 520, k, 5); txt(b, '*COUGH*', 0, 0, 110, '#fff'); }
  }
};

SCENES.lorz = (g, lt, c, svg) => {
  roadBg(g, svg);
  const mk = popIn(lt, c.word(0, 4) - 0.1);
  if (mk > 0) { const sgn = el('g', {}, g); tf(sgn, 860, 1130, mk); inkLine(sgn, 'M0 0 L0 -300', '#8a5a2b', 14); blob(sgn, { d: 'M-110 -420 L110 -420 L110 -280 L-110 -280 Z', fill: '#fff' }); txt(sgn, 'MILE 9', 0, -330, 64, INK, { sw: 0 }); }
  const hop = c.word(0, 7) - 0.05;
  const carIn = easeOut((lt - (hop - 0.9)) / 0.8);
  const carW = 1;
  const leave = clamp((lt - hop - 0.5) / 1.2);
  const carX = lerp(-500, 520, carIn) + easeIn(leave) * 1100;
  if (lt < hop) {
    const quit = lt > c.word(0, 2) - 0.05;
    const p = runner(g, '', '#f4f4f4');
    personPose(p, { x: quit ? 560 : lerp(200, 560, lt / Math.max(0.1, c.word(0, 2))), y: 1320, s: 1.05, walk: quit ? 0 : 2.4, t: lt, look: quit ? [-0.8, 0] : [0.8, 0], brow: quit ? -1 : 0, tilt: quit ? 8 : 0, armR: quit ? -60 : 0 });
    p.mouth.set(quit ? 'o' : 'flat'); if (quit) sweat(g, 560, 830, lt);
  }
  if (carIn > 0) {
    const car = oldCar(g);
    if (lt >= hop) { const p = runner(car.seat, '', '#f4f4f4'); personPose(p, { x: 0, y: 40, s: 0.62, look: [0.3, -0.2], armR: -150 + Math.sin(lt * 12) * 20, brow: 0.6 }); p.mouth.set('grin'); }
    tf(car.g, carX, 1440, 1.6); car.wheels.forEach(w => tf(w, 0, 0, 1, carX));
    if (lt >= hop && lt < hop + 0.7) { const b = el('g', {}, g); tf(b, 540, 640, popIn(lt, hop, 0.25), -5); txt(b, 'HOP IN!', 0, 0, 120, PAL.sun); }
  }
  nameTag(g, 'FRED LORZ', 540, 440, popIn(lt, c.word(0, 0)));
};

SCENES.finish = (g, lt, c, svg) => {
  roadBg(g, svg);
  for (const px of [660, 1010]) inkLine(g, `M${px} 1130 L${px} 560`, '#8a5a2b', 14);
  el('rect', { x: 640, y: 540, width: 400, height: 110, fill: '#fff4d6', stroke: INK, 'stroke-width': 10 }, g);
  txt(g, 'FINISH', 840, 620, 80, PAL.red, { sw: 0 });
  const brk = c.word(0, 3) - 0.1;
  const car = oldCar(g); tf(car.g, 250, 1430 + (lt > brk ? Math.sin(lt * 40) * 4 : 0), 1.3, lt > brk ? -3 : 0);
  if (lt > brk) { for (let i = 0; i < 3; i++) dust(g, 520 + i * 30, 1180 - ((lt - brk) * 200 + i * 80) % 400, 1.1 + i * 0.2, 0.9); const k = popIn(lt, brk, 0.25); if (lt < brk + 1.0) { const b = el('g', {}, g); tf(b, 260, 820, k, -8); txt(b, 'CLUNK!', 0, 0, 110, '#fff'); } }
  const out = c.word(0, 6) - 0.1;
  if (lt > out) {
    const jt = clamp((lt - out) / (c.word(0, 12) - out + 0.2));
    const p = runner(g, '', '#f4f4f4');
    personPose(p, { x: lerp(330, 840, jt), y: 1330, s: 1.0, walk: jt < 1 ? 1.8 : 0, t: lt, look: [0.9, 0], armL: jt >= 1 ? 160 : 0, armR: jt >= 1 ? -160 : 0 });
    p.mouth.set(jt >= 1 ? 'grin' : 'smug');
  }
  const fk = popIn(lt, c.word(0, 14) - 0.1, 0.35);
  if (fk > 0) { const b = el('g', {}, g); tf(b, 540, 400, fk, -4); burst(b, 0, 0, 170, PAL.sun, 14); txt(b, '1ST!', 0, 40, 120, PAL.red); confetti(g, lt, 3, 40); }
};

SCENES.busted = (g, lt, c, svg) => {
  el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: '#6c5ce7' }, g);
  const rays = el('g', {}, g); tf(rays, 540, 900, 1, lt * 15);
  for (let i = 0; i < 12; i++) el('path', { d: 'M0 0 L110 -1500 L-110 -1500 Z', fill: '#7d6ff0', transform: `rotate(${i * 30})` }, rays);
  blob(g, { d: 'M300 1180 L640 1180 L640 1420 L300 1420 Z', fill: PAL.sun });
  txt(g, '1', 470, 1340, 140, INK, { sw: 0 });
  const bust = c.word(0, 8) - 0.1;
  const p = runner(g, '', '#f4f4f4');
  personPose(p, { x: 470, y: 1185, s: 0.95, look: lt > c.word(0, 6) ? [0.9, 0] : [0, -0.2], brow: lt > bust ? -1.5 : 0.8, armL: lt < bust ? 150 : 20, armR: lt < bust ? -150 : -20, tilt: lt > bust ? Math.sin(lt * 30) * 3 : 0 });
  p.mouth.set(lt > bust ? 'frown' : 'grin');
  if (lt > bust) sweat(g, 470, 680, lt);
  const mk = popIn(lt, c.word(0, 4) - 0.1);
  if (mk > 0) { const m = el('g', {}, g); const fly = lt > bust ? (lt - bust) : 0; tf(m, 470 + fly * 500, 930 - fly * 700, mk, fly * 400);
    el('path', { d: 'M-40 -90 L0 0 L40 -90', fill: 'none', stroke: PAL.red, 'stroke-width': 14 }, m); blob(m, { cx: 0, cy: 20, r: 44, fill: PAL.sun }); txt(m, '★', 0, 38, 50, PAL.brass, { sw: 0 }); }
  const ok = easeOut((lt - c.word(0, 6) + 0.3) / 0.4);
  if (ok > 0) { const o = makePerson(g, { hat: 'top', color: '#2f3e46', mustache: true }); personPose(o, { x: lerp(1300, 860, ok), y: 1360, s: 1.0, flip: true, look: [0.9, 0], brow: 1.4, armR: -100 }); o.mouth.set('frown'); }
  if (lt > bust) { const k = popIn(lt, bust, 0.22); const b = el('g', {}, g); tf(b, 540, 460, 1 + 0.5 * (1 - k), -10); op(b, k);
    el('rect', { x: -330, y: -110, width: 660, height: 220, rx: 20, fill: 'none', stroke: PAL.red, 'stroke-width': 22 }, b); txt(b, 'BUSTED', 0, 60, 170, PAL.red, { sw: 0 }); }
};

SCENES.hicks = (g, lt, c, svg) => {
  roadBg(g, svg, ['#ffb347', '#ffe3a3']);
  const p = runner(g, '', '#ffe08a');
  personPose(p, { x: 540, y: 1330, s: 1.05, walk: 1.6, t: lt, look: [0.5, 0.3], brow: -1 });
  p.mouth.set('o'); sweat(g, 540, 820, lt);
  nameTag(g, 'THOMAS HICKS', 540, 290, popIn(lt, c.word(0, 3) - 0.1), PAL.red);
  const sk = popIn(lt, c.word(0, 7) - 0.15, 0.35);
  if (sk > 0) {
    const t1 = makePerson(g, { hat: 'flat', color: '#6b8e5a' }); personPose(t1, { x: 190, y: 1340, s: 0.85 * sk, look: [0.9, 0], armR: -70 }); t1.mouth.set('smile');
    const vial = el('g', {}, g); tf(vial, 330, 950, sk, -20);
    blob(vial, { d: 'M-24 -80 L24 -80 L24 40 Q24 60 0 60 Q-24 60 -24 40 Z', fill: '#c9f2c7' }); el('rect', { x: -34, y: -40, width: 68, height: 40, fill: '#fff', stroke: INK, 'stroke-width': 5 }, vial); txt(vial, '☠', 0, -8, 36, INK, { sw: 0 });
    nameTag(g, 'STRYCHNINE', 290, 620, sk, '#2d6a4f');
  }
  const rk = popIn(lt, c.word(0, 9) - 0.1, 0.3);
  if (rk > 0) { const b = el('g', {}, g); tf(b, 540, 470, rk, 4); txt(b, '(RAT POISON?!)', 0, 0, 84, PAL.red); }
  const bk = popIn(lt, c.word(0, 12) - 0.15, 0.35);
  if (bk > 0) {
    const t2 = makePerson(g, { hat: 'flat', color: '#8e6c4a', hatColor: '#4a4a4a' }); personPose(t2, { x: 890, y: 1340, s: 0.85 * bk, flip: true, look: [0.9, 0], armR: -70 }); t2.mouth.set('grin');
    const bt = el('g', {}, g); tf(bt, 760, 940, bk, 20);
    blob(bt, { d: 'M-34 -40 L-20 -110 L20 -110 L34 -40 L34 60 Q34 80 14 80 L-14 80 Q-34 80 -34 60 Z', fill: '#a0522d' }); el('rect', { x: -30, y: -10, width: 60, height: 50, fill: '#fff4d6', stroke: INK, 'stroke-width': 5 }, bt);
    nameTag(g, 'BRANDY', 820, 660, bk, '#8e2a20');
  }
};

SCENES.woozy = (g, lt, c, svg) => {
  el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: '#ffd1e8' }, g);
  const sp = el('g', {}, g); tf(sp, 540, 860, 1, lt * 60);
  for (let i = 0; i < 16; i++) el('path', { d: 'M0 0 L120 -1600 L-120 -1600 Z', fill: i % 2 ? '#b8f2e6' : '#ffd1e8', transform: `rotate(${i * 22.5})` }, sp);
  for (const px of [120, 960]) inkLine(g, `M${px} 1350 L${px} 980`, '#8a5a2b', 12);
  el('path', { d: `M120 1000 Q540 ${1060 + Math.sin(lt * 3) * 20} 960 1000`, fill: 'none', stroke: PAL.red, 'stroke-width': 12 }, g);
  const tilt = Math.sin(lt * 2.2) * 14;
  [[300, false], [780, true]].forEach(([x, f]) => { const t = makePerson(g, { hat: 'flat', color: f ? '#8e6c4a' : '#6b8e5a' }); personPose(t, { x, y: 1350, s: 0.85, flip: f, look: [0.8, -0.2], armR: -120, brow: -0.8 }); t.mouth.set('o'); });
  const p = runner(g, '', '#ffe08a');
  personPose(p, { x: 540 + Math.sin(lt * 2.2) * 30, y: 1340, s: 1.05, tilt, armL: 120, armR: -120 });
  p.mouth.set('o'); dizzy(p, lt);
};

SCENES.clock = (g, lt, c, svg) => {
  el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: '#20304f' }, g);
  const w = el('g', {}, g); tf(w, 540, 760, popIn(lt, 0.05, 0.4), wobble(lt, 0.8, 3));
  blob(w, { d: 'M-40 -360 L40 -360 L40 -300 L-40 -300 Z', fill: '#c9ced6' });
  blob(w, { cx: 0, cy: 0, r: 320, fill: '#c9ced6' }); blob(w, { cx: 0, cy: 0, r: 270, fill: '#fff' });
  txt(w, '3:28:53', 0, 40, 150, INK, { sw: 0 });
  el('path', { d: `M0 0 L${Math.sin(lt * 2) * 200} ${-Math.cos(lt * 2) * 200}`, stroke: PAL.red, 'stroke-width': 10, 'stroke-linecap': 'round' }, w);
  const sk = popIn(lt, c.word(0, 3) - 0.1);
  if (sk > 0) { const t = el('g', {}, g); tf(t, 540, 260, sk, -3); txt(t, 'SLOWEST WIN EVER', 0, 0, 92, PAL.sun); }
  // snail for scale
  const sn = el('g', {}, g); tf(sn, 120 + lt * 60, 1290, 1.1);
  blob(sn, { d: 'M-90 0 Q-100 -30 -40 -30 L60 -30 Q90 -30 100 -70 L110 -60 Q100 0 60 0 Z', fill: '#b5e48c' });
  blob(sn, { cx: -10, cy: -80, r: 60, fill: '#f4a261' }); el('path', { d: 'M-10 -80 m-30 0 a30 30 0 1 1 60 0 a20 20 0 1 1 -40 0', fill: 'none', stroke: INK, 'stroke-width': 6 }, sn);
};

SCENES.end = (g, lt, c, svg) => {
  el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: '#ffb347' }, g);
  const rays = el('g', {}, g); tf(rays, 540, 900, 1, lt * 20);
  for (let i = 0; i < 16; i++) el('path', { d: 'M0 0 L120 -1600 L-120 -1600 Z', fill: '#ffd23f', transform: `rotate(${i * 22.5})` }, rays);
  blob(g, { d: 'M340 1130 L740 1130 L740 1420 L340 1420 Z', fill: PAL.sun }); txt(g, '1', 540, 1320, 150, INK, { sw: 0 });
  const p = runner(g, '', '#ffe08a');
  personPose(p, { x: 540, y: 1135, s: 0.95, tilt: Math.sin(lt * 2.2) * 8, armL: 150, armR: -150 }); p.mouth.set('grin'); dizzy(p, lt);
  const m = el('g', {}, g); tf(m, 540, 990, popIn(lt, 0.1)); el('path', { d: 'M-40 -90 L0 0 L40 -90', fill: 'none', stroke: PAL.red, 'stroke-width': 14 }, m); blob(m, { cx: 0, cy: 20, r: 44, fill: PAL.sun });
  const gk = popIn(lt, c.word(0, 4) - 0.1);
  if (gk > 0) { const t = el('g', {}, g); tf(t, 540, 380, gk, -3); txt(t, 'GOLD MEDAL', 0, 0, 120, '#fff'); }
  confetti(g, lt, 9, 60);
};
