// Paper-puppet cutout style: flat paper pieces (no ink outlines), soft drop shadows,
// wobbly hand-cut edges that "boil" like stop-motion, brass split-pin joints, paper grain.
const PP = {
  cream: '#f3e9d2', paper: '#efe2c4', sage: '#8fb996', sageDark: '#6f9a78', terra: '#d9734e', navy: '#2f4858',
  navyLight: '#46677d', mustard: '#e9b44c', pink: '#f2a7a7', pinkDark: '#d98989', snout: '#f8c4c4', sky: '#a7d3e8',
  sea: '#4f8fb3', seaDark: '#3b7499', sand: '#e6cf9c', brown: '#8a5a3c', brownDark: '#6b4430', red: '#c8443b',
  redcoat: '#b83a32', blue: '#3b5f8f', skin: '#f2c9a0', cheek: '#ee9c8f', brass: '#c9a14a', ink: '#2b2230', white: '#fbf7ee', green: '#5f8f4e',
};
const PINK_SHADOW = '#3a2a1a';

function paperSetup(svg) {
  if (svg.querySelector('#cut')) return;
  const defs = svg.querySelector('defs') || el('defs', {}, svg);
  const f = el('filter', { id: 'cut', x: '-10%', y: '-10%', width: '125%', height: '125%' }, defs);
  el('feTurbulence', { id: 'cutNoise', type: 'fractalNoise', baseFrequency: 0.035, numOctaves: 2, seed: 1, result: 'n' }, f);
  el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 6, xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' }, f);
  el('feDropShadow', { in: 'd', dx: 6, dy: 9, stdDeviation: 4, 'flood-color': PINK_SHADOW, 'flood-opacity': 0.33 }, f);
  const f2 = el('filter', { id: 'cutFlat', x: '-5%', y: '-5%', width: '110%', height: '110%' }, defs);
  el('feTurbulence', { id: 'cutNoise2', type: 'fractalNoise', baseFrequency: 0.03, numOctaves: 2, seed: 3, result: 'n' }, f2);
  el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 5, xChannelSelector: 'R', yChannelSelector: 'G' }, f2);
  // paper grain tile (deterministic noise drawn once)
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const ctx = c.getContext('2d'); const img = ctx.createImageData(256, 256); const r = rng(42);
  for (let i = 0; i < img.data.length; i += 4) { const v = 200 + r() * 55; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  const pat = el('pattern', { id: 'grain', width: 256, height: 256, patternUnits: 'userSpaceOnUse' }, defs);
  el('image', { href: c.toDataURL(), width: 256, height: 256 }, pat);
  const vg = el('radialGradient', { id: 'vign', cx: 0.5, cy: 0.45, r: 0.75 }, defs);
  el('stop', { offset: 0.6, 'stop-color': '#000', 'stop-opacity': 0 }, vg);
  el('stop', { offset: 1, 'stop-color': '#2b1a0a', 'stop-opacity': 0.35 }, vg);
}
// stop-motion: time quantized to 12 fps, edges re-cut 6 times per second
function boil(svg, t) {
  const s = Math.floor(t * 6) % 7 + 1;
  svg.querySelector('#cutNoise').setAttribute('seed', s);
  svg.querySelector('#cutNoise2').setAttribute('seed', s + 10);
  return Math.floor(t * 12) / 12;
}
function grainOverlay(g) {
  el('rect', { x: -100, y: -100, width: 1280, height: 2120, fill: 'url(#grain)', style: 'mix-blend-mode:multiply', opacity: 0.22 }, g);
  el('rect', { x: -100, y: -100, width: 1280, height: 2120, fill: 'url(#vign)' }, g);
}
function layer(parent, flat = false) { return el('g', { filter: flat ? 'url(#cutFlat)' : 'url(#cut)' }, parent); }
function pc(g, attrs) { return el(attrs.d ? 'path' : (attrs.width !== undefined ? 'rect' : (attrs.rx !== undefined ? 'ellipse' : 'circle')), attrs, g); }
function pin(g, x, y, r = 7) { pc(g, { cx: x, cy: y, r, fill: PP.brass }); pc(g, { cx: x - r * 0.3, cy: y - r * 0.3, r: r * 0.35, fill: '#f3dc9a' }); }
function tag(g, s, x, y, size = 56, bg = PP.white, fg = PP.ink, rot = 0) {
  const t = el('g', {}, g); tf(t, x, y, 1, rot);
  const w = s.length * size * 0.62 + 60, h = size * 1.5;
  pc(t, { x: -w / 2, y: -h / 2, width: w, height: h, rx: 10, fill: bg });
  const tx = el('text', { x: 0, y: size * 0.36, 'font-family': 'Fred', 'font-weight': 700, 'font-size': size, fill: fg, 'text-anchor': 'middle' }, t);
  tx.textContent = s; return t;
}
function bigText(g, s, x, y, size, fill = PP.white, rot = 0) {
  const t = el('g', {}, g); tf(t, x, y, 1, rot);
  const tx = el('text', { x: 0, y: 0, 'font-family': 'Lucky', 'font-size': size, fill, 'text-anchor': 'middle', stroke: PP.ink, 'stroke-width': size * 0.12, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, t);
  tx.textContent = s; return t;
}

// ---------- puppet person ----------
// kinds: farmer, usSoldier, brit, admiral, kaiser, owner
function puppet(parent, kind = 'farmer', opts = {}) {
  const C = {
    farmer: { coat: '#5b7fa6', coat2: '#4a6a8c', pants: '#5b7fa6', hat: 'straw' },
    usSoldier: { coat: PP.blue, coat2: '#2f4c74', pants: '#7f9fc4', hat: 'kepi' },
    brit: { coat: PP.redcoat, coat2: '#962e28', pants: PP.navy, hat: 'shako' },
    admiral: { coat: PP.navy, coat2: '#23394a', pants: PP.navy, hat: 'bicorne', gold: true },
    owner: { coat: '#7a5c8f', coat2: '#614873', pants: '#4b3b55', hat: 'top' },
    kaiser: { coat: '#4a5a6a', coat2: '#3a4855', pants: '#2c3640', hat: 'pickel', gold: true, beard: true },
    conman: { coat: '#2e3a59', coat2: '#232d47', pants: '#232d47', hat: 'top', mustache: true },
    dealer: { coat: '#7d6b57', coat2: '#655645', pants: '#4f4337', hat: 'flatcap' },
    dealer2: { coat: '#5f7d6b', coat2: '#4c6656', pants: '#3e5246', hat: 'bowler' },
    gendarme: { coat: '#2f4a7a', coat2: '#253c63', pants: '#7a2f2f', hat: 'kepi2', gold: true },
    polish: { coat: '#8a7f55', coat2: '#736a46', pants: '#736a46', hat: 'beret' },
    exec: { coat: '#3d3d4a', coat2: '#2f2f3a', pants: '#2f2f3a', hat: 'hair' },
    driver: { coat: '#c9773c', coat2: '#a9622f', pants: '#3b4a6b', hat: 'hair' },
  }[kind];
  const root = el('g', {}, parent);
  const legs = [];
  for (const sx of [-1, 1]) {
    const lg = el('g', {}, root); tf(lg, sx * 28, -120);
    pc(lg, { x: -20, y: 0, width: 40, height: 110, rx: 14, fill: C.pants });
    pc(lg, { x: -26 + sx * 6, y: 96, width: 56, height: 26, rx: 12, fill: PP.ink });
    legs.push(lg);
  }
  const torso = el('g', {}, root);
  pc(torso, { d: 'M-70 -110 Q-78 -250 0 -262 Q78 -250 70 -110 Q60 -96 0 -96 Q-60 -96 -70 -110Z', fill: C.coat });
  if (kind === 'farmer') { pc(torso, { d: 'M-40 -230 L40 -230 L44 -110 L-44 -110 Z', fill: '#e9e2d0' }); pc(torso, { d: 'M-48 -200 L48 -200 L52 -104 L-52 -104 Z', fill: C.coat }); }
  else { for (let i = 0; i < 3; i++) pc(torso, { cx: 0, cy: -210 + i * 34, r: 7, fill: C.gold ? PP.mustard : '#d8d2c0' }); }
  if (C.gold) for (const sx of [-1, 1]) pc(torso, { x: sx > 0 ? 44 : -84, y: -252, width: 40, height: 16, rx: 6, fill: PP.mustard });
  pin(torso, -28, -116); pin(torso, 28, -116);
  const arms = [];
  for (const sx of [-1, 1]) {
    const a = el('g', {}, torso); tf(a, sx * 62, -232);
    pc(a, { x: -18, y: -6, width: 36, height: 118, rx: 16, fill: C.coat2 });
    pc(a, { cx: 0, cy: 118, r: 20, fill: PP.skin });
    pin(a, 0, 6);
    arms.push(a);
  }
  const head = el('g', {}, torso); tf(head, 0, -330);
  pc(head, { cx: 0, cy: 0, r: 74, fill: PP.skin });
  const eyes = [pc(head, { cx: -26, cy: -8, r: 8, fill: PP.ink }), pc(head, { cx: 26, cy: -8, r: 8, fill: PP.ink })];
  pc(head, { cx: -46, cy: 22, r: 14, fill: PP.cheek, opacity: 0.6 }); pc(head, { cx: 46, cy: 22, r: 14, fill: PP.cheek, opacity: 0.6 });
  pc(head, { cx: 0, cy: 12, rx: 12, ry: 9, fill: '#e3ae84' });
  const brows = el('path', { d: 'M-40 -32 L-14 -30 M14 -30 L40 -32', stroke: PP.ink, 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none' }, head);
  if (C.beard) pc(head, { d: 'M-60 26 Q-30 6 0 22 Q30 6 60 26 Q66 40 52 44 Q26 30 0 40 Q-26 30 -52 44 Q-66 40 -60 26Z', fill: '#e9e4da' });
  const mouth = el('path', { d: 'M-18 38 Q0 52 18 38', stroke: '#5a2e2a', 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none' }, head);
  const hat = el('g', {}, head);
  if (C.hat === 'straw') { pc(hat, { rx: 120, ry: 20, cx: 0, cy: -50, fill: '#e7c873' }); pc(hat, { d: 'M-56 -52 Q-52 -116 0 -118 Q52 -116 56 -52 Z', fill: '#e7c873' }); pc(hat, { x: -56, y: -70, width: 112, height: 14, fill: PP.terra }); }
  if (C.hat === 'kepi') { pc(hat, { d: 'M-62 -40 L-50 -118 Q0 -132 50 -112 L62 -40 Z', fill: PP.blue }); pc(hat, { d: 'M-66 -44 L40 -44 L80 -30 L-60 -30 Z', fill: PP.ink }); pc(hat, { cx: 0, cy: -80, r: 10, fill: PP.mustard }); }
  if (C.hat === 'shako') { pc(hat, { d: 'M-56 -40 L-48 -150 L48 -150 L56 -40 Z', fill: PP.ink }); pc(hat, { x: -56, y: -56, width: 112, height: 12, fill: PP.mustard }); pc(hat, { cx: 0, cy: -160, rx: 14, ry: 22, fill: PP.white }); }
  if (C.hat === 'bicorne') { pc(hat, { d: 'M-120 -40 Q0 -170 120 -40 Q0 -70 -120 -40Z', fill: PP.ink }); pc(hat, { d: 'M-100 -48 Q0 -150 100 -48', fill: 'none', stroke: PP.mustard, 'stroke-width': 7 }); }
  if (C.hat === 'top') { pc(hat, { rx: 90, ry: 14, cx: 0, cy: -48, fill: PP.ink }); pc(hat, { x: -50, y: -150, width: 100, height: 104, rx: 6, fill: PP.ink }); pc(hat, { x: -50, y: -70, width: 100, height: 14, fill: PP.terra }); }
  if (C.hat === 'flatcap') { pc(hat, { d: 'M-70 -36 Q-72 -100 0 -106 Q70 -100 72 -46 L108 -40 Q110 -26 70 -28 Z', fill: '#5a4a3a' }); }
  if (C.hat === 'bowler') { pc(hat, { rx: 92, ry: 14, cx: 0, cy: -48, fill: PP.ink }); pc(hat, { d: 'M-58 -50 Q-58 -128 0 -130 Q58 -128 58 -50 Z', fill: PP.ink }); }
  if (C.hat === 'kepi2') { pc(hat, { d: 'M-54 -40 L-48 -140 L48 -140 L54 -40 Z', fill: PP.red }); pc(hat, { x: -56, y: -60, width: 112, height: 22, fill: PP.navy }); pc(hat, { d: 'M-60 -42 L40 -42 L84 -28 L-56 -28 Z', fill: PP.ink }); }
  if (C.hat === 'beret') { pc(hat, { d: 'M-76 -40 Q-90 -110 10 -112 Q96 -104 70 -44 Z', fill: '#5a5a3a' }); pc(hat, { cx: -40, cy: -66, r: 12, fill: PP.mustard }); }
  if (C.hat === 'hair') { pc(hat, { d: 'M-74 -10 Q-80 -86 0 -88 Q80 -86 74 -10 Q50 -56 0 -54 Q-50 -56 -74 -10Z', fill: '#4a3424' }); }
  if (C.mustache) pc(head, { d: 'M-34 26 Q-16 12 0 22 Q16 12 34 26 Q18 34 0 28 Q-18 34 -34 26Z', fill: '#3a2a20' });
  if (C.hat === 'pickel') { pc(hat, { d: 'M-70 -30 Q-70 -120 0 -126 Q70 -120 70 -30 Z', fill: PP.ink }); pc(hat, { d: 'M-12 -124 L0 -178 L12 -124 Z', fill: PP.mustard }); pc(hat, { cx: 0, cy: -80, r: 18, fill: PP.mustard }); }
  const prop = el('g', {}, torso);
  return { g: root, torso, legs, arms, head, eyes, brows, mouth, hat, prop, kind };
}
const PMOUTH = { smile: 'M-18 38 Q0 52 18 38', frown: 'M-18 48 Q0 34 18 48', o: 'M-10 42 a10 12 0 1 0 20 0 a10 12 0 1 0 -20 0', flat: 'M-16 44 L16 44', smug: 'M-18 42 Q6 50 24 32', grin: 'M-26 34 Q0 66 26 34 Z', yell: 'M-20 34 Q0 76 20 34 Z' };
function puppetPose(p, { x = 0, y = 0, s = 1, flip = false, walk = 0, t = 0, tilt = 0, armL = 0, armR = 0, mouth = 'smile', brow = 0, look = 0, bob = 0 } = {}) {
  tf(p.g, x, y, flip ? -s : s, 0, s);
  const sw = walk ? Math.sin(t * walk * Math.PI * 2) : 0, hop = walk ? Math.abs(Math.cos(t * walk * Math.PI * 2)) * 12 : 0;
  tf(p.legs[0], -28, -120, 1, sw * 20); tf(p.legs[1], 28, -120, 1, -sw * 20);
  tf(p.torso, 0, -hop + bob, 1, tilt);
  tf(p.arms[0], -62, -232, 1, armL + sw * 12); tf(p.arms[1], 62, -232, 1, armR - sw * 12);
  p.eyes[0].setAttribute('cx', -26 + look * 6); p.eyes[1].setAttribute('cx', 26 + look * 6);
  p.brows.setAttribute('d', `M-40 ${-32 - brow * 8} L-14 ${-30 + brow * 6} M14 ${-30 + brow * 6} L40 ${-32 - brow * 8}`);
  const m = PMOUTH[mouth]; p.mouth.setAttribute('d', m);
  p.mouth.setAttribute('fill', mouth === 'grin' || mouth === 'yell' ? '#7a2f2f' : (mouth === 'o' ? '#5a2e2a' : 'none'));
}

// ---------- pig ----------
function pig(parent) {
  const root = el('g', {}, parent);
  const legs = [];
  for (const lx of [-70, -30, 40, 80]) { const l = el('g', {}, root); tf(l, lx, -60); pc(l, { x: -14, y: 0, width: 28, height: 62, rx: 10, fill: PP.pinkDark }); pin(l, 0, 8, 5); legs.push(l); }
  const body = el('g', {}, root);
  pc(body, { cx: 0, cy: -110, rx: 130, ry: 82, fill: PP.pink });
  el('path', { d: 'M-128 -120 q-30 -10 -24 -34 q8 -20 24 -6 q10 12 -6 18', fill: 'none', stroke: PP.pinkDark, 'stroke-width': 9, 'stroke-linecap': 'round' }, body);
  const head = el('g', {}, body); tf(head, 120, -140);
  pc(head, { d: 'M-30 -50 L-10 -100 L14 -48 Z', fill: PP.pinkDark }); pc(head, { d: 'M14 -48 L40 -96 L54 -40 Z', fill: PP.pinkDark });
  pc(head, { cx: 10, cy: 0, r: 62, fill: PP.pink });
  pc(head, { cx: 0, cy: -14, r: 8, fill: PP.ink }); pc(head, { cx: 36, cy: -14, r: 8, fill: PP.ink });
  pc(head, { cx: 46, cy: 22, rx: 30, ry: 22, fill: PP.snout });
  pc(head, { cx: 38, cy: 22, rx: 5, ry: 8, fill: PP.pinkDark }); pc(head, { cx: 56, cy: 22, rx: 5, ry: 8, fill: PP.pinkDark });
  pc(head, { cx: -24, cy: 18, r: 12, fill: PP.cheek, opacity: 0.7 });
  return { g: root, body, head, legs };
}
function pigPose(p, { x = 0, y = 0, s = 1, flip = false, t = 0, munch = 0, trot = 0, bob = 0 } = {}) {
  tf(p.g, x, y, flip ? -s : s, 0, s);
  const sw = trot ? Math.sin(t * trot * Math.PI * 2) : 0;
  p.legs.forEach((l, i) => tf(l, [-70, -30, 40, 80][i], -60, 1, (i % 2 ? 1 : -1) * sw * 22));
  tf(p.body, 0, bob - (trot ? Math.abs(sw) * 8 : 0));
  tf(p.head, 120, -140 + munch * 18, 1, munch * 18);
}
function wings(g, x, y, s, flap) {
  for (const sx of [-1, 1]) { const w = el('g', {}, g); tf(w, x, y, s * sx, sx * flap, s); pc(w, { d: 'M0 0 Q-60 -90 -130 -70 Q-110 -40 -120 -20 Q-90 -10 -100 10 Q-50 20 0 0Z', fill: PP.white }); }
}
function halo(g, x, y, s) { pc(g, { cx: x, cy: y, rx: 60 * s, ry: 16 * s, fill: 'none', stroke: PP.mustard, 'stroke-width': 12 * s }); }

// ---------- props & places ----------
function usFlag(g, x, y, s = 1, wave = 0) {
  const f = el('g', {}, g); tf(f, x, y, s);
  pc(f, { x: -6, y: -300, width: 12, height: 300, fill: PP.brown });
  const cl = el('g', {}, f); tf(cl, 6, -296, 1, 0, 1 + wave * 0.04);
  for (let i = 0; i < 7; i++) pc(cl, { x: 0, y: i * 20, width: 200, height: 20, fill: i % 2 ? PP.white : PP.red });
  pc(cl, { x: 0, y: 0, width: 86, height: 80, fill: PP.blue });
  for (let i = 0; i < 9; i++) pc(cl, { cx: 14 + (i % 3) * 28, cy: 14 + Math.floor(i / 3) * 26, r: 5, fill: PP.white });
  return f;
}
function ukFlag(g, x, y, s = 1, wave = 0) { // simplified naval ensign
  const f = el('g', {}, g); tf(f, x, y, s);
  pc(f, { x: -6, y: -300, width: 12, height: 300, fill: PP.brown });
  const cl = el('g', {}, f); tf(cl, 6, -296, 1, 0, 1 + wave * 0.04);
  pc(cl, { x: 0, y: 0, width: 200, height: 140, fill: PP.white });
  pc(cl, { x: 0, y: 56, width: 200, height: 28, fill: PP.red }); pc(cl, { x: 86, y: 0, width: 28, height: 140, fill: PP.red });
  pc(cl, { x: 0, y: 0, width: 80, height: 56, fill: PP.blue });
  el('path', { d: 'M0 0 L80 56 M80 0 L0 56', stroke: PP.white, 'stroke-width': 9 }, cl);
  el('path', { d: 'M0 0 L80 56 M80 0 L0 56', stroke: PP.red, 'stroke-width': 4 }, cl);
  pc(cl, { x: 30, y: 0, width: 20, height: 56, fill: PP.white }); pc(cl, { x: 0, y: 20, width: 80, height: 16, fill: PP.white });
  pc(cl, { x: 34, y: 0, width: 12, height: 56, fill: PP.red }); pc(cl, { x: 0, y: 23, width: 80, height: 10, fill: PP.red });
  return f;
}
function warship(g, x, y, s = 1, rockT = 0) {
  const w = el('g', {}, g); tf(w, x, y, s, Math.sin(rockT * 2) * 3);
  for (const mx of [-120, 0, 120]) {
    pc(w, { x: mx - 6, y: -330, width: 12, height: 300, fill: PP.brownDark });
    pc(w, { d: `M${mx - 70} -300 Q${mx} -330 ${mx + 70} -300 L${mx + 60} -200 Q${mx} -220 ${mx - 60} -200 Z`, fill: PP.white });
    pc(w, { d: `M${mx - 60} -180 Q${mx} -205 ${mx + 60} -180 L${mx + 52} -90 Q${mx} -110 ${mx - 52} -90 Z`, fill: PP.white });
  }
  pc(w, { d: 'M-260 -40 L260 -40 L210 60 L-220 60 Z', fill: PP.ink });
  pc(w, { x: -250, y: -12, width: 490, height: 18, fill: PP.mustard });
  for (let i = 0; i < 8; i++) pc(w, { x: -210 + i * 56, y: -10, width: 22, height: 14, fill: PP.ink });
  ukFlag(w, 250, -40, 0.45);
  return w;
}
function cannon(g, x, y, s = 1, flip = false) {
  const c = el('g', {}, g); tf(c, x, y, flip ? -s : s, 0, s);
  pc(c, { d: 'M-30 -70 L150 -100 Q166 -96 162 -76 L-20 -30 Z', fill: PP.ink });
  pc(c, { cx: 0, cy: -30, r: 40, fill: PP.brown }); pc(c, { cx: 0, cy: -30, r: 12, fill: PP.brownDark });
  return c;
}
function tent(g, x, y, s = 1, color = PP.white) {
  const t = el('g', {}, g); tf(t, x, y, s);
  pc(t, { d: 'M-140 0 L0 -180 L140 0 Z', fill: color }); pc(t, { d: 'M-30 0 L0 -100 L30 0 Z', fill: PP.brownDark });
  return t;
}
function potato(g, x, y, s = 1, r = 0) {
  const p = el('g', {}, g); tf(p, x, y, s, r);
  pc(p, { d: 'M-40 -6 Q-36 -34 0 -30 Q38 -34 42 -4 Q40 26 0 24 Q-42 26 -40 -6Z', fill: '#c09356' });
  pc(p, { cx: -14, cy: -6, r: 4, fill: PP.brownDark }); pc(p, { cx: 12, cy: 6, r: 4, fill: PP.brownDark }); pc(p, { cx: 18, cy: -12, r: 3, fill: PP.brownDark });
  return p;
}
function bill(g, x, y, amount, s = 1, rot = 0) {
  const b = el('g', {}, g); tf(b, x, y, s, rot);
  pc(b, { x: -150, y: -70, width: 300, height: 140, rx: 8, fill: '#9cc59a' });
  pc(b, { x: -132, y: -54, width: 264, height: 108, rx: 6, fill: 'none', stroke: '#4f7a52', 'stroke-width': 5 });
  const t = el('text', { x: 0, y: 26, 'font-family': 'Fred', 'font-weight': 700, 'font-size': 76, fill: '#2f5233', 'text-anchor': 'middle' }, b); t.textContent = amount;
  return b;
}
function island(g, x, y, s = 1) {
  const i = el('g', {}, g); tf(i, x, y, s);
  pc(i, { d: smoothPath([[-330, 20], [-260, -70], [-120, -110], [40, -96], [200, -120], [320, -40], [300, 30], [100, 60], [-150, 56]]), fill: PP.sand });
  pc(i, { d: smoothPath([[-280, 0], [-220, -70], [-100, -96], [40, -84], [190, -104], [280, -30], [250, 10], [60, 30], [-140, 30]]), fill: PP.sage });
  for (const [tx, ts] of [[-160, 1], [-60, 0.8], [140, 0.9]]) { const tr = el('g', {}, i); tf(tr, tx, -80, ts); pc(tr, { x: -10, y: -60, width: 20, height: 70, fill: PP.brown }); pc(tr, { d: 'M-60 -50 L0 -170 L60 -50 Z', fill: PP.sageDark }); pc(tr, { d: 'M-48 -100 L0 -200 L48 -100 Z', fill: PP.green }); }
  return i;
}
function waves(g, y, t, color = PP.sea, dark = PP.seaDark) {
  pc(g, { x: -100, y, width: 1280, height: 2000, fill: color });
  for (let k = 0; k < 3; k++) {
    const yy = y + 40 + k * 90, off = ((t * (30 + k * 15)) % 120);
    let d = `M${-200 - off} ${yy}`;
    for (let x = -200 - off; x < 1300; x += 120) d += ` q30 -26 60 0 q30 26 60 0`;
    el('path', { d, fill: 'none', stroke: k % 2 ? dark : '#8cc1db', 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
  }
}
function paperSky(g, top = PP.sky, bottom = '#d9eef6') {
  pc(g, { x: -100, y: -100, width: 1280, height: 2120, fill: bottom });
  pc(g, { x: -100, y: -100, width: 1280, height: 700, fill: top });
}
function pcloud(g, x, y, s = 1) { const c = el('g', {}, g); tf(c, x, y, s); pc(c, { d: 'M-110 20 Q-130 -30 -70 -34 Q-50 -90 10 -70 Q60 -100 90 -40 Q140 -30 120 20 Z', fill: PP.white }); return c; }
