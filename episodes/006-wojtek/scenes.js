// Episode 006 — Wojtek the soldier bear (paper style)
function frame(svg, g, lt) { paperSetup(svg); return boil(svg, lt); }
const BR = { fur: '#8a5a3c', furDark: '#6e4529', belly: '#b9875c', snout: '#dcb088' };
function bear(parent, opts = {}) {
  const root = el('g', {}, parent);
  const legs = [];
  for (const sx of [-1, 1]) { const l = el('g', {}, root); tf(l, sx * 50, -130); pc(l, { x: -36, y: 0, width: 72, height: 130, rx: 30, fill: BR.furDark }); pin(l, 0, 14, 8); legs.push(l); }
  const torso = el('g', {}, root);
  pc(torso, { cx: 0, cy: -240, rx: 125, ry: 145, fill: BR.fur });
  pc(torso, { cx: 0, cy: -215, rx: 78, ry: 95, fill: BR.belly });
  const arms = [];
  for (const sx of [-1, 1]) { const a = el('g', {}, torso); tf(a, sx * 105, -320); pc(a, { x: -30, y: -10, width: 60, height: 150, rx: 28, fill: BR.furDark }); pin(a, 0, 6, 8); arms.push(a); }
  const head = el('g', {}, torso); tf(head, 0, -420);
  for (const sx of [-1, 1]) { pc(head, { cx: sx * 62, cy: -62, r: 34, fill: BR.fur }); pc(head, { cx: sx * 62, cy: -62, r: 18, fill: BR.snout }); }
  pc(head, { cx: 0, cy: 0, r: 92, fill: BR.fur });
  pc(head, { cx: 0, cy: 30, rx: 46, ry: 36, fill: BR.snout });
  pc(head, { cx: 0, cy: 14, rx: 18, ry: 13, fill: PP.ink });
  const eyes = [pc(head, { cx: -34, cy: -16, r: 9, fill: PP.ink }), pc(head, { cx: 34, cy: -16, r: 9, fill: PP.ink })];
  const mouth = el('path', { d: 'M-16 44 Q0 56 16 44', stroke: PP.ink, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, head);
  const hat = el('g', {}, head);
  if (opts.beret) { pc(hat, { d: 'M-84 -50 Q-96 -120 10 -124 Q104 -116 78 -54 Z', fill: '#5a5a3a' }); pc(hat, { cx: -46, cy: -80, r: 13, fill: PP.mustard }); }
  const prop = el('g', {}, torso);
  return { g: root, torso, legs, arms, head, eyes, mouth, hat, prop };
}
function bearPose(b, { x = 0, y = 0, s = 1, flip = false, walk = 0, t = 0, armL = 0, armR = 0, tilt = 0, bob = 0, smile = true, look = 0 } = {}) {
  tf(b.g, x, y, flip ? -s : s, 0, s);
  const sw = walk ? Math.sin(t * walk * Math.PI * 2) : 0, hop = walk ? Math.abs(Math.cos(t * walk * Math.PI * 2)) * 12 : 0;
  tf(b.legs[0], -50, -130, 1, sw * 16); tf(b.legs[1], 50, -130, 1, -sw * 16);
  tf(b.torso, 0, -hop + bob, 1, tilt);
  tf(b.arms[0], -105, -320, 1, armL + sw * 10); tf(b.arms[1], 105, -320, 1, armR - sw * 10);
  b.eyes[0].setAttribute('cx', -34 + look * 6); b.eyes[1].setAttribute('cx', 34 + look * 6);
  b.mouth.setAttribute('d', smile ? 'M-20 42 Q0 62 20 42' : 'M-14 50 L14 50');
}
function mug(g, x, y, s, r = 0) { const m = el('g', {}, g); tf(m, x, y, s, r); pc(m, { x: -40, y: -90, width: 80, height: 100, rx: 10, fill: '#e9a23b' }); pc(m, { d: 'M-46 -96 Q-30 -130 0 -112 Q30 -134 46 -96 Z', fill: PP.white }); pc(m, { d: 'M40 -70 Q78 -60 40 -20', fill: 'none', stroke: '#e9a23b', 'stroke-width': 14 }); return m; }
function crate(g, x, y, s, r = 0) { const c = el('g', {}, g); tf(c, x, y, s, r); pc(c, { x: -110, y: -80, width: 220, height: 130, rx: 6, fill: '#a9773f' }); pc(c, { x: -110, y: -80, width: 220, height: 18, fill: '#8c5f2e' }); pc(c, { x: -110, y: 30, width: 220, height: 18, fill: '#8c5f2e' }); const t = el('text', { x: 0, y: 2, 'font-family': 'Lucky', 'font-size': 52, fill: '#3e2a14', 'text-anchor': 'middle' }, c); t.textContent = 'AMMO'; return c; }
function shell(g, x, y, s, r = 0) { const sh = el('g', {}, g); tf(sh, x, y, s, r); pc(sh, { x: -18, y: -70, width: 36, height: 80, fill: PP.mustard }); pc(sh, { d: 'M-18 -70 Q-18 -112 0 -122 Q18 -112 18 -70 Z', fill: '#b5643a' }); return sh; }
function truckP(g, x, y, s) { const t = el('g', {}, g); tf(t, x, y, s); pc(t, { x: -320, y: -170, width: 400, height: 110, rx: 8, fill: '#6f7a4a' }); pc(t, { d: 'M80 -60 L80 -230 Q80 -250 100 -250 L190 -250 Q210 -250 220 -230 L260 -130 L300 -120 L300 -60 Z', fill: '#5d6a3c' }); pc(t, { x: 110, y: -230, width: 80, height: 70, rx: 6, fill: '#cfe7f2' }); for (const wx of [-220, 200]) { pc(t, { cx: wx, cy: -50, r: 52, fill: PP.ink }); pc(t, { cx: wx, cy: -50, r: 18, fill: '#9aa3ad' }); } const bed = el('g', {}, t); tf(bed, -120, -170); return { g: t, bed }; }
function checklist(g, items, x, y, k) { if (k <= 0) return; const c = el('g', {}, g); tf(c, x, y, k, -2); pc(c, { x: -330, y: -60, width: 660, height: items.length * 110 + 60, rx: 14, fill: PP.white });
  items.forEach(([label, on], i) => { const yy = i * 110 + 30; pc(c, { x: -290, y: yy - 40, width: 60, height: 60, rx: 8, fill: 'none', stroke: PP.ink, 'stroke-width': 6 }); if (on) el('path', { d: `M-282 ${yy - 12} L-262 ${yy + 10} L-226 ${yy - 36}`, fill: 'none', stroke: '#2e9e5b', 'stroke-width': 12, 'stroke-linecap': 'round' }, c); const t = el('text', { x: -200, y: yy + 2, 'font-family': 'Lucky', 'font-size': 60, fill: PP.ink }, c); t.textContent = label; }); }

SCENES.hook = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); pc(bg, { x: -100, y: -100, width: 1280, height: 2120, fill: '#e8dcc0' });
  const R = layer(bg, true); for (let i = 0; i < 12; i++) pc(R, { d: 'M540 1000 L640 -900 L440 -900 Z', fill: i % 2 ? '#e0cfa8' : '#d8c497', transform: `rotate(${i * 30} 540 1000)` });
  pc(R, { x: -100, y: 1180, width: 1280, height: 900, fill: '#9b8f6a' });
  const L = layer(g);
  [[150, 0], [930, 1]].forEach(([x, i]) => { const p = puppet(L, 'polish'); puppetPose(p, { x, y: 1360, s: 0.9, flip: i === 1, mouth: q > c.word(0, 13) ? 'o' : 'flat', armR: -150, brow: 0.3, look: i ? 1 : -1 }); });
  const b = bear(L, { beret: true }); bearPose(b, { x: 540, y: 1370, s: 1.0, armR: -150, look: 0, bob: Math.sin(q * 4) * 4 });
  const k = popIn(q, c.word(0, 13) - 0.1);
  if (k > 0) { const t = bigText(L, 'A BEAR?!', 540, 560, 130, PP.mustard, -5); tf(t, 540, 560, k, -5); }
  grainOverlay(g);
};

SCENES.cub = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); paperSky(bg, '#f1c990', '#f6e2bd');
  const R = layer(bg, true); pc(R, { d: 'M-100 1060 Q300 980 700 1040 Q1000 1080 1180 1020 L1180 2100 L-100 2100 Z', fill: '#d4b07a' });
  const L = layer(g);
  const p = puppet(L, 'polish'); puppetPose(p, { x: 400, y: 1380, s: 1.15, armL: 80, armR: -80, mouth: 'grin', brow: 0.4, look: 1 });
  const b = bear(L); bearPose(b, { x: 600, y: 1250, s: 0.42, tilt: Math.sin(q * 3) * 6, look: -1 });
  for (let i = 0; i < 3; i++) { const ph = (q * 0.6 + i / 3) % 1; const h = el('g', {}, L); tf(h, 640 + i * 70, 820 - ph * 300, 0.7 + ph * 0.4); op(h, 1 - ph); pc(h, { d: 'M0 30 L-40 -10 Q-50 -40 -22 -42 Q-6 -42 0 -26 Q6 -42 22 -42 Q50 -40 40 -10 Z', fill: PP.red }); }
  const nk = popIn(q, c.word(0, 6) - 0.1);
  if (nk > 0) { const t = tag(L, 'WOJTEK', 760, 600, 100, '#6e4529', PP.white, 4); tf(t, 760, 600, nk, 4); }
  const yk = popIn(q, c.word(0, 8) - 0.1);
  if (yk > 0) { const t = tag(L, '1942', 760, 430, 80, PP.navy, PP.white, -3); tf(t, 760, 430, yk, -3); }
  grainOverlay(g);
};

SCENES.beer = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); paperSky(bg);
  const R = layer(bg, true); pc(R, { x: -100, y: 1180, width: 1280, height: 900, fill: '#c9a46a' });
  const L = layer(g);
  const tr = truckP(L, 520 + Math.sin(q * 2) * 10, 1330, 1.15);
  const b = bear(tr.bed, { beret: true }); bearPose(b, { x: 0, y: 0, s: 0.55, armR: lt > c.word(0, 2) - 0.1 ? -120 : -20, bob: Math.sin(q * 8) * 4 });
  if (lt > c.word(0, 2) - 0.1) mug(b.arms[1], 0, 170, 0.9, 180);
  const items = [['BEER', lt > c.word(0, 2) - 0.1], ['WRESTLING', lt > c.word(0, 3) - 0.1], ['TRUCK RIDES', lt > c.word(0, 7) - 0.1]];
  checklist(L, items, 540, 400, popIn(q, 0.05));
  grainOverlay(g);
};

SCENES.enlist = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); paperSky(bg, '#a9cfe3', '#a9cfe3');
  const W = layer(g, true); waves(W, 980, q);
  const S = layer(g, true); const sh = el('g', {}, S); tf(sh, 760, 1000, 1, Math.sin(q * 2) * 2);
  pc(sh, { d: 'M-320 -60 L320 -60 L260 60 L-280 60 Z', fill: '#59616b' }); pc(sh, { x: -200, y: -170, width: 300, height: 110, rx: 8, fill: '#e3ddd0' }); pc(sh, { x: 120, y: -230, width: 60, height: 170, fill: PP.red });
  const L = layer(g);
  const made = lt > c.word(0, 9) - 0.1;
  if (!made) { const nk = popIn(q, c.word(0, 2) - 0.1); if (nk > 0) { const s = el('g', {}, L); tf(s, 300, 560, nk, -4); pc(s, { x: -220, y: -90, width: 440, height: 180, rx: 12, fill: PP.white }); const t = el('text', { x: 0, y: 26, 'font-family': 'Lucky', 'font-size': 84, fill: PP.red, 'text-anchor': 'middle' }, s); t.textContent = 'NO ANIMALS'; } }
  const b = bear(L, { beret: made }); bearPose(b, { x: 280, y: 1380, s: 0.9, armR: made ? -150 : 0, look: 1, smile: made });
  if (made) {
    const fk = popIn(q, c.word(0, 9) - 0.1, 0.35);
    const f = el('g', {}, L); tf(f, 720, 560, fk, 3);
    pc(f, { x: -260, y: -260, width: 520, height: 520, fill: '#f6efdc' });
    const t1 = el('text', { x: 0, y: -170, 'font-family': 'Lucky', 'font-size': 62, fill: PP.ink, 'text-anchor': 'middle' }, f); t1.textContent = 'ENLISTMENT';
    [['NAME:', 'WOJTEK'], ['RANK:', lt > c.word(0, 16) - 0.1 ? 'PRIVATE' : ''], ['SERIAL NO.:', lt > c.word(0, 18) - 0.1 ? '✔' : '']].forEach(([k, v], i) => {
      const a = el('text', { x: -220, y: -70 + i * 100, 'font-family': 'Fred', 'font-weight': 700, 'font-size': 44, fill: '#5a4b3a' }, f); a.textContent = k;
      const bb = el('text', { x: 40, y: -70 + i * 100, 'font-family': 'Lucky', 'font-size': 52, fill: PP.navy }, f); bb.textContent = v; });
    const sk = (q - c.word(0, 13) + 0.05) / 0.2; if (sk > 0) { const st = el('g', {}, f); tf(st, 60, 200, 1 + 0.6 * (1 - clamp(sk)), -12); op(st, clamp(sk * 2)); pc(st, { x: -200, y: -60, width: 400, height: 120, rx: 12, fill: 'none', stroke: PP.red, 'stroke-width': 12 }); const t = el('text', { x: 0, y: 28, 'font-family': 'Lucky', 'font-size': 80, fill: PP.red, 'text-anchor': 'middle' }, st); t.textContent = 'OFFICIAL'; }
  }
  grainOverlay(g);
};

SCENES.cassino = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); paperSky(bg, '#c9b8a0', '#e3d6c2');
  const H = layer(bg, true); pc(H, { d: 'M-100 900 L150 620 L380 860 L620 560 L860 820 L1180 640 L1180 2100 L-100 2100 Z', fill: '#9c8f7a' });
  pc(H, { x: 560, y: 520, width: 120, height: 60, fill: '#d8cfc0' });
  pc(H, { d: 'M-100 1120 Q540 1060 1180 1130 L1180 2100 L-100 2100 Z', fill: '#7d8a5a' });
  for (let i = 0; i < 3; i++) { const ph = (q * 0.3 + i / 3) % 1; pc(H, { cx: 200 + i * 320, cy: 760 - ph * 200, r: 40 + ph * 50, fill: '#efe8dc', opacity: 0.8 - ph * 0.6 }); }
  const L = layer(g);
  crate(L, 840, 1330, 0.85); crate(L, 840, 1210, 0.85, 4); crate(L, 820, 1090, 0.85, -3);
  const x = lerp(-200, 470, clamp(q / 2.2));
  const b = bear(L, { beret: true }); bearPose(b, { x, y: 1380, s: 0.85, walk: q < 2.2 ? 1.6 : 0, t: q, armL: 160, armR: -160 });
  crate(b.torso, 0, -560, 1.0);
  const tk = popIn(q, c.word(0, 4) - 0.1);
  if (tk > 0) { const t = tag(L, 'MONTE CASSINO · 1944', 540, 330, 66, PP.navy, PP.white, -2); tf(t, 540, 330, tk, -2); }
  grainOverlay(g);
};

SCENES.badge = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); pc(bg, { x: -100, y: -100, width: 1280, height: 2120, fill: '#2f4858' });
  const R = layer(bg, true); const rg = el('g', {}, R); tf(rg, 540, 860, 1, q * 15); for (let i = 0; i < 16; i++) pc(rg, { d: 'M0 0 L90 -1400 L-90 -1400 Z', fill: '#38566a', transform: `rotate(${i * 22.5})` });
  const L = layer(g);
  const k = popIn(q, 0.05, 0.45);
  const bd = el('g', {}, L); tf(bd, 540, 860, k * (1 + Math.sin(q * 3) * 0.02));
  pc(bd, { cx: 0, cy: 0, r: 330, fill: PP.mustard }); pc(bd, { cx: 0, cy: 0, r: 280, fill: '#f3e6c4' });
  const b = bear(bd); bearPose(b, { x: 0, y: 200, s: 0.62, armL: 150, armR: -150 });
  shell(b.torso, 0, -600, 2.4, 90);
  const t = tag(L, '22ND ARTILLERY SUPPLY CO.', 540, 1290, 50, PP.mustard, PP.ink, 0); op(t, clamp((q - 0.6) * 3));
  grainOverlay(g);
};

SCENES.corporal = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); pc(bg, { x: -100, y: -100, width: 1280, height: 2120, fill: '#f0d9a8' });
  const R = layer(bg, true); const rg = el('g', {}, R); tf(rg, 540, 900, 1, q * 20); for (let i = 0; i < 16; i++) pc(rg, { d: 'M0 0 L100 -1500 L-100 -1500 Z', fill: '#ecc982', transform: `rotate(${i * 22.5})` });
  const L = layer(g);
  const prom = lt > c.word(0, 6) - 0.15;
  const b = bear(L, { beret: true }); bearPose(b, { x: 540, y: 1390, s: 1.15, armR: prom ? -150 : 0, armL: 0, bob: prom ? -Math.abs(Math.sin(q * 5)) * 20 : 0 });
  const ck = popIn(q, c.word(0, 6) - 0.15, 0.35);
  if (ck > 0) { const ch = el('g', {}, b.arms[0]); tf(ch, 0, 70, ck * 1.3); for (let i = 0; i < 2; i++) el('path', { d: `M-30 ${i * 26} L0 ${i * 26 + 22} L30 ${i * 26}`, fill: 'none', stroke: PP.mustard, 'stroke-width': 12, 'stroke-linecap': 'round' }, ch); }
  const tk = popIn(q, c.word(0, 6) - 0.1);
  if (tk > 0) { const t = tag(L, 'CORPORAL WOJTEK', 540, 330, 84, PP.navy, PP.white, -3); tf(t, 540, 330, tk, -3); }
  if (prom) for (let i = 0; i < 24; i++) { const r = rng(i + 7); const y = ((q - c.word(0, 6)) * (300 + r() * 300) + r() * 200) % 1900; pc(L, { x: r() * 1080, y: y - 100, width: 22, height: 12, fill: [PP.red, PP.mustard, PP.sage, PP.blue][i % 4], transform: `rotate(${q * 200 + i * 30} 0 0)` }); }
  grainOverlay(g);
};

SCENES.end = (g, lt, c, svg) => {
  const q = frame(svg, g, lt);
  const bg = el('g', {}, g); paperSky(bg, '#bde0ef', '#e8f4ea');
  const R = layer(bg, true); pc(R, { d: 'M-100 1100 Q540 1040 1180 1110 L1180 2100 L-100 2100 Z', fill: PP.sage });
  pc(R, { cx: 860, cy: 330, r: 110, fill: '#f6d36b' });
  const L = layer(g);
  const b = bear(L); bearPose(b, { x: 540, y: 1360, s: 1.0, armR: -150 + Math.sin(q * 6) * 20, tilt: Math.sin(q * 2) * 3 });
  const F = layer(g); for (let i = 0; i < 12; i++) pc(F, { x: -40 + i * 100, y: 1180, width: 24, height: 280, rx: 8, fill: '#6b4430' }); pc(F, { x: -100, y: 1200, width: 1280, height: 26, fill: '#6b4430' });
  const sk = popIn(q, c.word(0, 6) - 0.1);
  if (sk > 0) { const s = el('g', {}, L); tf(s, 540, 540, sk, -2); pc(s, { x: -290, y: -90, width: 580, height: 180, rx: 14, fill: '#2f6b46' }); const t = el('text', { x: 0, y: 28, 'font-family': 'Lucky', 'font-size': 84, fill: PP.white, 'text-anchor': 'middle' }, s); t.textContent = 'EDINBURGH ZOO'; }
  grainOverlay(g);
};
