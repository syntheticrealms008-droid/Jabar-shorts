// Episode 013 — The War of the Bucket (sticker style)
function bucket(g, x, y, s = 1, r = 0) { const b = el('g', {}, g); tf(b, x, y, s, r); inkLine(b, 'M-60 -150 Q0 -230 60 -150', '#6a4a2a', 10);
  blob(b, { d: 'M-70 -140 L70 -140 L56 0 L-56 0 Z', fill: '#b98650' }); for (const x0 of [-30, 0, 30]) el('path', { d: `M${x0} -140 L${x0 * 0.8} 0`, stroke: '#8a5a2a', 'stroke-width': 6 }, b);
  blob(b, { rx: 70, ry: 14, cx: 0, cy: -140, fill: '#6a4a2a' }); el('path', { d: 'M-66 -100 L66 -100 M-60 -40 L60 -40', stroke: '#4a4f58', 'stroke-width': 10 }, b); return b; }
function citySide(g, x, y, s, col, flag, flip = false) { const c = el('g', {}, g); tf(c, x, y, flip ? -s : s, 0, s);
  blob(c, { d: 'M-160 0 L-160 -180 L-120 -180 L-120 -210 L-80 -210 L-80 -180 L-40 -180 L-40 -210 L0 -210 L0 -180 L40 -180 L40 0 Z', fill: col }); blob(c, { d: 'M60 0 L60 -330 L120 -330 L120 0 Z', fill: col });
  blob(c, { d: 'M50 -330 L90 -410 L130 -330 Z', fill: PAL.red }); inkLine(c, 'M90 -410 L90 -480', '#3a3f47', 8); blob(c, { d: `M90 -480 L170 -460 L90 -430 Z`, fill: flag, 'stroke-width': 6 }); return c; }
function soldier(g, col, hat = 'cap') { return makePerson(g, { hat, color: col, pants: '#4a4f58', belt: false, armColor: col, mouth: 'grin' }); }
function plain(g, svg, top = '#7fc8f0', bot = '#d8f0ff') { skyBg(g, svg, top, bot); cloud(g, 200, 330, 1.1); cloud(g, 820, 520, 0.9); ground(g, 1280, '#9bd17c', PAL.grassDark); }

SCENES.hook = (g, lt, c, svg) => {
  plain(g, svg); citySide(g, 260, 1280, 1.0, '#c9744a', '#d8574a'); citySide(g, 820, 1280, 1.0, '#6a8ac9', '#4a8fd8', true);
  const k = popIn(lt, c.word(0, 14) - 0.1); bucket(g, 540, 1500, 1.3 * (0.6 + 0.4 * Math.min(1, lt)), Math.sin(lt * 3) * 6);
  if (k > 0) { const b = el('g', {}, g); tf(b, 540, 640, k, -4); burst(b, 0, 0, 250, PAL.red, 16); txt(b, 'A BUCKET?!', 0, 34, 110, '#fff'); }
};
SCENES.rivals = (g, lt, c, svg) => {
  plain(g, svg, '#8fb8e8', '#e8ddf0'); citySide(g, 200, 1260, 0.8, '#c9744a', '#d8574a'); citySide(g, 880, 1260, 0.8, '#6a8ac9', '#4a8fd8', true);
  nameTag(g, 'BOLOGNA', 220, 470, popIn(lt, c.word(0, 0))); nameTag(g, 'MODENA', 850, 470, popIn(lt, c.word(0, 2)));
  const well = el('g', {}, g); blob(well, { d: 'M150 1420 L150 1330 Q540 1300 930 1330 L930 1420 Z', fill: '#9a8f78' }); well.setAttribute('opacity', 0);
  const sx = clamp((lt - c.word(0, 12)) / 1.6); const s = soldier(g, '#4a8fd8'); personPose(s, { x: lerp(900, 330, easeInOut(sx)), y: 1500, s: 0.95, flip: true, walk: sx > 0 && sx < 1 ? 2.4 : 0, t: lt, armR: -40, look: [-0.8, 0], brow: 0.6 }); s.mouth.set('grin');
  const bk = popIn(lt, c.word(0, 13) - 0.2); if (bk > 0) bucket(g, lerp(210, 620, easeInOut(sx)), lerp(1440, 1380, sx), 0.9 * bk, sx * 20);
};
SCENES.battle = (g, lt, c, svg) => {
  plain(g, svg, '#c9a070', '#f0dcc0'); const t0 = c.word(0, 3);
  for (let i = 0; i < 5; i++) { const a = soldier(g, '#d8574a'), b = soldier(g, '#4a8fd8'); const adv = easeInOut(clamp(lt / 2.6));
    personPose(a, { x: lerp(60, 420, adv) + i * 20, y: 1380 + i * 55, s: 0.55, walk: 3, t: lt + i * 0.3, armR: -140, look: [0.8, 0] }); personPose(b, { x: lerp(1020, 660, adv) - i * 20, y: 1380 + i * 55, s: 0.55, flip: true, walk: 3, t: lt + i * 0.2, armR: -140, look: [-0.8, 0] }); }
  for (let i = 0; i < 4; i++) dust(g, 540 + (i - 1.5) * 90, 1500 + (i % 2) * 20, 1.6 + Math.sin(lt * 5 + i) * 0.2, clamp(lt / 1.5));
  nameTag(g, 'ZAPPOLINO 1325', 540, 430, popIn(lt, c.word(0, 6)));
  const w = popIn(lt, c.word(0, 4) - 0.05); if (w > 0) { const b = el('g', {}, g); tf(b, 540, 760, w, 4); txt(b, 'MODENA WINS!', 0, 0, 110, PAL.sun); }
};
SCENES.prize = (g, lt, c, svg) => {
  plain(g, svg, '#ffd9a8', '#fff2d6'); citySide(g, 540, 1260, 1.3, '#6a8ac9', '#4a8fd8'); const k = popIn(lt, c.word(0, 3)); bucket(g, 540, 1500, 1.6 * Math.max(0.3, k), Math.sin(lt * 2) * 4);
  for (let i = 0; i < 6; i++) { const a = (lt * 0.8 + i / 6) * Math.PI * 2; el('path', { d: 'M0 -26 L8 -8 L26 -6 L12 6 L16 24 L0 14 L-16 24 L-12 6 L-26 -6 L-8 -8 Z', fill: PAL.sun, stroke: INK, 'stroke-width': 5, transform: `translate(${540 + Math.cos(a) * 230} ${1330 + Math.sin(a) * 90}) scale(0.7)` }, g); }
  const t = popIn(lt, c.word(0, 5)); if (t > 0) { const b = el('g', {}, g); tf(b, 540, 560, t, -3); txt(b, 'KEPT FOR CENTURIES', 0, 0, 84, PAL.sun); }
};
SCENES.end = (g, lt, c, svg) => {
  plain(g, svg, '#cfe0f0', '#f4f8ff'); bucket(g, 540, 1500, 1.4, 0); const p = makePerson(g, { hat: 'flat', color: '#6a5a8a', pants: '#3a3f58', belt: false, armColor: '#6a5a8a', mouth: 'smug', hatColor: '#3a3f58' });
  personPose(p, { x: 220, y: 1500, s: 0.9, look: [0.8, 0], armR: -100, brow: 0.5 });
  const a = popIn(lt, c.word(0, 6)); if (a > 0) { const b = el('g', {}, g); tf(b, 640, 640, a, -4); txt(b, 'BIGGER THAN A BUCKET', 0, 0, 78, '#fff'); }
  const k = popIn(lt, c.word(0, 12)); if (k > 0) { const b = el('g', {}, g); tf(b, 640, 820, k, 4); txt(b, 'THE STORY STUCK', 0, 0, 86, PAL.sun); }
};
