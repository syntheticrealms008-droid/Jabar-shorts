// Episode 005 — Project Pigeon (sticker style)
function pigeon(parent) {
  const g = el('g', {}, parent);
  const legs = el('g', {}, g);
  inkLine(legs, 'M-14 -40 L-18 0 M-18 0 L-34 4 M-18 0 L-4 6', '#e57f8a', 8);
  inkLine(legs, 'M14 -40 L12 0 M12 0 L-2 4 M12 0 L26 6', '#e57f8a', 8);
  const body = el('g', {}, g);
  blob(body, { d: 'M-110 -120 Q-150 -100 -170 -60 L-120 -70 Q-90 -40 -40 -36 Q40 -30 70 -80 Q90 -130 60 -170 Q20 -200 -40 -180 Q-90 -160 -110 -120Z', fill: '#9aa5b1' });
  blob(body, { d: 'M-90 -130 Q-40 -170 20 -140 Q-10 -90 -90 -100 Z', fill: '#7d8896', 'stroke-width': 7 });
  el('path', { d: 'M-70 -118 L-10 -118 M-64 -106 L-20 -104', stroke: '#5f6a77', 'stroke-width': 6, 'stroke-linecap': 'round' }, body);
  const head = el('g', {}, body); tf(head, 60, -180);
  blob(head, { d: 'M-40 40 Q-50 -10 -20 -30 Q20 -50 40 -20 Q50 10 30 50 Z', fill: '#6fae95' });
  blob(head, { cx: 10, cy: -40, r: 42, fill: '#8a95a3' });
  blob(head, { cx: 22, cy: -48, r: 14, fill: '#fff', 'stroke-width': 5 }); blob(head, { cx: 22, cy: -48, r: 9, fill: '#f39c12', 'stroke-width': 0 }); el('circle', { cx: 24, cy: -48, r: 4, fill: INK }, head);
  blob(head, { d: 'M44 -38 L80 -30 L46 -22 Z', fill: '#3a3a3a', 'stroke-width': 5 }); el('ellipse', { cx: 46, cy: -40, rx: 8, ry: 5, fill: '#f2efe9' }, head);
  const hat = el('g', {}, head);
  return { g, body, head, hat };
}
function pigeonPose(p, { x = 0, y = 0, s = 1, flip = false, peck = 0, bob = 0, tilt = 0 } = {}) {
  tf(p.g, x, y, flip ? -s : s, 0, s);
  tf(p.body, 0, bob, 1, tilt);
  tf(p.head, 60 + peck * 26, -180 + peck * 50, 1, peck * 40);
}
function missile(parent, glass = true) {
  const g = el('g', {}, parent);
  blob(g, { d: 'M-300 -60 L120 -60 Q260 -60 320 0 Q260 60 120 60 L-300 60 Z', fill: '#c9ced6' });
  blob(g, { d: 'M-300 -60 L-380 -140 L-330 -140 L-250 -60 Z', fill: '#e74c3c' }); blob(g, { d: 'M-300 60 L-380 140 L-330 140 L-250 60 Z', fill: '#e74c3c' });
  el('rect', { x: -200, y: -60, width: 26, height: 120, fill: '#e74c3c', stroke: INK, 'stroke-width': 6 }, g);
  if (glass) blob(g, { d: 'M150 -54 Q250 -50 300 0 Q250 50 150 54 Z', fill: '#bfe6ff', opacity: 0.9 });
  const seat = el('g', {}, g); tf(seat, 205, 30);
  return { g, seat };
}
function scientist(g) { const p = makePerson(g, { hat: 'hair', hairColor: '#8d8d8d', color: '#f4f4f4', belt: false }); for (const ex of [-28, 28]) el('circle', { cx: ex, cy: -10, r: 30, fill: 'none', stroke: INK, 'stroke-width': 6 }, p.head); el('path', { d: 'M-2 -10 L2 -10', stroke: INK, 'stroke-width': 6 }, p.head); return p; }
function officer(g, navy = false) {
  const p = makePerson(g, { hat: 'none', color: navy ? '#1f3a68' : '#6f7a3a', mustache: true });
  if (navy) { blob(p.hat, { d: 'M-74 -46 Q-80 -96 0 -104 Q80 -96 74 -46 Z', fill: '#ffffff' }); blob(p.hat, { d: 'M-70 -50 L70 -50 L94 -34 L-30 -32 Z', fill: '#1b1b2f', 'stroke-width': 6 }); blob(p.hat, { cx: 0, cy: -70, r: 12, fill: PAL.sun, 'stroke-width': 5 }); }
  else { blob(p.hat, { d: 'M-74 -48 Q-70 -110 0 -112 Q70 -110 74 -48 Z', fill: PAL.olive }); blob(p.hat, { d: 'M-70 -52 L70 -52 L96 -36 L-30 -34 Z', fill: '#2b2b2b', 'stroke-width': 7 }); }
  return p;
}
function stampTxt(g, s, x, y, k, color = PAL.red, rot = -10, size = 150) {
  if (k <= 0) return; const st = el('g', {}, g); tf(st, x, y, 1 + 0.6 * (1 - clamp(k)), rot); op(st, clamp(k * 2));
  const w = s.length * size * 0.6 + 80; el('rect', { x: -w / 2, y: -size * 0.78, width: w, height: size * 1.3, rx: 18, fill: 'none', stroke: color, 'stroke-width': 20 }, st);
  txt(st, s, 0, size * 0.36, size, color, { sw: 0 });
}
function target(g, x, y, s) { const t = el('g', {}, g); tf(t, x, y, s); for (const [r, c] of [[100, PAL.red], [72, '#fff'], [44, PAL.red], [18, '#fff']]) blob(t, { cx: 0, cy: 0, r, fill: c, 'stroke-width': 6 }); return t; }
function ship(g, x, y, s) { const sh = el('g', {}, g); tf(sh, x, y, s); blob(sh, { d: 'M-160 0 L160 0 L120 50 L-130 50 Z', fill: '#5a6470' }); blob(sh, { d: 'M-60 0 L-60 -50 L40 -50 L40 0 Z', fill: '#7d8896' }); blob(sh, { d: 'M-10 -50 L-10 -110 L10 -110 L10 -50 Z', fill: '#5a6470' }); return sh; }

SCENES.hook = (g, lt, c, svg) => {
  skyBg(g, svg, '#4fb3f6', '#cdeeff'); cloud(g, 200, 1200, 1.2); cloud(g, 850, 1350, 0.9);
  const x = lerp(-200, 560, easeOut(lt / 1.2)) + Math.sin(lt * 1.5) * 20;
  for (let i = 0; i < 5; i++) dust(g, x - 560 - i * 130, 900 + Math.sin(lt * 3 + i) * 10, 0.7 + i * 0.25, 0.9 - i * 0.15);
  const m = missile(g); tf(m.g, x - 40, 900, 1.55, -6 + Math.sin(lt * 2) * 3);
  const p = pigeon(m.seat); pigeonPose(p, { x: 0, y: 0, s: 0.46, bob: Math.sin(lt * 8) * 4 });
  el('path', { d: 'M40 -48 L52 -48', stroke: INK, 'stroke-width': 6 }, p.head);
  blob(p.head, { d: 'M-6 -62 L52 -62 L52 -34 L-6 -34 Z', fill: '#6b4b2a', opacity: 0.85, 'stroke-width': 5 });
  const k = popIn(lt, c.word(0, 12) - 0.1, 0.3);
  if (k > 0) { const b = el('g', {}, g); tf(b, 760, 640, k, 6); burst(b, 0, 0, 150, PAL.sun, 12); txt(b, 'COO!', 0, 36, 100, INK, { sw: 0 }); }
};

SCENES.skinner = (g, lt, c, svg) => {
  el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: '#d6f0e0' }, g);
  for (let i = 0; i < 6; i++) el('rect', { x: -100, y: 200 + i * 160, width: 1300, height: 8, fill: '#bfe3cd' }, g);
  blob(g, { d: 'M-100 1110 L1180 1110 L1180 1160 L-100 1160 Z', fill: '#a0785a' });
  el('rect', { x: -100, y: 1160, width: 1300, height: 900, fill: '#8a6448' }, g);
  const s = scientist(g); personPose(s, { x: 230, y: 1340, s: 1.1, look: [0.9, 0.2], brow: 0.5, armR: -60 }); s.mouth.set(lt > c.word(0, 9) ? 'grin' : 'smile');
  const card = el('g', {}, g); const ck = popIn(lt, c.word(0, 9) - 0.1, 0.35); tf(card, 840, 860, Math.max(0.001, ck));
  el('rect', { x: -130, y: -160, width: 260, height: 260, rx: 12, fill: '#fff', stroke: INK, 'stroke-width': 8 }, card); target(card, 0, -30, 0.9);
  const pk = Math.max(0, Math.sin(lt * 7)) ** 3;
  const p = pigeon(g); pigeonPose(p, { x: 600, y: 1110, s: 0.95, peck: lt > c.word(0, 6) - 0.1 ? pk : 0, bob: Math.sin(lt * 4) * 3 });
  nameTag(g, 'B.F. SKINNER', 260, 430, popIn(lt, c.word(0, 1) - 0.1));
};

SCENES.cone = (g, lt, c, svg) => {
  el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: '#20304f' }, g);
  for (let i = 0; i < 40; i++) { const r = rng(i + 3); el('circle', { cx: r() * 1080, cy: r() * 1900, r: 2 + r() * 3, fill: '#fff', opacity: 0.5 }, g); }
  const cone = el('g', {}, g); tf(cone, 540, 900, popIn(lt, 0, 0.4));
  blob(cone, { d: 'M-420 -360 L120 -360 Q480 -300 480 0 Q480 300 120 360 L-420 360 Z', fill: '#c9ced6' });
  blob(cone, { d: 'M-360 -300 L100 -300 Q400 -250 400 0 Q400 250 100 300 L-360 300 Z', fill: '#e9edf2' });
  const scr = el('g', {}, cone); tf(scr, 230, -20);
  el('rect', { x: -110, y: -150, width: 220, height: 300, rx: 16, fill: '#0f2a1d', stroke: INK, 'stroke-width': 8 }, scr);
  ship(scr, 0, 30, 0.45); el('path', { d: 'M-30 0 L30 0 M0 -30 L0 30', stroke: '#7CFC9A', 'stroke-width': 5 }, scr);
  const pk = Math.max(0, Math.sin(lt * 7)) ** 3;
  const p = pigeon(cone); pigeonPose(p, { x: -100, y: 180, s: 1.0, peck: pk });
  if (pk > 0.6) { const b = el('g', {}, cone); tf(b, 200, -170, 0.6); txt(b, 'PECK!', 0, 0, 80, PAL.sun); }
  nameTag(g, 'INSIDE THE NOSE', 540, 330, popIn(lt, 0.2));
};

SCENES.steer = (g, lt, c, svg) => {
  skyBg(g, svg, '#4fb3f6', '#cdeeff');
  el('rect', { x: -200, y: 1150, width: 1480, height: 900, fill: '#2f80b8' }, g);
  for (let i = 0; i < 6; i++) el('path', { d: `M${-100 + i * 220 - (lt * 80 % 220)} 1200 q40 -20 80 0`, fill: 'none', stroke: '#bfe6ff', 'stroke-width': 8 }, g);
  ship(g, 880, 1160, 1.0);
  const k = clamp(lt / 2.3);
  const px = lerp(-150, 760, k), py = lerp(500, 1060, easeIn(k)) + Math.sin(lt * 10) * 14 * (1 - k);
  el('path', { d: `M-200 480 Q400 520 ${px} ${py}`, fill: 'none', stroke: '#fff', 'stroke-width': 8, 'stroke-dasharray': '24 18', opacity: 0.8 }, g);
  const m = missile(g); tf(m.g, px, py, 0.62, 14 + k * 22 + Math.sin(lt * 10) * 4);
  const p = pigeon(m.seat); pigeonPose(p, { s: 0.42, peck: Math.max(0, Math.sin(lt * 9)) ** 3 });
  const pk = Math.max(0, Math.sin(lt * 9));
  if (pk > 0.8) { const b = el('g', {}, g); tf(b, 300, 860, 0.7); txt(b, 'PECK → STEER', 0, 0, 80, PAL.sun); }
  nameTag(g, 'EVERY PECK STEERS', 540, 330, popIn(lt, 0.1));
};

SCENES.worked = (g, lt, c, svg) => {
  el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: '#ffd166' }, g);
  const rays = el('g', {}, g); tf(rays, 540, 900, 1, lt * 20);
  for (let i = 0; i < 12; i++) el('path', { d: 'M0 0 L110 -1500 L-110 -1500 Z', fill: '#ffdf8a', transform: `rotate(${i * 30})` }, rays);
  const p = pigeon(g); pigeonPose(p, { x: 600, y: 1260, s: 1.3, bob: -Math.abs(Math.sin(lt * 5)) * 30 });
  const cap = el('g', {}, p.head); tf(cap, 10, -78); blob(cap, { d: 'M-60 0 L0 -26 L60 0 L0 26 Z', fill: INK, 'stroke-width': 4 }); el('rect', { x: -26, y: 0, width: 52, height: 22, fill: INK }, cap);
  const s = scientist(g); personPose(s, { x: 210, y: 1340, s: 1.0, look: [0.9, 0], armR: -150, brow: 0.8 }); s.mouth.set('grin');
  const ck = popIn(lt, 0.2, 0.35);
  if (ck > 0) { const b = el('g', {}, g); tf(b, 540, 460, ck, -3); el('rect', { x: -330, y: -150, width: 660, height: 300, rx: 22, fill: '#fff', stroke: INK, 'stroke-width': 10 }, b);
    txt(b, 'TEST RESULTS', 0, -60, 70, INK, { sw: 0 }); txt(b, '✔ ✔ ✔', 0, 70, 120, '#27ae60', { sw: 0 }); }
  const gk = popIn(lt, c.word(0, 6) - 0.1);
  if (gk > 0) { const t = el('g', {}, g); tf(t, 540, 760, gk, 4); txt(t, 'SURPRISINGLY GOOD', 0, 0, 84, '#fff'); }
};

SCENES.nope = (g, lt, c, svg) => {
  el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: '#7d8b6a' }, g);
  blob(g, { d: 'M-100 1100 L1180 1100 L1180 2100 L-100 2100 Z', fill: '#5d6b4c' });
  const laugh = lt > c.word(0, 1) - 0.1;
  [[180, 0], [900, 1]].forEach(([x, i]) => { const o = officer(g); personPose(o, { x, y: 1330, s: 0.95, flip: i === 1, look: [0.8, 0], tilt: laugh ? Math.sin(lt * 14 + i) * 5 : 0, armR: laugh ? -100 : 0, brow: 0.6 }); o.mouth.set(laugh ? 'grin' : 'flat'); });
  if (laugh) for (const [hx, hy] of [[180, 760], [900, 760]]) { const b = el('g', {}, g); tf(b, hx, hy + Math.sin(lt * 10) * 10, 0.8); txt(b, 'HA HA', 0, 0, 70, '#fff'); }
  const p = pigeon(g); pigeonPose(p, { x: 600, y: 1300, s: 1.0, tilt: lt > c.word(0, 10) ? 12 : 0 });
  stampTxt(g, 'CANCELLED', 540, 500, (lt - c.word(0, 10) + 0.1) / 0.2);
};

SCENES.navy = (g, lt, c, svg) => {
  skyBg(g, svg, '#4fb3f6', '#cdeeff');
  el('rect', { x: -200, y: 1120, width: 1480, height: 900, fill: '#2f80b8' }, g);
  const second = lt > c.word(0, 9) - 0.1;
  const o = officer(g, true); personPose(o, { x: 260, y: 1340, s: 1.05, look: [0.9, 0], armR: second ? 0 : -130, brow: second ? -1 : 0.6 }); o.mouth.set(second ? 'frown' : 'grin');
  const p = pigeon(g); pigeonPose(p, { x: 720, y: 1300, s: 1.0, bob: second ? 0 : -Math.abs(Math.sin(lt * 5)) * 30, tilt: second ? 12 : 0 });
  const yk = popIn(lt, c.word(0, 7) - 0.1);
  if (yk > 0 && !second) { const t = tag_(g, '1948: IT\'S BACK!', 540, 420, yk, '#1f3a68'); }
  if (second) { const t = tag_(g, '1953', 540, 330, popIn(lt, c.word(0, 13) - 0.2), '#1f3a68'); stampTxt(g, 'AGAIN', 540, 600, (lt - c.word(0, 9) + 0.05) / 0.2); }
};
function tag_(g, s, x, y, k, col) { nameTag(g, s, x, y, k, col); }

SCENES.end = (g, lt, c, svg) => {
  el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: '#2b2d42' }, g);
  const box = el('g', {}, g); tf(box, 700, 1000, popIn(lt, 0.05, 0.4));
  blob(box, { d: 'M-230 -300 L230 -300 L230 300 L-230 300 Z', fill: '#8d99ae' });
  for (let i = 0; i < 4; i++) { const on = Math.sin(lt * 8 + i * 2) > 0; blob(box, { cx: -150 + i * 100, cy: -200, r: 28, fill: on ? '#7CFC9A' : '#2e6b3e', 'stroke-width': 5 }); }
  for (let i = 0; i < 3; i++) blob(box, { d: `M${-150 + i * 120} -100 Q${-150 + i * 120} -170 ${-110 + i * 120} -170 Q${-70 + i * 120} -170 ${-70 + i * 120} -100 L${-70 + i * 120} 40 L${-150 + i * 120} 40 Z`, fill: '#ffd8a8', opacity: 0.9 });
  txt(box, 'ELECTRONIC', 0, 150, 60, '#fff'); txt(box, 'GUIDANCE', 0, 220, 60, '#fff');
  const wx = lerp(360, -200, clamp((lt - 1.2) / 2.2));
  const p = pigeon(g); pigeonPose(p, { x: wx, y: 1320, s: 0.9, flip: true, bob: Math.abs(Math.sin(lt * 6)) * -10, tilt: 8 });
  const bag = el('g', {}, g); tf(bag, wx - 70, 1300); blob(bag, { d: 'M-50 -70 L50 -70 L50 0 L-50 0 Z', fill: '#8a5a2b' }); inkLine(bag, 'M-20 -70 Q0 -100 20 -70', '#8a5a2b', 8);
  const k = popIn(lt, c.word(0, 6) - 0.1);
  if (k > 0) { const b = el('g', {}, g); tf(b, 300, 600, k, -6); txt(b, 'COO...', 0, 0, 100, '#fff'); }
};
