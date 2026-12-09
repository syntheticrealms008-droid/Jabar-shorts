// Reusable art kit for the channel's flat "sticker" cartoon style.
// Every drawing is original SVG built in code. Origin of each character = feet center.
const NS = 'http://www.w3.org/2000/svg';
const INK = '#1b1b2f';
const PAL = {
  sky: '#8fd3ff', skyTop: '#4fb3f6', sun: '#ffd23f', cream: '#fff4d6',
  grass: '#7cc46a', grassDark: '#5aa64c', dirt: '#e39b52', dirtDark: '#c97c3a',
  wheat: '#f5c542', wheatDark: '#d9a520', khaki: '#c9a86a', khakiDark: '#a8884f',
  olive: '#6f7a3a', skin: '#f6c48f', red: '#e4473b', teal: '#1c7c7d', navy: '#20304f',
  emuBody: '#8b7663', emuFluff: '#6d5a4a', emuNeck: '#5f86c4', emuHead: '#56606e',
  beak: '#f2b43a', leg: '#5c5864', metal: '#3a3f47', brass: '#e0a83a', white: '#ffffff',
};

function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function tf(e, x = 0, y = 0, s = 1, r = 0, sy) {
  e.setAttribute('transform', `translate(${x} ${y}) rotate(${r}) scale(${s} ${sy === undefined ? s : sy})`);
}
function show(e, v) { e.setAttribute('display', v ? 'inline' : 'none'); }
function op(e, v) { e.setAttribute('opacity', Math.max(0, Math.min(1, v))); }

// ---------- easing / timing ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * clamp(t);
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const easeIn = x => Math.pow(clamp(x), 3);
const easeInOut = x => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const easeOutBack = x => { x = clamp(x); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const popIn = (t, t0, d = 0.35) => (t < t0 ? 0 : easeOutBack((t - t0) / d));
const wobble = (t, f = 2, a = 1, ph = 0) => Math.sin((t * f + ph) * Math.PI * 2) * a;
// deterministic pseudo-random
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- shapes ----------
function scallop(cx, cy, rx, ry, n, bump) {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    if (i === 0) { d += `M${x.toFixed(1)} ${y.toFixed(1)}`; continue; }
    const am = ((i - 0.5) / n) * Math.PI * 2;
    const qx = cx + Math.cos(am) * (rx + bump), qy = cy + Math.sin(am) * (ry + bump);
    d += ` Q${qx.toFixed(1)} ${qy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d + 'Z';
}
function smoothPath(pts, closed = true) { // Catmull-Rom -> cubic bezier
  const p = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M${p[1][0]} ${p[1][1]}`;
  for (let i = 1; i < p.length - 2; i++) {
    const [x0, y0] = p[i - 1], [x1, y1] = p[i], [x2, y2] = p[i + 1], [x3, y3] = p[i + 2];
    d += ` C${(x1 + (x2 - x0) / 6).toFixed(1)} ${(y1 + (y2 - y0) / 6).toFixed(1)} ${(x2 - (x3 - x1) / 6).toFixed(1)} ${(y2 - (y3 - y1) / 6).toFixed(1)} ${x2} ${y2}`;
  }
  return d + (closed ? 'Z' : '');
}
function inkLine(g, d, color, w) { // outlined stroke
  el('path', { d, fill: 'none', stroke: INK, 'stroke-width': w + 14, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  return el('path', { d, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
}
function blob(g, attrs) { return el(attrs.d ? 'path' : (attrs.rx !== undefined ? 'ellipse' : 'circle'), { stroke: INK, 'stroke-width': 9, 'stroke-linejoin': 'round', ...attrs }, g); }
function txt(g, s, x, y, size, fill = '#fff', opts = {}) {
  const t = el('text', { x, y, 'font-family': opts.font || 'Lucky', 'font-size': size, fill, 'text-anchor': opts.anchor || 'middle',
    stroke: opts.stroke || INK, 'stroke-width': opts.sw === undefined ? size * 0.16 : opts.sw, 'paint-order': 'stroke', 'stroke-linejoin': 'round',
    'letter-spacing': opts.ls || 0 }, g);
  t.textContent = s; return t;
}

// ---------- eyes / faces ----------
function eye(g, x, y, r) {
  const e = el('g', {}, g); tf(e, x, y);
  el('ellipse', { cx: 0, cy: 0, rx: r, ry: r * 1.12, fill: '#fff', stroke: INK, 'stroke-width': 6 }, e);
  const pupil = el('circle', { cx: 0, cy: 0, r: r * 0.48, fill: INK }, e);
  el('circle', { cx: -r * 0.18, cy: -r * 0.22, r: r * 0.16, fill: '#fff' }, pupil.parentNode);
  return { g: e, look(dx, dy) { pupil.setAttribute('cx', dx * r * 0.42); pupil.setAttribute('cy', dy * r * 0.42); } };
}
const MOUTHS = {
  smile: 'M-30 0 Q0 30 30 0', grin: 'M-34 -4 Q0 44 34 -4 Z', frown: 'M-28 14 Q0 -12 28 14',
  o: 'M-12 0 a12 15 0 1 0 24 0 a12 15 0 1 0 -24 0', smug: 'M-30 6 Q5 22 32 -6', flat: 'M-24 6 L24 6',
};
function mouth(g, x, y) {
  const m = el('path', { d: MOUTHS.smile, fill: 'none', stroke: INK, 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
  tf(m, x, y);
  return { g: m, set(k) { m.setAttribute('d', MOUTHS[k]); m.setAttribute('fill', k === 'grin' ? '#7a2f2f' : (k === 'o' ? INK : 'none')); } };
}

// ---------- EMU ----------
function makeEmu(parent, opts = {}) {
  const root = el('g', {}, parent);
  const body = el('g', {}, root);
  const legs = [];
  for (const side of [-1, 1]) {
    const lg = el('g', {}, body); tf(lg, side * 26, -175);
    inkLine(lg, 'M0 0 L0 120 L8 175', PAL.leg, 14);
    inkLine(lg, 'M8 175 L40 178 M8 175 L-14 182 M8 175 L22 186', PAL.leg, 9);
    legs.push(lg);
  }
  const torso = el('g', {}, body);
  blob(torso, { d: scallop(-120, -250, 36, 52, 7, 16), fill: PAL.emuFluff }); // tail fluff
  blob(torso, { d: scallop(0, -255, 132, 92, 16, 18), fill: PAL.emuBody });
  el('path', { d: 'M-70 -275 q30 18 60 0 M-40 -228 q30 18 60 0 M20 -270 q25 16 50 0', fill: 'none', stroke: PAL.emuFluff, 'stroke-width': 7, 'stroke-linecap': 'round' }, torso);
  const neck = el('g', {}, body); tf(neck, 95, -300);
  inkLine(neck, 'M0 0 C 20 -60 0 -120 30 -175', PAL.emuNeck, 34);
  const head = el('g', {}, neck); tf(head, 30, -185);
  blob(head, { d: scallop(0, 0, 38, 34, 9, 7), fill: PAL.emuHead });
  const beak = blob(head, { d: 'M28 -6 L84 6 L28 18 Z', fill: PAL.beak, 'stroke-width': 7 });
  const ey = eye(head, 10, -8, 19);
  const hatSlot = el('g', {}, head); tf(hatSlot, 0, -30);
  if (opts.flip) tf(root, 0, 0, -1, 0, 1);
  return { g: root, body, torso, neck, head, legs, eye: ey, hatSlot, beak };
}
function emuPose(emu, { x = 0, y = 0, s = 1, flip = false, run = 0, t = 0, peck = 0, bob = 0, tilt = 0, look = [0.4, 0] } = {}) {
  tf(emu.g, x, y, flip ? -s : s, 0, s);
  const sw = run ? Math.sin(t * run * Math.PI * 2) : 0;
  tf(emu.legs[0], -26, -175, 1, sw * 38);
  tf(emu.legs[1], 26, -175, 1, -sw * 38);
  const hop = run ? Math.abs(Math.cos(t * run * Math.PI * 2)) * 14 : 0;
  tf(emu.torso, 0, -hop + bob, 1, tilt);
  tf(emu.neck, 95, -300 - hop + bob, 1, peck * 55 + (run ? 12 : 0) + tilt);
  emu.eye.look(look[0], look[1]);
}

// ---------- PERSON (soldier / farmer / officer) ----------
function makePerson(parent, opts = {}) {
  const color = opts.color || PAL.khaki, hat = opts.hat || 'slouch';
  const root = el('g', {}, parent);
  const legs = [];
  for (const side of [-1, 1]) {
    const lg = el('g', {}, root); tf(lg, side * 30, -70);
    blob(lg, { d: 'M-16 0 L16 0 L16 62 Q16 74 4 74 L-22 74 Q-34 74 -34 64 L-16 60 Z'.replace(/-34/g, side < 0 ? '-34' : '-34'), fill: opts.pants || PAL.khakiDark, 'stroke-width': 7 });
    legs.push(lg);
  }
  const torso = el('g', {}, root);
  blob(torso, { d: 'M-80 -60 Q-92 -230 0 -238 Q92 -230 80 -60 Q80 -10 0 -6 Q-80 -10 -80 -60Z', fill: color });
  if (opts.belt !== false) el('rect', { x: -82, y: -96, width: 164, height: 20, fill: '#6b4b2a', stroke: INK, 'stroke-width': 6 }, torso);
  if (opts.bib) { el('rect', { x: -44, y: -190, width: 88, height: 70, rx: 6, fill: '#fff', stroke: INK, 'stroke-width': 6 }, torso);
    const bt = el('text', { x: 0, y: -140, 'font-family': 'Lucky', 'font-size': 44, 'text-anchor': 'middle', fill: INK }, torso); bt.textContent = opts.bib; }
  const armL = el('g', {}, torso); tf(armL, -78, -190);
  inkLine(armL, 'M0 0 Q-30 50 -14 100', opts.armColor || color, 26);
  const armR = el('g', {}, torso); tf(armR, 78, -190);
  inkLine(armR, 'M0 0 Q30 50 14 100', opts.armColor || color, 26);
  const handR = blob(armR, { cx: 14, cy: 104, r: 18, fill: PAL.skin, 'stroke-width': 6 });
  const head = el('g', {}, torso); tf(head, 0, -300);
  blob(head, { cx: 0, cy: 0, r: 78, fill: opts.skin || PAL.skin });
  const eL = eye(head, -28, -10, 21), eR = eye(head, 28, -10, 21);
  const brows = el('path', { d: 'M-50 -42 L-12 -36 M12 -36 L50 -42', stroke: INK, 'stroke-width': 8, 'stroke-linecap': 'round' }, head);
  if (opts.mustache) blob(head, { d: 'M-40 28 Q-20 12 0 24 Q20 12 40 28 Q22 40 0 32 Q-22 40 -40 28Z', fill: '#4a3424', 'stroke-width': 5 });
  const mth = mouth(head, 0, opts.mustache ? 46 : 36);
  const hatG = el('g', {}, head);
  if (hat === 'slouch') { // Australian slouch hat, one side pinned up
    blob(hatG, { d: 'M-66 -50 Q-60 -122 0 -124 Q60 -122 66 -50 Z', fill: PAL.olive });
    el('rect', { x: -66, y: -66, width: 132, height: 16, fill: '#3e4420', stroke: INK, 'stroke-width': 6 }, hatG);
    blob(hatG, { rx: 118, ry: 20, cx: 14, cy: -50, fill: PAL.olive });
    blob(hatG, { d: 'M-66 -52 Q-96 -120 -70 -150 Q-48 -110 -40 -56 Z', fill: PAL.olive, 'stroke-width': 7 });
    blob(hatG, { cx: -68, cy: -112, r: 12, fill: PAL.sun, 'stroke-width': 5 });
  } else if (hat === 'cap') { // officer cap
    blob(hatG, { d: 'M-74 -48 Q-70 -110 0 -112 Q70 -110 74 -48 Z', fill: PAL.olive });
    blob(hatG, { d: 'M-70 -52 L70 -52 L96 -36 L-30 -34 Z', fill: '#2b2b2b', 'stroke-width': 7 });
    blob(hatG, { cx: 0, cy: -80, r: 13, fill: PAL.sun, 'stroke-width': 5 });
  } else if (hat === 'straw') { // farmer
    blob(hatG, { rx: 130, ry: 24, cx: 0, cy: -52, fill: '#f1d48a' });
    blob(hatG, { d: 'M-62 -54 Q-58 -120 0 -122 Q58 -120 62 -54 Z', fill: '#f1d48a' });
    el('rect', { x: -62, y: -72, width: 124, height: 14, fill: PAL.red, stroke: INK, 'stroke-width': 5 }, hatG);
  }
  else if (hat === 'top') {
    blob(hatG, { rx: 96, ry: 16, cx: 0, cy: -54, fill: '#2b2b2b' });
    blob(hatG, { d: 'M-52 -56 L-48 -170 L48 -170 L52 -56 Z', fill: '#2b2b2b' });
    el('rect', { x: -50, y: -82, width: 100, height: 16, fill: PAL.red, stroke: INK, 'stroke-width': 5 }, hatG);
  } else if (hat === 'flat') {
    blob(hatG, { d: 'M-72 -40 Q-74 -104 0 -110 Q70 -104 74 -50 L110 -44 Q112 -30 70 -32 Z', fill: opts.hatColor || '#7a6a58' });
  } else if (hat === 'bun') {
    blob(hatG, { cx: 0, cy: -84, r: 40, fill: opts.hairColor || '#5a3a24' });
    blob(hatG, { d: 'M-80 -10 Q-84 -86 0 -88 Q84 -86 80 -10 Q60 -52 0 -56 Q-60 -52 -80 -10Z', fill: opts.hairColor || '#5a3a24' });
  } else if (hat === 'hair') {
    blob(hatG, { d: 'M-80 -20 Q-86 -96 0 -98 Q86 -96 80 -20 Q50 -64 0 -62 Q-50 -64 -80 -20Z', fill: opts.hairColor || '#4a3424' });
  }
  const prop = el('g', {}, torso); // slot for held items
  mth.set(opts.mouth || 'smile');
  return { g: root, torso, head, legs, armL, armR, handR, eyes: [eL, eR], brows, mouth: mth, hat: hatG, prop };
}
function personPose(p, { x = 0, y = 0, s = 1, flip = false, walk = 0, t = 0, bob = 0, tilt = 0, look = [0, 0], armR = 0, armL = 0, brow = 0 } = {}) {
  tf(p.g, x, y, flip ? -s : s, 0, s);
  const sw = walk ? Math.sin(t * walk * Math.PI * 2) : 0;
  const hop = walk ? Math.abs(Math.cos(t * walk * Math.PI * 2)) * 10 : 0;
  tf(p.legs[0], -30, -70, 1, sw * 22); tf(p.legs[1], 30, -70, 1, -sw * 22);
  tf(p.torso, 0, -hop + bob, 1, tilt);
  tf(p.armR, 78, -190, 1, armR - sw * 10); tf(p.armL, -78, -190, 1, armL + sw * 10);
  p.eyes.forEach(e => e.look(look[0], look[1]));
  p.brows.setAttribute('d', `M-50 ${-42 - brow * 10} L-12 ${-36 + brow * 6} M12 ${-36 + brow * 6} L50 ${-42 - brow * 10}`);
}

// ---------- PROPS ----------
function makeGun(parent) { // Lewis-style light machine gun, origin at grip
  const g = el('g', {}, parent);
  blob(g, { d: 'M-40 -14 L150 -14 L150 14 L-40 14 Z', fill: PAL.metal, 'stroke-width': 7 });
  blob(g, { d: 'M150 -8 L230 -8 L230 8 L150 8 Z', fill: '#2a2d33', 'stroke-width': 6 });
  blob(g, { cx: 40, cy: -40, rx: 52, ry: 18, fill: '#2a2d33', 'stroke-width': 7 });
  blob(g, { d: 'M-40 -8 L-120 4 L-120 34 L-40 20 Z', fill: '#8a5a2b', 'stroke-width': 7 });
  return g;
}
function makeTruck(parent) { // 1930s flatbed, origin at ground center
  const g = el('g', {}, parent);
  const bodyG = el('g', {}, g);
  blob(bodyG, { d: 'M-300 -90 L90 -90 L90 -30 L-300 -30 Z', fill: '#7a6a3f' });
  blob(bodyG, { d: 'M90 -30 L90 -210 Q90 -232 112 -232 L200 -232 Q224 -232 230 -210 L250 -120 L330 -110 Q350 -106 350 -86 L350 -30 Z', fill: PAL.olive });
  blob(bodyG, { d: 'M118 -205 L200 -205 L218 -130 L118 -130 Z', fill: '#bfe6ff', 'stroke-width': 7 });
  blob(bodyG, { cx: 344, cy: -80, r: 12, fill: PAL.sun, 'stroke-width': 5 });
  const wheels = [];
  for (const wx of [-200, 230]) {
    const w = el('g', {}, g); tf(w, wx, -38);
    blob(w, { cx: 0, cy: 0, r: 56, fill: '#2b2b2b' });
    blob(w, { cx: 0, cy: 0, r: 24, fill: '#9aa3ad', 'stroke-width': 6 });
    el('path', { d: 'M-24 0 L24 0 M0 -24 L0 24', stroke: INK, 'stroke-width': 6 }, w);
    wheels.push(w);
  }
  const bed = el('g', {}, bodyG); tf(bed, -120, -90);
  return { g, body: bodyG, wheels, bed };
}
function makeBullet(parent) {
  const g = el('g', {}, parent);
  blob(g, { d: 'M-16 0 L16 0 L16 -70 L-16 -70 Z', fill: PAL.brass, 'stroke-width': 6 });
  blob(g, { d: 'M-16 -70 Q-16 -108 0 -118 Q16 -108 16 -70 Z', fill: '#c9733a', 'stroke-width': 6 });
  el('rect', { x: -16, y: -14, width: 32, height: 8, fill: '#b9852b' }, g);
  return g;
}
function makeFlag(parent, color = '#fff') {
  const g = el('g', {}, parent);
  inkLine(g, 'M0 0 L0 -200', '#8a5a2b', 10);
  const cloth = blob(g, { d: 'M4 -196 Q50 -214 96 -196 L96 -130 Q50 -148 4 -130 Z', fill: color, 'stroke-width': 7 });
  return { g, cloth };
}
function makeTread(parent) { // tank treads for the "emu tank"
  const g = el('g', {}, parent);
  blob(g, { d: 'M-170 -10 Q-200 -10 -200 -50 Q-200 -90 -170 -90 L170 -90 Q200 -90 200 -50 Q200 -10 170 -10 Z', fill: '#4b5320' });
  const wheels = [];
  for (let i = -3; i <= 3; i++) wheels.push(blob(g, { cx: i * 50, cy: -50, r: 22, fill: '#9aa3ad', 'stroke-width': 6 }));
  return { g, wheels };
}

// ---------- BACKGROUNDS ----------
let __gid = 0;
function gradient(svg, stops, x2 = 0, y2 = 1) {
  const id = 'gr' + (++__gid);
  let defs = svg.querySelector('defs') || el('defs', {}, svg);
  const lg = el('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, defs);
  stops.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, lg));
  return `url(#${id})`;
}
function skyBg(g, svg, top = PAL.skyTop, bottom = PAL.sky) {
  el('rect', { x: -200, y: -200, width: 1480, height: 2320, fill: gradient(svg, [[0, top], [1, bottom]]) }, g);
}
function sun(g, x, y, r = 110) {
  const s = el('g', {}, g); tf(s, x, y);
  for (let i = 0; i < 12; i++) el('path', { d: `M0 ${-r - 20} L14 ${-r - 70} L-14 ${-r - 70} Z`, fill: '#ffe680', transform: `rotate(${i * 30})` }, s);
  blob(s, { cx: 0, cy: 0, r, fill: PAL.sun });
  return s;
}
function cloud(g, x, y, s = 1) {
  const c = el('g', {}, g); tf(c, x, y, s);
  blob(c, { d: 'M-120 30 Q-150 -20 -90 -30 Q-70 -90 0 -70 Q60 -110 100 -40 Q160 -30 130 30 Z', fill: '#fff', 'stroke-width': 8 });
  return c;
}
function ground(g, y, color = PAL.grass, dark = PAL.grassDark) {
  blob(g, { d: `M-200 ${y + 40} Q300 ${y - 30} 700 ${y + 10} Q1000 ${y + 30} 1280 ${y} L1280 2200 L-200 2200 Z`, fill: color });
  el('path', { d: `M-200 ${y + 120} Q400 ${y + 80} 1280 ${y + 130}`, fill: 'none', stroke: dark, 'stroke-width': 10, opacity: 0.6 }, g);
}
function wheatPatch(g, x, y, n = 9, seed = 1, scale = 1) {
  const r = rng(seed), stalks = [];
  for (let i = 0; i < n; i++) {
    const s = el('g', {}, g); const sx = x + (i - n / 2) * 38 * scale + r() * 14, h = (160 + r() * 80) * scale;
    tf(s, sx, y);
    inkLine(s, `M0 0 L0 ${-h}`, PAL.wheatDark, 7);
    blob(s, { cx: 0, cy: -h - 22 * scale, rx: 14 * scale, ry: 34 * scale, fill: PAL.wheat, 'stroke-width': 6 });
    stalks.push({ s, x: sx });
  }
  return stalks;
}
function dust(g, x, y, s, alpha) {
  const d = el('g', {}, g); tf(d, x, y, s); op(d, alpha);
  blob(d, { d: scallop(0, 0, 60, 40, 8, 14), fill: '#f2d9b3', 'stroke-width': 6 });
  return d;
}
function burst(g, x, y, r, color = PAL.sun, n = 14) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? r * 0.62 : r;
    d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1);
  }
  return blob(g, { d: d + 'Z', fill: color });
}
function australia(g, x, y, w, color = PAL.dirt) {
  const P = [[.78, 0], [.80, .12], [.86, .22], [.90, .32], [.95, .42], [.98, .55], [.96, .66], [.92, .76], [.86, .85], [.78, .9],
    [.70, .86], [.64, .78], [.60, .80], [.55, .72], [.50, .70], [.40, .68], [.30, .72], [.20, .76], [.10, .80], [.06, .74], [.04, .60],
    [.02, .45], [.05, .35], [.12, .28], [.20, .22], [.28, .15], [.36, .10], [.42, .04], [.50, .06], [.55, .10], [.60, .16], [.65, .24], [.70, .18], [.72, .10], [.76, .04]];
  const h = w * 0.86;
  const m = el('g', {}, g); tf(m, x, y);
  blob(m, { d: smoothPath(P.map(([px, py]) => [(px - 0.5) * w, (py - 0.5) * h])), fill: color, 'stroke-width': 10 });
  blob(m, { d: smoothPath([[.80, .95], [.86, .95], [.85, 1.02], [.81, 1.02]].map(([px, py]) => [(px - 0.5) * w, (py - 0.5) * h])), fill: color, 'stroke-width': 8 });
  return m;
}
function speedLines(g, x, y, len, n, seed, alpha = 1) {
  const r = rng(seed), grp = el('g', {}, g); op(grp, alpha);
  for (let i = 0; i < n; i++) {
    const yy = y + (r() - 0.5) * 160, l = len * (0.5 + r() * 0.5);
    el('path', { d: `M${x} ${yy} L${x - l} ${yy}`, stroke: '#fff', 'stroke-width': 8, 'stroke-linecap': 'round', opacity: 0.8 }, grp);
  }
  return grp;
}
function confetti(g, t, seed, n = 60) {
  const r = rng(seed), grp = el('g', {}, g), cols = [PAL.red, PAL.sun, '#4fb3f6', '#7cc46a', '#ff8fc7'];
  for (let i = 0; i < n; i++) {
    const x0 = r() * 1080, sp = 260 + r() * 260, ph = r() * 3, c = cols[i % cols.length];
    const y = ((t + ph) * sp) % 2100 - 100, x = x0 + Math.sin((t + ph) * 3) * 30;
    el('rect', { x: -10, y: -6, width: 20, height: 12, fill: c, transform: `translate(${x} ${y}) rotate(${(t * 300 + i * 40) % 360})` }, grp);
  }
  return grp;
}

function dizzy(p, t) { // spiral eyes + orbiting stars on a person
  p.eyes.forEach((e, i) => { const sp = el('path', { d: 'M0 0 a4 4 0 0 1 8 0 a8 8 0 0 1 -16 0 a12 12 0 0 1 24 0', fill: 'none', stroke: INK, 'stroke-width': 4, transform: `rotate(${t * 400 + i * 90})` }, e.g); });
  for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; const st = el('g', {}, p.head); tf(st, Math.cos(a) * 110, -120 + Math.sin(a) * 26, 0.5); burst(st, 0, 0, 34, PAL.sun, 5); }
}
function nameTagShared(g, s, x, y, k, color = PAL.navy) { if (k <= 0) return; const t = el('g', {}, g); tf(t, x, y, k, -3); const w = s.length * 40 + 60; el('rect', { x: -w / 2, y: -50, width: w, height: 90, rx: 16, fill: color, stroke: INK, 'stroke-width': 8 }, t); txt(t, s, 0, 22, 64, '#fff', { sw: 0 }); }
if (typeof nameTag === 'undefined') var nameTag = nameTagShared;
