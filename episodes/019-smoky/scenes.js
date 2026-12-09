// Episode 019 — Smoky, the Yorkshire Terrier of WWII (sticker style)
function jungle(g, svg, top = '#9fd8a8', bot = '#e6f6dc') { skyBg(g, svg, top, bot); ground(g, 1300, '#8aa860', '#6a8a48');
  for (const [x, s] of [[100, 1.1], [980, 1.3], [640, 0.8]]) { const t = el('g', {}, g); tf(t, x, 1300, s); blob(t, { d: 'M-18 0 L-12 -420 L12 -420 L18 0Z', fill: '#7a5a3a', 'stroke-width': 7 }); for (let i = 0; i < 5; i++) blob(t, { d: `M0 -420 Q${-160 + i * 80} ${-520 - (i % 2) * 40} ${-200 + i * 100} ${-380}`, fill: 'none', stroke: INK, 'stroke-width': 30, opacity: 0 }), blob(t, { d: `M0 -420 Q${-100 + i * 50} ${-540} ${-170 + i * 85} ${-400} Q${-60 + i * 40} ${-470} 0 -420Z`, fill: '#4a9a5a', 'stroke-width': 7 }); } }
function dog(g, x, y, s = 1, o = {}) { const d = el('g', {}, g); const t = o.t || 0; tf(d, x, y + (o.crawl ? 0 : Math.abs(Math.sin(t * 6)) * -6), o.flip ? -s : s, 0, s);
  blob(d, { rx: 120, ry: 70, cx: 0, cy: -80, fill: '#6f7f93' }); blob(d, { rx: 90, ry: 40, cx: -10, cy: -60, fill: '#5a6a7d' });
  const legs = [[-70, 0], [-30, 1], [40, 0], [80, 1]]; legs.forEach(([lx, k]) => blob(d, { d: `M${lx - 16} -40 L${lx + 16} -40 L${lx + 12 + (k ? 6 : -6) * Math.sin(t * 8)} 6 L${lx - 14} 6 Z`, fill: '#d9a45a', 'stroke-width': 7 }));
  blob(d, { d: 'M-110 -90 Q-170 -120 -150 -170 Q-120 -130 -100 -110Z', fill: '#5a6a7d', 'stroke-width': 7 });
  blob(d, { rx: 72, ry: 66, cx: 100, cy: -150, fill: '#e8b868' }); blob(d, { d: 'M50 -190 L30 -260 L84 -214Z', fill: '#d9a45a', 'stroke-width': 7 }); blob(d, { d: 'M130 -214 L170 -270 L176 -190Z', fill: '#d9a45a', 'stroke-width': 7 }); blob(d, { d: 'M84 -226 L104 -266 L124 -226Z', fill: PAL.red, 'stroke-width': 6 });
  el('circle', { cx: 120, cy: -156, r: 12, fill: INK }, d); el('circle', { cx: 80, cy: -156, r: 12, fill: INK }, d); blob(d, { cx: 150, cy: -134, r: 14, fill: INK, 'stroke-width': 4 });
  if (o.collar) { blob(d, { d: 'M62 -112 Q100 -92 140 -112 L140 -98 Q100 -78 62 -98Z', fill: PAL.red, 'stroke-width': 6 }); }
  return d; }
function pipe(g, x0, x1, y, r = 90) { blob(g, { d: `M${x0} ${y - r} L${x1} ${y - r} L${x1} ${y + r} L${x0} ${y + r} Z`, fill: '#8e98a4' }); blob(g, { rx: 40, ry: r, cx: x1, cy: y, fill: '#2a323c' }); blob(g, { rx: 40, ry: r, cx: x0, cy: y, fill: '#5a6470', 'stroke-width': 7 }); }
function soldier(g, hat = 'cap') { return makePerson(g, { hat, color: '#7a8a50', pants: '#5a6a3a', belt: true, armColor: '#7a8a50', mouth: 'smile' }); }

SCENES.hook = (g, lt, c, svg) => { jungle(g, svg); const sd = soldier(g); personPose(sd, { x: 830, y: 1560, s: 1.6, flip: true, t: lt, look: [-0.8, 0.3], armL: 70 }); const d = dog(g, 330, 1500, 1.5, { t: lt });
  const k = popIn(lt, c.word(0, 5) - 0.1); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 560, k, -4); burst(b, 0, 0, 260, PAL.red, 16); txt(b, 'TINY HERO', 0, 34, 110, '#fff'); } };
SCENES.pipe = (g, lt, c, svg) => { jungle(g, svg, '#cfe3c0', '#f0f8e4'); pipe(g, 80, 1000, 1210, 100);
  const s1 = soldier(g); personPose(s1, { x: 190, y: 1560, s: 1.0, t: lt, look: [0.8, 0], armR: -90 }); const s2 = soldier(g); personPose(s2, { x: 870, y: 1560, s: 1.0, flip: true, t: lt, look: [-0.8, 0], armL: 90 });
  const k = popIn(lt, c.word(0, 8)); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 560, k, -4); burst(b, 0, 0, 250, PAL.teal, 14); txt(b, '70 FEET', 0, 34, 120, '#fff'); } };
SCENES.collar = (g, lt, c, svg) => { jungle(g, svg, '#cfe3c0', '#f0f8e4'); pipe(g, 520, 1100, 1120, 90);
  dog(g, 330, 1500, 1.5, { t: lt, collar: true }); const w = el('path', { d: `M380 1370 Q500 ${1380 + Math.sin(lt * 4) * 12} 660 1130`, stroke: '#e4b43a', 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round' }, g);
  const s = soldier(g); personPose(s, { x: 820, y: 1560, s: 1.0, flip: true, t: lt, look: [-0.8, 0], armL: 60 });
  const k = popIn(lt, c.word(0, 6)); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 560, k, -4); burst(b, 0, 0, 250, PAL.red, 14); txt(b, 'WIRE + COLLAR', 0, 30, 84, '#fff'); } };
SCENES.fast = (g, lt, c, svg) => { jungle(g, svg, '#cfe3c0', '#f0f8e4'); pipe(g, 80, 1000, 1170, 110);
  const sx = clamp(lt / 2.0); dog(g, lerp(960, 160, easeInOut(sx)), 1230, 0.55, { t: lt, flip: true, crawl: true, collar: true });
  el('rect', { x: 80, y: 1070, width: 920, height: 200, rx: 20, fill: '#8e98a4', opacity: 0.45 }, g);
  const a = popIn(lt, c.word(0, 3)); if (a > 0) { const b = el('g', {}, g); tf(b, 300, 520, a, -4); burst(b, 0, 0, 220, PAL.teal, 14); txt(b, 'MINUTES', 0, 30, 76, '#fff'); }
  const d2 = popIn(lt, c.word(0, 8)); if (d2 > 0) { const b = el('g', {}, g); tf(b, 780, 760, d2, 3); burst(b, 0, 0, 210, PAL.red, 14); txt(b, 'NOT DAYS', 0, 30, 76, '#fff'); } };
SCENES.end = (g, lt, c, svg) => { skyBg(g, svg, '#c0d8f0', '#f0f6ff'); ground(g, 1320, '#8ac06a', '#6aa04c');
  const st = el('g', {}, g); tf(st, 540, 1330, 1.35); blob(st, { d: 'M-200 0 L-200 -90 L200 -90 L200 0Z', fill: '#9a9aa4' }); txt(st, 'SMOKY', 0, -30, 60, '#fff', { sw: 0 });
  const dg = dog(st, 0, -90, 1.2, { t: 0 }); dg.querySelectorAll('path,ellipse,circle').forEach(n => { if (n.getAttribute('fill') !== INK) n.setAttribute('fill', '#a56a2e'); });
  const k = popIn(lt, c.word(0, 6)); if (k > 0) { const b = el('g', {}, g); tf(b, 540, 560, k, -4); burst(b, 0, 0, 250, PAL.teal, 16); txt(b, 'BRONZE STATUE', 0, 30, 84, '#fff'); } };
