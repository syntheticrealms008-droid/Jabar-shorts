// Part 2 — Chapter Two: The Weight of Watching. Scenes: kitchen, family, ache, father.
(function () {
  const K = window.KIT, C = K.chars, E0 = window.CINE, { clamp, lerp, easeOut, easeInOut, rng } = E0, TAU = Math.PI * 2;
  window.SCENES = {}; const S = window.SCENES;
  const sh2 = (c, o, pts) => { c.fillStyle = o; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
  const hand = (o, near = true) => { const T = o.torso || 108, hipY = (o.hipY != null ? o.hipY : -150) + (o.bob || 0), l = o.lean == null ? 0.18 : o.lean, ar = o.arms, a = near ? ar[2] : ar[0], b = near ? ar[3] : ar[1];
    const sx = Math.sin(l) * T, sy = hipY - Math.cos(l) * T; return [o.x + (sx + Math.sin(a) * 62 + Math.sin(b) * 58) * o.s * (o.flip ? -1 : 1), o.y + (sy + Math.cos(a) * 62 + Math.cos(b) * 58) * o.s]; };

  // the morning view through the kitchen window (blurred)
  function view(E) { return E.layer({ z: -1500, w: 1500, h: 1500, y: -300, draw: (c, w, h) => K.blurred(c, w, h, 8, x => {
    x.fillStyle = K.vgrad(x, -750, 330, [[0, '#6b94dc'], [0.5, '#f6c690'], [1, '#ffeec4']]); x.fillRect(-w / 2, -h / 2, w, h); K.glow(x, 180, -170, 520, 'rgba(255,236,180,.95)');
    K.ridge(x, w, h, { base: 70, amp: 36, seed: 2, top: '#a8ab84', bot: '#6f8c5c', rim: 'rgba(255,235,180,.85)', depth: 300 });
    K.houses(x, { x0: -720, x1: 720, base: 280, sc: 0.55, body: ['#d3ae94', '#b08f7a'], roof: '#85504f', rim: 'rgba(255,240,190,.9)', lit: 0.1, jit: 24, seed: 4 });
    x.fillStyle = K.vgrad(x, 280, 480, [[0, '#86ad5f'], [1, '#52804c']]); x.fillRect(-w / 2, 280, w, 300); }) }); }

  // the kitchen wall: window, shelves with jars, hanging copper pots, wainscot and floor
  function wall(E, o = {}) {
    const wx = 300, wy = -330, ww = 560, wh = 680;
    const L = E.layer({ z: -900, w: 1500, h: 2400, draw: (c, w, h) => {
      c.fillStyle = K.vgrad(c, -h / 2, h / 2, [[0, '#e9c79e'], [0.5, '#d9a877'], [1, '#c58f62']]); c.fillRect(-w / 2, -h / 2, w, h);
      c.fillStyle = 'rgba(120,60,30,.05)'; for (let x = -w / 2; x < w / 2; x += 80) c.fillRect(x, -h / 2, 36, h);
      c.fillStyle = '#8c5b3b'; c.fillRect(-w / 2, 130, w, 360); c.fillStyle = '#a56f48'; c.fillRect(-w / 2, 124, w, 12); c.strokeStyle = 'rgba(40,20,10,.25)'; c.lineWidth = 3; for (let x = -w / 2; x < w / 2; x += 90) { c.beginPath(); c.moveTo(x, 136); c.lineTo(x, 490); c.stroke(); }
      c.fillStyle = K.vgrad(c, 490, 1200, [[0, '#6e482f'], [1, '#2e1c14']]); c.fillRect(-w / 2, 490, w, 800); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let y = 520; y < 1200; y += 50) { c.beginPath(); c.moveTo(-w / 2, y); c.lineTo(w / 2, y); c.stroke(); }
      for (const sy of [-450, -220]) { c.fillStyle = '#7a5036'; c.fillRect(-560, sy, 400, 18); c.fillStyle = 'rgba(255,214,150,.4)'; c.fillRect(-560, sy, 400, 3);
        const r = rng(sy + 9); let x = -540; while (x < -200) { const jw = 34 + r() * 26, jh = 50 + r() * 44, col = ['#b94a3a', '#d9a23a', '#6a8f4a', '#7a5a9a', '#cf7a3a'][Math.floor(r() * 5)]; c.fillStyle = col; c.beginPath(); c.roundRect(x, sy - jh, jw, jh, 8); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x + 6, sy - jh + 8, 5, jh - 16); c.fillStyle = '#5a3a28'; c.fillRect(x + 3, sy - jh - 8, jw - 6, 10); x += jw + 12 + r() * 14; } }
      c.strokeStyle = '#4a3020'; c.lineWidth = 8; c.beginPath(); c.moveTo(-600, -700); c.lineTo(-100, -700); c.stroke();
      [[-540, 70], [-440, 52], [-340, 62], [-230, 46]].forEach(([px, r], i) => { c.strokeStyle = '#3a2a1c'; c.lineWidth = 3; c.beginPath(); c.moveTo(px, -700); c.lineTo(px, -700 + 40 + (i % 2) * 24); c.stroke(); const cy = -700 + 40 + (i % 2) * 24 + r * 0.8; const g = c.createRadialGradient(px - r * 0.3, cy - r * 0.3, 4, px, cy, r); g.addColorStop(0, '#f2b27a'); g.addColorStop(1, '#8a4a2a'); c.fillStyle = g; c.beginPath(); c.arc(px, cy, r * 0.8, 0, TAU); c.fill(); });
      c.globalCompositeOperation = 'destination-out'; c.fillRect(wx - ww / 2, wy - wh / 2, ww, wh); c.globalCompositeOperation = 'source-over';
      c.strokeStyle = '#5b3a28'; c.lineWidth = 30; c.strokeRect(wx - ww / 2, wy - wh / 2, ww, wh); c.lineWidth = 14; c.beginPath(); c.moveTo(wx, wy - wh / 2); c.lineTo(wx, wy + wh / 2); c.moveTo(wx - ww / 2, wy - 40); c.lineTo(wx + ww / 2, wy - 40); c.stroke();
      c.fillStyle = '#6e4a34'; c.fillRect(wx - ww / 2 - 40, wy + wh / 2 - 6, ww + 80, 36);
      c.fillStyle = '#e6cba4'; [[-1, wx - ww / 2 - 40], [1, wx + ww / 2 + 40]].forEach(([sd, x0]) => { c.beginPath(); c.moveTo(x0, wy - wh / 2 - 20); c.bezierCurveTo(x0 + sd * 70, -300, x0 - sd * 10, 0, x0 + sd * 60, 140); c.lineTo(x0 + sd * 150, 140); c.bezierCurveTo(x0 + sd * 110, 0, x0 + sd * 190, -300, x0 + sd * 130, wy - wh / 2 - 20); c.closePath(); c.fill(); });
    } });
    E.layer({ z: -890, w: 1500, h: 2400, add: true, opacity: 0.55, draw: (c) => K.glow(c, wx, wy + 60, 820, 'rgba(255,200,130,.6)') });
    E.layer({ z: -500, w: 1600, h: 2400, add: true, opacity: 0.26, draw: (c) => { c.fillStyle = K.vgrad(c, -700, 900, [[0, 'rgba(255,214,150,0)'], [0.3, 'rgba(255,214,150,.5)'], [1, 'rgba(255,214,150,0)']]); c.beginPath(); c.moveTo(0, -600); c.lineTo(600, -600); c.lineTo(900, 900); c.lineTo(-300, 900); c.closePath(); c.fill(); } });
    E.motes({ z: [-600, 300], x: [-500, 500], y: [-600, 500], n: 70, size: 9, vy: 6, alpha: 0.8, color: '#ffe6b8', sway: 18, seed: o.seed || 3 });
    return L;
  }
  const table = (E, z, ty = 520) => E.layer({ z, w: 1500, h: 1100, y: ty, draw: (c, w, h) => {
    const g = K.vgrad(c, -330, -250, [[0, '#c48a56'], [1, '#a8703f']]); c.fillStyle = g; c.fillRect(-w / 2, -330, w, 90);
    c.fillStyle = 'rgba(255,230,180,.5)'; c.fillRect(-w / 2, -332, w, 4); c.fillStyle = K.vgrad(c, -240, 500, [[0, '#6a4228'], [1, '#2c1a10']]); c.fillRect(-w / 2, -240, w, 800);
    c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 2; const r = rng(4); for (let i = 0; i < 40; i++) { const y = -320 + r() * 70; c.beginPath(); c.moveTo(-w / 2 + r() * 300, y); c.lineTo(w / 2 - r() * 300, y + (r() - 0.5) * 6); c.stroke(); }
    const plate = (x, y) => { c.fillStyle = '#f4ead8'; c.beginPath(); c.ellipse(x, y, 74, 17, 0, 0, TAU); c.fill(); c.fillStyle = '#e8d8bc'; c.beginPath(); c.ellipse(x, y, 48, 10, 0, 0, TAU); c.fill(); c.fillStyle = '#ffd23a'; c.beginPath(); c.ellipse(x - 8, y - 4, 22, 7, 0, 0, TAU); c.fill(); c.fillStyle = '#fff6dc'; c.beginPath(); c.ellipse(x + 20, y - 2, 18, 6, 0, 0, TAU); c.fill(); };
    plate(-300, -292); plate(40, -288); plate(330, -292);
  } });

  // ---------- 1. the kitchen ----------
  S.kitchen = E => {
    view(E); wall(E, { seed: 3 });
    E.layer({ z: -850, w: 1000, h: 1000, x: -230, y: 250, draw: (c) => { c.fillStyle = '#272020'; c.beginPath(); c.roundRect(-250, -80, 440, 440, 18); c.fill(); c.fillStyle = '#3a3030'; c.fillRect(-264, -92, 468, 26);
      c.fillStyle = '#1b1616'; c.fillRect(-60, -520, 60, 440); c.fillStyle = '#12100e'; c.beginPath(); c.roundRect(-190, 120, 260, 190, 14); c.fill(); c.strokeStyle = 'rgba(255,200,120,.35)'; c.lineWidth = 3; c.strokeRect(-250, -80, 440, 440); } });
    E.layer({ z: -840, w: 700, h: 700, x: -230, y: 370, add: true, opacity: 0.8, draw: (c) => { K.glow(c, -60, 0, 260, 'rgba(255,150,60,.85)'); } });
    const g = { x: -300, y: 470, s: 1.55, skin: 'robbie', dress: true, shirt: '#b95a3c', hair: 'scarf', hairCol: '#2a1810', scarfCol: '#f1c232', flour: true, torso: 130, hr: 42, legL: 82, torsoW: 98, lean: 0.14, expr: 'grin', arms: [0.7, 1.2, 1.0, 1.35], legs: [0.05, 0.05, -0.05, -0.05] };
    const grace = E.layer({ z: -640, w: 700, h: 760, draw: (c, w, h, t) => { const sw = Math.sin(t * 1.6) * 0.14, o = Object.assign({}, g, { x: 0, y: 330, arms: [0.7, 1.2, 1.0 + sw, 1.35 - sw], t });
      C.lit(c, { cx: 20, cy: 40, w: 640, h: 760 }, x => { C.person(x, o); const hp = hand(o, true); x.save(); x.translate(hp[0] + 56, hp[1] + 10); x.fillStyle = '#2a2220'; x.beginPath(); x.ellipse(0, 0, 92, 18, 0, 0, TAU); x.fill(); x.fillRect(-170, -7, 80, 12); x.restore(); }, { dir: 1 }); } });
    E.motes({ z: [-640, -600], x: [-430, -250], y: [-40, 160], n: 22, size: 46, grow: 1.8, vy: 55, alpha: 0.28, color: '#fff4ea', add: false, sway: 14, seed: 11 });
    E.layer({ z: 300, w: 1400, h: 600, y: 760, opacity: 0.9, draw: (c, w, h) => K.blurred(c, w, h, 12, x => { x.fillStyle = '#2a1a12'; x.fillRect(-w / 2, 120, w, 300); [[-300, 96, 70], [180, 80, 56], [420, 100, 64]].forEach(([bx, by, r]) => { x.fillStyle = '#e9d3b0'; x.beginPath(); x.ellipse(bx, by + 40, r, r * 0.3, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(bx, by + 28, r * 0.7, Math.PI, TAU); x.fill(); }); }) });
    return { update(t) { grace.redraw(t); grace.at(-110, 140); },
      cam(t, d) { const u = easeInOut(t / d); return { x: lerp(70, -60, u), y: lerp(30, -10, u), z: E0.D + 120 - 380 * u, lx: lerp(40, -40, u), ly: 20, lz: -900, roll: lerp(-0.008, 0.006, u) }; }, bloom() { return 0.9; } };
  };

  // ---------- 2. the family at the table ----------
  S.family = E => {
    view(E); wall(E, { seed: 5 });
    const edm = { x: -300, y: 430, s: 1.55, skin: 'kid2', hair: 'short', hairCol: '#4a4540', beard: '#6a625a', shirt: '#3d5b7a', pants: '#3a3a40', torso: 130, hr: 42, legL: 82, torsoW: 108, lean: 0.06, expr: 'calm', arms: [0.3, 1.2, 0.5, 1.3] };
    const edE = E.layer({ z: -520, w: 800, h: 900, draw: (c, w, h, t) => { const o = Object.assign({}, edm, { x: 0, y: 330, t, look: t > 6.2 ? [1, 0.2] : [0.4, 0.5] }); C.lit(c, { cx: 20, cy: 0, w: 640, h: 800 }, x => C.person(x, o), { dir: 1 }); } });
    const paper = E.layer({ z: -500, w: 500, h: 600, draw: (c, w, h, t) => { const lo = easeInOut(clamp((t - 5.6) / 1.0)), top = lerp(-200, -60, lo); c.save(); c.rotate(-0.03); c.fillStyle = '#e4d6b4'; c.fillRect(-120, top, 240, 330); c.fillStyle = 'rgba(40,30,20,.5)'; for (let i = 0; i < 12; i++) c.fillRect(-100, top + 24 + i * 22, i % 4 === 0 ? 200 : 170, 6); c.fillStyle = 'rgba(40,30,20,.85)'; c.fillRect(-100, top + 12, 200, 10); c.restore(); } });
    const anna = { x: 70, y: 430, s: 1.25, skin: 'robbie', hair: 'pigtails', hairCol: '#2a1810', dress: false, shirt: '#d8647a', pants: '#4a5a8a', torso: 108, lean: 0.04, expr: 'grin', arms: [0.4, 1.1, 0.5, 1.2] };
    const annaE = E.layer({ z: -510, w: 700, h: 800, draw: (c, w, h, t) => { const o = Object.assign({}, anna, { x: 0, y: 330, t, expr: (t > 0.5 && t < 3.6) ? 'grin' : 'smile', look: [0.7, 0.1] }); C.lit(c, { cx: 20, cy: 20, w: 560, h: 700 }, x => C.person(x, o), { dir: 1 }); } });
    const rob = E.layer({ z: -500, w: 1000, h: 1000, draw: (c, w, h, t) => { const blink = (t % 4.3) > 4.15; C.lit(c, { cx: 80, cy: 60, w: 640, h: 700 }, x => C.robbieChair(x, { x: 0, y: 340, s: 1.15, flip: true, table: true, blink, breath: Math.sin(t * 1.3), expr: t > 7 ? 'calm' : 'smile', look: [0.9, 0.1] }), { dir: -1, light: 'rgba(255,196,120,.12)' }); } });
    table(E, -300, 660);
    E.layer({ z: -290, w: 300, h: 300, draw: (c) => C.doll(c, { x: 0, y: 70, s: 1.25 }) }).at(-120, 340);
    E.motes({ z: [-300, 250], x: [-500, 500], y: [-300, 300], n: 40, size: 9, vy: 5, alpha: 0.7, color: '#ffe6b8', sway: 20, seed: 21 });
    return { update(t) { edE.redraw(t); annaE.redraw(t); rob.redraw(t); paper.redraw(t); edE.at(-330, 247); annaE.at(10, 202); paper.at(-330, 110); rob.at(400, 72); },
      cam(t, d) { const u = easeInOut(t / d); return { x: lerp(40, -50, u), y: lerp(-40, -60, u), z: E0.D + 200 - 360 * u, lx: lerp(20, -30, u), ly: -20, lz: -900, roll: lerp(0.008, -0.006, u) }; }, bloom() { return 0.95; } };
  };

  // ---------- 3. the ache ----------
  S.ache = E => {
    view(E); wall(E, { seed: 7 });
    const rob = E.layer({ z: -500, w: 1000, h: 1000, draw: (c, w, h, t) => { const blink = (t % 4.3) > 4.15; C.lit(c, { cx: 80, cy: 60, w: 700, h: 720 }, x => C.robbieChair(x, { x: 0, y: 340, s: 1.35, table: true, blink, breath: Math.sin(t * 1.0), expr: 'calm', look: [1, -0.2] }), { dir: 1, light: 'rgba(255,200,140,.18)' }); } });
    table(E, -300);
    const salt = E.layer({ z: -290, w: 200, h: 260, draw: (c) => { c.fillStyle = '#e8e4da'; c.beginPath(); c.roundRect(-26, -96, 52, 100, 10); c.fill(); c.fillStyle = '#9a9a9a'; c.beginPath(); c.roundRect(-30, -112, 60, 22, 8); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-16, -86, 7, 76); } });
    const orb = E.layer({ z: -285, w: 400, h: 400, draw: (c, w, h, t) => { const p = 1 + 0.06 * Math.sin(t * 1.7); c.save(); c.scale(p, p); const g = c.createRadialGradient(-10, -12, 6, 0, 0, 64); g.addColorStop(0, 'rgba(60,70,130,.6)'); g.addColorStop(0.65, 'rgba(34,38,86,.55)'); g.addColorStop(1, 'rgba(24,26,70,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 64, 0, TAU); c.fill(); c.strokeStyle = 'rgba(150,170,255,.35)'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 50, 3.6, 5.4); c.stroke(); c.restore(); } });
    E.motes({ z: [-300, -200], x: [-120, 60], y: [100, 260], n: 14, size: 26, vy: 20, alpha: 0.35, color: '#7f8fe8', sway: 18, seed: 5 });
    return { update(t, d) { rob.redraw(t); orb.redraw(t); rob.at(-40, 20); salt.at(250, 214); orb.at(150, 190 + Math.sin(t * 1.2) * 4); },
      cam(t, d) { const u = easeInOut(t / d); return { x: lerp(40, -20, u), y: lerp(10, -20, u), z: E0.D - 100 - 520 * u, lx: lerp(0, -20, u), ly: 30, lz: -900, roll: lerp(0.01, -0.004, u) }; },
      tint(t, d) { const k = easeInOut(clamp(t / 1.6)); return [lerp(1, 0.7, k), lerp(1, 0.8, k), lerp(1, 1.1, k)]; }, bloom() { return 0.8; } };
  };

  // ---------- 4. father and son in the hall ----------
  S.father = E => {
    E.layer({ z: -900, w: 1500, h: 2400, draw: (c, w, h) => {
      c.fillStyle = K.vgrad(c, -h / 2, h / 2, [[0, '#4a2f3c'], [0.5, '#6a4440'], [1, '#3a2428']]); c.fillRect(-w / 2, -h / 2, w, h);
      c.fillStyle = 'rgba(255,214,170,.05)'; for (let x = -w / 2; x < w / 2; x += 70) c.fillRect(x, -h / 2, 28, h);
      c.fillStyle = '#7a4f38'; c.fillRect(-w / 2, 160, w, 330); c.fillStyle = '#9a6a48'; c.fillRect(-w / 2, 154, w, 12);
      c.fillStyle = K.vgrad(c, 490, 1200, [[0, '#5a3a28'], [1, '#26160f']]); c.fillRect(-w / 2, 490, w, 800); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let y = 520; y < 1200; y += 50) { c.beginPath(); c.moveTo(-w / 2, y); c.lineTo(w / 2, y); c.stroke(); }
      c.fillStyle = '#3a2418'; c.fillRect(-470, -120, 210, 610);                                              // door
      c.fillStyle = 'rgba(255,200,130,.5)'; c.fillRect(-300, -100, 14, 590); c.fillStyle = '#d9a23a'; c.beginPath(); c.arc(-290, 190, 9, 0, TAU); c.fill();
      sh2(c, '#2c1a14', [[260, 490], [760, 490], [760, -80], [260, 140]]);                                      // staircase
      for (let i = 0; i < 6; i++) { const x0 = 260 + i * 84, y0 = 490 - i * 64; c.fillStyle = i % 2 ? '#6e4a34' : '#7e5640'; c.fillRect(x0, y0 - 14, 84, 14); c.fillStyle = 'rgba(255,220,170,.35)'; c.fillRect(x0, y0 - 14, 84, 3); }
      c.strokeStyle = '#2c1a14'; c.lineWidth = 12; c.beginPath(); c.moveTo(240, 330); c.lineTo(740, -30); c.stroke(); for (let i = 0; i < 6; i++) { const x0 = 280 + i * 84; c.lineWidth = 8; c.beginPath(); c.moveTo(x0, 490 - i * 64 - 14); c.lineTo(x0, 335 - i * 60 - 20); c.stroke(); }
      [[0, -420, 150, 190], [-150, -300, 100, 130]].forEach(([fx, fy, fw, fh]) => { c.fillStyle = '#2a1a16'; c.fillRect(fx, fy, fw, fh); c.fillStyle = '#d8b88a'; c.fillRect(fx + 10, fy + 10, fw - 20, fh - 20); c.fillStyle = '#8aa0b8'; c.fillRect(fx + 10, fy + 10, fw - 20, (fh - 20) * 0.55); });
    } });
    E.layer({ z: -880, w: 1400, h: 1400, add: true, opacity: 0.7, draw: (c) => K.glow(c, -120, -50, 650, 'rgba(255,190,110,.7)') });
    E.layer({ z: -870, w: 600, h: 600, add: true, opacity: 0.9, draw: (c) => K.glow(c, 0, 0, 240, 'rgba(255,214,150,.9)') }).at(-330, -520);
    const ed = { x: -140, y: 430, s: 1.3, skin: 'kid2', hair: 'short', hairCol: '#4a4540', beard: '#6a625a', shirt: '#3d5b7a', pants: '#3a3a40', torso: 130, hr: 42, legL: 82, torsoW: 108, hipY: -78, expr: 'calm' };
    const edE = E.layer({ z: -520, w: 900, h: 900, draw: (c, w, h, t) => { const sq = easeInOut(clamp((t - 21.0) / 1.0)), lean = lerp(0.1, 0.24, sq);
      const o = Object.assign({}, ed, { x: 0, y: 330, t, lean, look: [1, 0], expr: t > 20.5 ? 'smile' : 'calm', legs: [1.5, 0.1, 1.35, 0.0], arms: [0.5, 0.9, lerp(0.7, 1.6, sq), lerp(0.9, 1.2, sq)] });
      C.lit(c, { cx: 60, cy: 90, w: 620, h: 660 }, x => C.person(x, o), { dir: 1 }); } });
    const rob = E.layer({ z: -510, w: 1000, h: 1000, draw: (c, w, h, t) => { const blink = (t % 4.3) > 4.15;
      C.lit(c, { cx: 80, cy: 60, w: 640, h: 700 }, x => C.robbieChair(x, { x: 0, y: 340, s: 1.0, flip: true, blink, breath: Math.sin(t * 1.3), expr: t > 9 ? 'calm' : 'wonder', look: [1, 0.2], table: false }), { dir: 1, light: 'rgba(255,196,120,.22)', shade: 'rgba(40,24,80,.2)' }); } });
    E.motes({ z: [-500, 250], x: [-500, 500], y: [-600, 500], n: 60, size: 9, vy: 5, alpha: 0.8, color: '#ffd9a0', sway: 20, seed: 31 });
    return { update(t, d) { edE.redraw(t); rob.redraw(t); const sq = easeInOut(clamp((t - 21.0) / 1.0)); edE.at(lerp(-250, -190, sq), 70); rob.at(250, 70); },
      cam(t, d) { const u = easeInOut(t / d); return { x: lerp(40, 40, u), y: lerp(40, -10, u), z: E0.D + 160 - 560 * u, lx: lerp(30, 40, u), ly: 40, lz: -900, roll: lerp(0.006, -0.006, u) }; }, bloom(t, d) { return 1.0 + 0.5 * easeInOut(clamp((t - d * 0.8) / (d * 0.2))); } };
  };
})();
