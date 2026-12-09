// Shared scene library (extracted from Parts 1-2): window room, morning backdrop, kitchen wall, table.
(function () {
  const K = window.KIT, C = K.chars, E0 = window.CINE, { clamp, lerp, ease, easeOut, easeInOut, rng } = E0, TAU = Math.PI * 2;
  const sh2 = (c, o, pts) => { c.fillStyle = o; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
  // bright morning view seen through the window (blurred for depth of field)
  function backdrop(E, opts) {
    return E.layer({ z: -1500, w: 1500, h: 1500, y: -250, draw: (c, w, h) => K.blurred(c, w, h, opts.blur || 7, x => {
      x.fillStyle = K.vgrad(x, -750, 330, opts.sky); x.fillRect(-w / 2, -h / 2, w, h);
      K.glow(x, opts.sunX || 170, opts.sunY || -170, 520, opts.sunC || 'rgba(255,236,180,.95)');
      K.ridge(x, w, h, { base: 70, amp: 36, seed: 2, top: opts.hill[0], bot: opts.hill[1], rim: 'rgba(255,235,180,.85)', depth: 300 });
      K.pines(x, { n: 46, x0: -330, x1: 330, y: 160, hmin: 45, hmax: 85, jit: 14, color: opts.forest, seed: 6 });
      K.houses(x, { x0: -720, x1: 720, base: 280, sc: 0.55, body: opts.walls, roof: opts.roof, rim: 'rgba(255,240,190,.9)', lit: 0.12, jit: 24, seed: 4 });
      x.fillStyle = K.vgrad(x, 280, 480, [[0, opts.grass[0]], [1, opts.grass[1]]]); x.fillRect(-w / 2, 280, w, 300);
    }) });
  }
  // the room around a window: wooden floor, wall with a hole, mullions, a long sill, warm light bleed and soft drapes
  function room(E, o) {
    const wx = o.wx == null ? 200 : o.wx, wy = -250, ww = 640, wh = 820;
    const wall = E.layer({ z: -700, w: 1500, h: 2400, draw: (c, w, h) => {
      c.fillStyle = K.vgrad(c, -h / 2, h / 2, [[0, o.wall[0]], [1, o.wall[1]]]); c.fillRect(-w / 2, -h / 2, w, h);
      c.fillStyle = 'rgba(255,220,170,.035)'; for (let x = -w / 2; x < w / 2; x += 74) c.fillRect(x, -h / 2, 30, h);
      c.fillStyle = K.vgrad(c, 449, 1200, [[0, '#5a3d30'], [1, '#2a1a1c']]); c.fillRect(-w / 2, 449, w, 800);
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let y = 470; y < 1200; y += 46) { c.beginPath(); c.moveTo(-w / 2, y); c.lineTo(w / 2, y); c.stroke(); }
      c.fillStyle = '#6e4c40'; c.fillRect(-w / 2, 436, w, 14); c.fillStyle = 'rgba(255,214,150,.35)'; c.fillRect(-w / 2, 436, w, 3);
      c.globalCompositeOperation = 'destination-out'; c.fillRect(wx - ww / 2, wy - wh / 2, ww, wh); c.globalCompositeOperation = 'source-over';
      c.strokeStyle = '#1b1220'; c.lineWidth = 30; c.strokeRect(wx - ww / 2, wy - wh / 2, ww, wh);
      c.lineWidth = 16; c.beginPath(); c.moveTo(wx, wy - wh / 2); c.lineTo(wx, wy + wh / 2); c.moveTo(wx - ww / 2, wy - 60); c.lineTo(wx + ww / 2, wy - 60); c.stroke();
      c.fillStyle = '#6b4a42'; c.fillRect(wx - ww / 2 - 60, wy + wh / 2 - 6, ww + 120, 40); c.fillStyle = 'rgba(255,220,160,.95)'; c.fillRect(wx - ww / 2 - 60, wy + wh / 2 - 6, ww + 120, 4);
    } });
    const bleed = E.layer({ z: -690, w: 1500, h: 2400, add: true, opacity: 0.5, draw: (c) => { K.glow(c, wx, wy + 40, 760, o.bleed || 'rgba(255,196,120,.55)'); } });
    const drapes = E.layer({ z: -640, w: 1300, h: 1900, draw: (c, w, h, t) => {
      const sway = Math.sin(t * 0.9) * 7, d = (side, x0) => { c.fillStyle = '#4a2a42'; c.beginPath(); c.moveTo(x0, -h / 2 + 60);
        c.bezierCurveTo(x0 + side * 60 + sway, -300, x0 - side * 30 + sway * 1.4, 100, x0 + side * 40 + sway, 430); c.lineTo(x0 + side * 150, 430);
        c.bezierCurveTo(x0 + side * 150, 100, x0 + side * 190, -300, x0 + side * 170, -h / 2 + 60); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(255,196,120,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + side * 24 + sway, -300); c.bezierCurveTo(x0 + side * 20 + sway, 0, x0 + side * 30 + sway, 300, x0 + side * 44 + sway, 430); c.stroke(); };
      d(-1, wx - ww / 2 - 50); d(1, wx + ww / 2 + 50); } });
    return { wall, bleed, drapes };
  }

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


  const MORN = { sky: [[0, '#5d8ad6'], [0.5, '#f6c690'], [1, '#ffeec4']], hill: ['#a8ab84', '#6f8c5c'], forest: '#5f7f68', walls: ['#d3ae94', '#b08f7a'], roof: '#85504f', grass: ['#86ad5f', '#52804c'] };
  const robL = (E, st) => E.layer({ z: -300, w: 1000, h: 1100, draw: (c, w, h, t) => { const blink = (t % 4.3) > 4.15;
    C.lit(c, { cx: 85, cy: 130, w: 640, h: 660 }, x => C.robbieChair(x, { x: 0, y: 260, s: st.s || 1, flip: true, wheel: st.wheel || 0, breath: Math.sin(t * 1.3), blink, expr: st.expr || 'calm', look: st.look || [1, -0.1] }), { dir: -1, light: 'rgba(255,196,120,.14)' }); } });
  const uniL = (E, st, z = -350) => E.layer({ z, w: 1300, h: 1300, draw: (c, w, h, t) => { const s = st.s || 0.8;
    C.lit(c, { cx: 70 * s, cy: 560 - 395 * s, w: 1000 * s + 100, h: 800 * s + 140 }, x => C.unicorn(x, { x: 0, y: 560, s, t, horn: st.horn || 'silver', lower: st.lower || 0, tilt: st.tilt || 0, blink: (t % 3.7) > 3.55, look: st.look, noGlow: true }), { dir: 1, light: 'rgba(255,230,190,.2)' }); C.unicornGlow(c, { x: 0, y: 560, s, t, horn: st.horn || 'silver', lower: st.lower || 0, tilt: st.tilt || 0 }); } });
  const roomBase = E => { backdrop(E, MORN); const R = room(E, { wx: -150, wall: ['#2d1d33', '#3d2a3a'], bleed: 'rgba(255,200,125,.6)' });
    E.layer({ z: -690, w: 1500, h: 700, y: 520, add: true, opacity: 0.55, draw: (c) => { c.save(); c.scale(1, 0.18); K.glow(c, -150, 0, 520, 'rgba(255,220,150,.8)'); c.restore(); } });
    E.layer({ z: -500, w: 1600, h: 2400, add: true, opacity: 0.26, draw: (c) => { c.fillStyle = K.vgrad(c, -700, 900, [[0, 'rgba(255,214,150,0)'], [0.3, 'rgba(255,214,150,.5)'], [1, 'rgba(255,214,150,0)']]); c.beginPath(); c.moveTo(-350, -600); c.lineTo(200, -600); c.lineTo(500, 900); c.lineTo(-600, 900); c.closePath(); c.fill(); } });
    E.motes({ z: [-450, 300], x: [-500, 500], y: [-600, 500], n: 90, size: 9, vy: 5, alpha: 0.85, color: '#ffe8bd', sway: 20, seed: 51 }); return R; };

  function shelfBase(E) {
    E.layer({ z: -900, w: 1500, h: 2800, draw: (c, w, h) => { c.fillStyle = K.vgrad(c, -h / 2, h / 2, [[0, '#2a1f35'], [1, '#3a2830']]); c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = K.vgrad(c, 449, 1400, [[0, '#4a3226'], [1, '#22150f']]); c.fillRect(-w / 2, 449, w, 950); c.fillStyle = '#5a3a2a'; c.fillRect(-w / 2, 436, w, 14); } });
    E.layer({ z: -700, w: 900, h: 2600, y: -300, draw: (c, w, h) => { c.fillStyle = '#4a3020'; c.fillRect(-380, -1250, 760, 1500); c.fillStyle = '#2c1c14'; c.fillRect(-350, -1220, 700, 1440); const r = rng(7);
      for (let row = 0; row < 7; row++) { const y = -1200 + row * 205; let x = -340; while (x < 320) { const bw = 26 + r() * 26, bh = 120 + r() * 60, col = ['#8a3a3a', '#3a5a8a', '#6a8a4a', '#8a6a3a', '#5a3a6a', '#3a6a6a'][Math.floor(r() * 6)];
          c.fillStyle = col; c.fillRect(x, y + 190 - bh, bw, bh); c.fillStyle = 'rgba(255,230,160,.5)'; c.fillRect(x + 4, y + 190 - bh + 14, bw - 8, 5); c.fillRect(x + 4, y + 190 - 22, bw - 8, 4); x += bw + 2; }
        c.fillStyle = '#6a4630'; c.fillRect(-360, y + 190, 720, 14); } c.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 60; i++) c.fillRect(-340 + r() * 680, -1200 + r() * 1400, 3, 3); } });
    const bookGlow = E.layer({ z: -690, w: 700, h: 700, y: -690, x: 120, add: true, opacity: 0, draw: (c) => { K.glow(c, 0, 0, 300, 'rgba(255,214,120,.85)'); } });
    E.layer({ z: -690, w: 300, h: 300, y: -690, x: 120, draw: (c) => { c.fillStyle = '#6a4a2a'; c.fillRect(-26, -90, 52, 170); c.fillStyle = '#d9a23a'; c.fillRect(-26, -60, 52, 6); c.fillRect(-26, 20, 52, 6); c.beginPath(); c.arc(0, -20, 12, 0, TAU); c.fill(); } });
    E.layer({ z: -500, w: 1500, h: 500, y: 330, draw: (c, w, h) => { c.fillStyle = '#6a4630'; c.fillRect(-640, -40, 1280, 70); c.fillStyle = '#4a2f20'; c.fillRect(-620, 30, 40, 150); c.fillRect(580, 30, 40, 150); c.fillStyle = '#e9dcc0'; c.save(); c.rotate(-0.08); c.fillRect(-300, -62, 150, 22); c.restore(); c.fillStyle = '#2a2a30'; c.fillRect(300, -120, 18, 80); c.fillStyle = '#d9a23a'; c.beginPath(); c.arc(309, -126, 40, 0, TAU); c.fill(); } });
    return { bookGlow };
  }
  window.LIB = { backdrop, room, view, wall, table, MORN, robL, uniL, roomBase, shelfBase };
})();
