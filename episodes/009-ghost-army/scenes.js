// Episode 009 — The Ghost Army (sticker style)
function tankI(g, x, y, s = 1, puff = 1, wob = 0) { // inflatable tank, origin ground centre
  const t = el('g', {}, g); tf(t, x, y, s * puff, wob, s * puff);
  blob(t, { d: 'M-190 -20 Q-210 -90 -150 -100 L150 -100 Q210 -90 190 -20 Q170 24 120 24 L-120 24 Q-170 24 -190 -20Z', fill: '#7c8a4a' });
  blob(t, { d: 'M-90 -100 Q-90 -190 -30 -192 L60 -192 Q110 -190 110 -100 Z', fill: '#8a9a56' });
  inkLine(t, 'M100 -150 L270 -166', '#6a7640', 26); blob(t, { cx: 276, cy: -166, rx: 14, ry: 20, fill: '#5a6636', 'stroke-width': 6 });
  for (let i = 0; i < 5; i++) blob(t, { cx: -140 + i * 70, cy: 4, r: 24, fill: '#5a6636', 'stroke-width': 6 });
  el('path', { d: 'M-130 -60 Q-100 -76 -70 -60', fill: 'none', stroke: 'rgba(255,255,255,.55)', 'stroke-width': 8, 'stroke-linecap': 'round' }, t); return t;
}
function speaker(g, x, y, s, t, on = 1) { const k = el('g', {}, g); tf(k, x, y, s); blob(k, { d: 'M-60 -50 L20 -50 L110 -120 L110 120 L20 50 L-60 50 Z', fill: '#4a4f58' }); blob(k, { cx: 120, cy: 0, rx: 18, ry: 130, fill: '#2f343c', 'stroke-width': 6 });
  for (let i = 0; i < 3; i++) { const ph = ((t * 1.4 + i / 3) % 1) * on; el('path', { d: `M${150 + ph * 220} ${-60 - ph * 80} Q${190 + ph * 240} 0 ${150 + ph * 220} ${60 + ph * 80}`, fill: 'none', stroke: PAL.sun, 'stroke-width': 12, 'stroke-linecap': 'round', opacity: (1 - ph) * on }, k); } return k; }
function radio(g, x, y, s, t, on = 1) { const k = el('g', {}, g); tf(k, x, y, s); inkLine(k, 'M40 -90 L100 -250', '#3a3f47', 10); blob(k, { cx: 100, cy: 255 * -1, r: 12, fill: PAL.red, 'stroke-width': 5 });
  blob(k, { d: 'M-90 -90 L90 -90 L90 60 L-90 60 Z', fill: '#6a7640', 'stroke-width': 9 }); blob(k, { cx: -40, cy: -20, r: 34, fill: '#3a3f47', 'stroke-width': 6 }); blob(k, { cx: 40, cy: -20, r: 20, fill: '#e8e0c8', 'stroke-width': 6 });
  for (let i = 0; i < 3; i++) { const ph = ((t * 1.2 + i / 3) % 1) * on; blob(k, { cx: 100, cy: -255, r: 20 + ph * 140, fill: 'none', stroke: '#fff', 'stroke-width': 8, opacity: (1 - ph) * on }); } return k; }
function medal(g, x, y, s, spin = 0) { const m = el('g', {}, g); tf(m, x, y, s); blob(m, { d: 'M-60 -200 L0 -60 L60 -200 L120 -200 L30 -30 L-30 -30 L-120 -200Z', fill: PAL.red, 'stroke-width': 7 }); const d = el('g', {}, m); tf(d, 0, 20, Math.cos(spin) * 0.15 + 0.85 > 0 ? 1 : 1);
  blob(d, { cx: 0, cy: 0, r: 100, fill: PAL.brass }); blob(d, { cx: 0, cy: 0, r: 72, fill: PAL.sun, 'stroke-width': 6 }); el('path', { d: 'M0 -46 L14 -14 L48 -12 L22 8 L30 42 L0 24 L-30 42 L-22 8 L-48 -12 L-14 -14 Z', fill: PAL.brass, stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, d); return m; }
function gi(g, col = '#6f7a3a', mouth = 'smile') { return makePerson(g, { hat: 'cap', color: col, pants: '#5a6636', armColor: col, mouth }); }
function field(g, svg, top = '#5bbcf5', bottom = '#cdeeff') { skyBg(g, svg, top, bottom); cloud(g, 220, 330, 1.2); cloud(g, 800, 500, 1.0); ground(g, 1250, '#9bd17c', PAL.grassDark); }

SCENES.hook = (g, lt, c, svg) => {
  field(g, svg); const puff = 0.6 + 0.4 * easeOut(lt / 2.2) + Math.sin(lt * 9) * 0.012;
  tankI(g, 560, 1400, 1.45, puff, Math.sin(lt * 3) * 1.2);
  const p = gi(g, '#6f7a3a', 'grin'); personPose(p, { x: 190, y: 1450, s: 1.0, bob: Math.abs(Math.sin(lt * 7)) * -24, armR: -30, look: [0.8, 0], brow: 0.3 });
  el('path', { d: 'M230 1380 Q300 1360 380 1400', fill: 'none', stroke: '#3a3f47', 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
  const k = popIn(lt, c.word(0, 10) - 0.1); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 640, k, -4); burst(b, 0, 0, 260, PAL.red, 16); txt(b, 'INFLATABLE!', 0, 34, 100, '#fff'); }
};

SCENES.team = (g, lt, c, svg) => {
  field(g, svg, '#8fb8e8', '#dcd0e8');
  [[160, 0.8], [350, 0.9], [540, 1.0], [730, 0.9], [920, 0.8]].forEach(([x, s], i) => { const gh = el('g', { opacity: 0.55 + 0.15 * Math.sin(lt * 2 + i) }, g); const p = gi(gh, '#e8eef8', 'smile'); personPose(p, { x, y: 1420 + (i % 2) * 40, s, bob: Math.sin(lt * 3 + i) * 10, look: [0, 0] }); });
  nameTag(g, 'GHOST ARMY', 540, 470, popIn(lt, c.word(0, 3)));
  const n = popIn(lt, c.word(0, 6)); if (n > 0) { const b = el('g', {}, g); tf(b, 540, 760, n, 4); txt(b, '1,100 MEN', 0, 0, 120, PAL.sun); }
  const a = popIn(lt, c.word(0, 14) - 0.1); if (a > 0) { const e = el('g', {}, g); tf(e, 830, 1160, a); inkLine(e, 'M-60 120 L-110 -60 M60 120 L110 -60', '#8a5a2b', 12); blob(e, { d: 'M-130 -70 L130 -70 L130 60 L-130 60Z', fill: '#fff' }); blob(e, { cx: 20, cy: -10, r: 26, fill: PAL.red, 'stroke-width': 6 }); blob(e, { cx: -40, cy: 10, r: 18, fill: PAL.sun, 'stroke-width': 6 }); }
};

SCENES.tricks = (g, lt, c, svg) => {
  field(g, svg, '#ffb347', '#ffe3a3');
  const a = popIn(lt, c.word(0, 2)); if (a > 0) tankI(g, 270, 1300, 0.85 * a, 1, 0);
  const b = popIn(lt, c.word(0, 6)); if (b > 0) speaker(g, 600, 1180, 0.9 * b, lt);
  const r = popIn(lt, c.word(0, 12)); if (r > 0) radio(g, 880, 1400, 0.9 * r, lt);
  const p = gi(g, '#6f7a3a', 'smug'); personPose(p, { x: 130, y: 1560, s: 0.75, look: [0.8, 0], brow: 0.4, armR: -60 });
  if (lt > c.word(0, 9)) { const t = el('g', {}, g); tf(t, 560, 760, popIn(lt, c.word(0, 9)), -4); txt(t, 'BOOM! BANG!', 0, 0, 110, '#fff'); }
};

SCENES.ops = (g, lt, c, svg) => {
  skyBg(g, svg, '#2a3a5a', '#4a5a7a'); const m = el('g', {}, g); tf(m, 540, 1000); blob(m, { d: 'M-440 -420 L440 -420 L440 420 L-440 420Z', fill: '#e8d9b0' });
  for (let i = 0; i < 4; i++) { const k = clamp((lt - 0.3 - i * 0.5) / 0.6); if (k > 0) el('path', { d: `M${-360 + i * 60} ${300 - i * 130} Q${-100 + i * 80} ${120 - i * 120} ${180 + i * 50} ${-20 - i * 80}`, fill: 'none', stroke: PAL.red, 'stroke-width': 18, 'stroke-linecap': 'round', 'stroke-dasharray': `${500 * k} 600`, transform: 'translate(0,0)' }, m); }
  const n = popIn(lt, c.word(0, 4)); if (n > 0) { const b = el('g', {}, g); tf(b, 540, 420, n, -4); txt(b, '20+ OPERATIONS', 0, 0, 100, PAL.sun); }
  const s = popIn(lt, c.word(0, 10)); if (s > 0) { const st = el('g', {}, g); tf(st, 540, 1500, s, -8); blob(st, { d: 'M-300 -70 L300 -70 L300 70 L-300 70Z', fill: 'none', stroke: PAL.red, 'stroke-width': 14 }); txt(st, 'TOP SECRET', 0, 36, 110, PAL.red, { stroke: '#fff', sw: 0 }); }
};

SCENES.end = (g, lt, c, svg) => {
  field(g, svg, '#8fd3ff', '#fff2cf'); const p = gi(g, '#6f7a3a', 'grin'); personPose(p, { x: 230, y: 1440, s: 0.95, armR: -150, armL: 150, bob: Math.abs(Math.sin(lt * 5)) * -20, look: [0.6, -0.3], brow: 0.5 });
  const k = popIn(lt, c.word(0, 7) - 0.1, 0.5); if (k > 0) { medal(g, 640, 880, 1.35 * k, lt * 2); confetti(g, lt, 3, 50); const t = el('g', {}, g); tf(t, 640, 1380, k, -3); txt(t, 'GOLD MEDAL', 0, 0, 100, PAL.sun); }
};
