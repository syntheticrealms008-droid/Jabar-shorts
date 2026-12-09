// Chapter One — Maple Hollow at Dawn. Five scenes: dawn, kids, window, dream, call.
(function () {
  const K = window.KIT, C = window.KIT.chars, E0 = window.CINE, { clamp, lerp, ease, easeOut, easeInOut, rng } = E0, TAU = Math.PI * 2;
  window.SCENES = {};
  const S = window.SCENES;

  // ---------- shared pieces ----------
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

  // ---------- scene 1: dawn over Maple Hollow ----------
  S.dawn = E => {
    const sky = E.layer({ z: -3200, w: 1500, h: 2500, draw: (c, w, h) => {
      c.fillStyle = K.vgrad(c, -1250, 320, [[0, '#232a5c'], [0.34, '#4d4a8b'], [0.6, '#a77aa6'], [0.8, '#f3a68e'], [0.93, '#ffd49c'], [1, '#ffe8b4']]); c.fillRect(-w / 2, -h / 2, w, h);
      const r = rng(5); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,248,230,${0.15 + r() * 0.5})`; c.beginPath(); c.arc(lerp(-w / 2, w / 2, r()), lerp(-1200, -300, r()), 1 + r() * 1.6, 0, TAU); c.fill(); }
      K.cloud(c, -230, -260, 1.7, 'rgba(255,170,150,.45)'); K.cloud(c, 260, -90, 1.3, 'rgba(255,190,160,.5)'); K.cloud(c, -40, -520, 2.0, 'rgba(210,150,190,.35)'); } });
    const sun = E.layer({ z: -3100, w: 1300, h: 1300, add: true, draw: (c) => { K.glow(c, 0, 0, 620, 'rgba(255,214,140,.85)'); K.glow(c, 0, 0, 150, 'rgba(255,244,205,1)'); c.fillStyle = '#fff6d6'; c.beginPath(); c.arc(0, 0, 66, 0, TAU); c.fill(); } });
    const rays = E.layer({ z: -2900, w: 2600, h: 2600, add: true, opacity: 0.34, draw: (c) => { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + 0.1, wd = 0.07; c.fillStyle = K.vgrad(c, 0, -1200, [[0, 'rgba(255,225,160,.55)'], [1, 'rgba(255,225,160,0)']]);
      c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.lineTo(-Math.tan(wd) * 1200, -1200); c.lineTo(Math.tan(wd) * 1200, -1200); c.closePath(); c.fill(); c.restore(); } } });
    E.layer({ z: -2600, w: 1500, h: 900, y: 300, draw: (c, w, h) => K.ridge(c, w, h, { base: -190, amp: 42, seed: 8, top: '#8e70a2', bot: '#5a5a95', rim: 'rgba(255,214,150,.95)', rimW: 3, depth: 420 }) });
    E.layer({ z: -2300, w: 1500, h: 700, y: 330, draw: (c, w, h) => { K.ridge(c, w, h, { base: -105, amp: 16, seed: 3, top: '#43417c', bot: '#2f3068', depth: 300 }); K.pines(c, { n: 80, x0: -760, x1: 760, y: -100, hmin: 55, hmax: 125, jit: 12, color: '#3f3d78', seed: 12 }); } });
    const tree = E.layer({ z: -2290, w: 360, h: 360, y: 155, x: -250, add: true, draw: (c) => { K.glow(c, 0, 0, 170, 'rgba(255,226,150,.85)'); K.glow(c, 0, 0, 40, 'rgba(255,250,220,1)'); } });
    const mist1 = E.layer({ z: -2000, w: 2400, h: 600, y: 140, opacity: 0.85, draw: (c, w, h) => K.mist(c, w, h, { n: 30, r0: 160, r1: 320, color: 'rgba(255,214,205,.30)', seed: 4, squash: 0.3 }) });
    let chim = [];
    E.layer({ z: -1400, w: 1500, h: 900, y: 450, draw: (c, w, h) => { c.fillStyle = K.vgrad(c, -30, 450, [[0, '#35336a'], [1, '#262552']]); c.fillRect(-w / 2, -30, w, 480);
      chim = K.houses(c, { x0: -770, x1: 770, base: -30, sc: 0.95, body: ['#4b487a', '#38366a'], roof: '#2c2a58', rim: 'rgba(255,206,140,.95)', lit: 0.28, glow: true, jit: 34, seed: 21 });
      K.tower(c, -120, -30, 1.15, '#403d72', '#2c2a58', 'rgba(255,206,140,.95)'); } });
    const bc = chim[Math.min(2, chim.length - 1)] || [60, -120];
    E.motes({ z: [-1405, -1395], x: [bc[0] - 8, bc[0] + 8], y: [450 + bc[1] - 340, 450 + bc[1]], n: 16, size: 64, grow: 1.7, vy: 46, alpha: 0.32, color: '#f1e3ee', add: false, sway: 16, seed: 3 });
    const mist2 = E.layer({ z: -900, w: 2400, h: 700, y: 470, opacity: 0.8, draw: (c, w, h) => K.mist(c, w, h, { n: 26, r0: 180, r1: 360, color: 'rgba(255,226,208,.34)', seed: 8, squash: 0.32 }) });
    E.layer({ z: -300, w: 1500, h: 1100, y: 720, draw: (c, w, h) => { K.ridge(c, w, h, { base: -250, amp: 22, seed: 14, top: '#47706e', bot: '#1d3748', rim: 'rgba(255,214,150,.85)', rimW: 3, depth: 600 });
      const r = rng(2); c.strokeStyle = '#2b4d54'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 220; i++) { const x = lerp(-w / 2, w / 2, r()), y = -250 + 22 * Math.sin(x / w * TAU * 1.0) + r() * 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 8, y - 16 - r() * 30); c.stroke(); }
      for (let i = 0; i < 40; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,224,150,.85)' : 'rgba(255,190,200,.8)'; c.beginPath(); c.arc(lerp(-w / 2, w / 2, r()), -200 + r() * 200, 2 + r() * 2.5, 0, TAU); c.fill(); } } });
    E.layer({ z: 520, w: 1300, h: 2100, opacity: 0.92, draw: (c, w, h) => K.blurred(c, w, h, 10, x => { x.fillStyle = '#15122e';
      x.beginPath(); x.moveTo(-650, -1050); x.lineTo(-470, -1050); x.bezierCurveTo(-455, -300, -520, 400, -500, 1050); x.lineTo(-650, 1050); x.fill();
      const r = rng(7); for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(-560 + r() * 380, -980 + r() * 360, 50 + r() * 90, 0, TAU); x.fill(); }
      for (let i = 0; i < 18; i++) { x.beginPath(); x.arc(380 + r() * 300, -1000 + r() * 300, 50 + r() * 80, 0, TAU); x.fill(); } }) });
    E.motes({ z: [-500, 700], x: [-600, 600], y: [-700, 900], n: 70, size: 11, vy: 16, alpha: 0.7, color: '#ffe2a0', sway: 28, seed: 5 });
    E.motes({ z: [-1800, -1000], x: [-700, 700], y: [-300, 600], n: 40, size: 9, vy: 9, alpha: 0.5, color: '#ffd9b0', sway: 20, seed: 9 });
    return {
      update(t, d) { const u = easeOut(t / d); sun.at(170, lerp(250, -120, u), 1, 0, 1); rays.at(170, lerp(250, -120, u), 1, t * 0.03);
        tree.at(-250, 155, 1, 0, 0.55 + 0.45 * Math.sin(t * 2.2)); mist1.at(-60 + t * 12, 140); mist2.at(60 - t * 20, 470); },
      cam(t, d) { const u = easeInOut(t / d); return { x: lerp(-60, 40, u), y: lerp(-80, 70, u), z: E0.D + 200 - 650 * u, lx: lerp(-60, 40, u) * 0.2, ly: lerp(-80, 70, u) * 0.6 + 50, roll: Math.sin(t * 0.4) * 0.004 }; },
      bloom() { return 1.0; } };
  };

  // ---------- scene 2: the children burst out ----------
  S.kids = E => {
    E.layer({ z: -3200, w: 1500, h: 2500, draw: (c, w, h) => { c.fillStyle = K.vgrad(c, -1250, 300, [[0, '#6f95d2'], [0.45, '#b9b4d0'], [0.75, '#f6c397'], [1, '#ffe6b0']]); c.fillRect(-w / 2, -h / 2, w, h); K.cloud(c, -260, -420, 1.8, 'rgba(255,235,220,.55)'); K.cloud(c, 280, -250, 1.4, 'rgba(255,225,200,.5)'); } });
    E.layer({ z: -3100, w: 1500, h: 1500, add: true, opacity: 0.8, draw: (c) => { K.glow(c, 0, 0, 700, 'rgba(255,232,170,.9)'); } }).at(260, -330);
    const rays = E.layer({ z: -2900, w: 2600, h: 2600, add: true, opacity: 0.3, draw: (c) => { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, wd = 0.06; c.fillStyle = K.vgrad(c, 0, -1200, [[0, 'rgba(255,232,170,.5)'], [1, 'rgba(255,232,170,0)']]); c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.lineTo(-Math.tan(wd) * 1200, -1200); c.lineTo(Math.tan(wd) * 1200, -1200); c.closePath(); c.fill(); c.restore(); } } });
    rays.at(260, -330);
    E.layer({ z: -2600, w: 1500, h: 900, y: 300, draw: (c, w, h) => K.ridge(c, w, h, { base: -200, amp: 40, seed: 31, top: '#a6a77c', bot: '#7f9566', rim: 'rgba(255,236,180,.9)', depth: 420 }) });
    E.layer({ z: -2100, w: 1500, h: 900, y: 360, draw: (c, w, h) => { K.ridge(c, w, h, { base: -170, amp: 30, seed: 5, top: '#7b9a5e', bot: '#5a7e4e', rim: 'rgba(255,236,180,.85)', depth: 400 }); K.pines(c, { n: 40, x0: -760, x1: 760, y: -150, hmin: 45, hmax: 95, jit: 18, color: '#4d6e4c', seed: 15 }); } });
    E.layer({ z: -1700, w: 1500, h: 700, x: -140, y: 250, draw: (c, w, h) => { c.fillStyle = '#5c7a58'; c.fillRect(-w / 2, 40, w, 400); K.houses(c, { x0: -770, x1: 300, base: 40, sc: 0.8, body: ['#c9a58e', '#a98876'], roof: '#8a5656', rim: 'rgba(255,240,190,.95)', lit: 0.1, jit: 30, seed: 41 }); } });
    // the great oak with Mariah climbing it
    const oak = E.layer({ z: -1300, w: 1100, h: 1700, x: 330, y: 80, draw: (c, w, h) => { c.fillStyle = '#2e3d2c'; c.beginPath(); c.moveTo(-60, 800); c.bezierCurveTo(-40, 300, -90, 0, -70, -260); c.lineTo(60, -260); c.bezierCurveTo(80, 0, 40, 300, 80, 800); c.fill();
      c.lineWidth = 34; c.strokeStyle = '#2e3d2c'; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -120); c.quadraticCurveTo(-140, -230, -250, -250); c.moveTo(10, -200); c.quadraticCurveTo(150, -300, 260, -330); c.stroke();
      const r = rng(9); for (let i = 0; i < 48; i++) { const a = r() * TAU, rd = r() * 340; c.fillStyle = r() < 0.5 ? '#3d5a36' : '#34502f'; c.beginPath(); c.arc(Math.cos(a) * rd * 1.2, -420 + Math.sin(a) * rd * 0.75, 60 + r() * 80, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(255,230,160,.5)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-58, 700); c.bezierCurveTo(-40, 300, -88, 0, -68, -260); c.stroke(); } });
    const mariah = E.layer({ z: -1290, w: 500, h: 700, x: 330, y: 80, draw: (c, w, h, t) => { const p = clamp(t / 9), y = lerp(380, -90, easeInOut(p)), q = t * 4.5, sn = Math.sin(q);
      C.lit(c, { cx: 0, cy: y - 110, w: 330, h: 440 }, x => C.person(x, { x: 0, y, s: 0.6, skin: 'mariah', hair: 'ponytail', hairCol: '#1d1410', shirt: '#e8b83a', pants: '#3a6d5a', shoe: '#7a4a32', t, lean: -0.04, expr: 'grin',
        legs: [0.5 + 0.35 * sn, -0.25 + 0.3 * sn, 0.1 - 0.35 * sn, -0.7 - 0.3 * sn], arms: [3.0 + 0.25 * sn, 3.0, 2.7 - 0.25 * sn, 3.2] }), { dir: 1 }); } });
    // the lane down the hill, Tomas running, and a few more kids behind him
    E.layer({ z: -700, w: 1500, h: 1400, y: 560, draw: (c, w, h) => { K.ridge(c, w, h, { base: -330, amp: 90, seed: 60, freq: [0.7, 1.9, 4.5], top: '#8fae62', bot: '#4e7545', rim: 'rgba(255,236,170,.9)', depth: 700 });
      c.strokeStyle = '#e0bd8c'; c.lineCap = 'round'; c.lineWidth = 84; c.beginPath(); c.moveTo(-560, -300); c.bezierCurveTo(-200, -80, 200, -190, 560, 190); c.stroke();
      c.strokeStyle = 'rgba(120,80,60,.25)'; c.lineWidth = 3; const r = rng(3); for (let i = 0; i < 70; i++) { const p = i / 70, x = lerp(-560, 560, p), y = lerp(-300, 190, p) + Math.sin(p * 7) * 60; c.beginPath(); c.arc(x + (r() - 0.5) * 60, y + (r() - 0.5) * 30, 5 + r() * 5, 0, TAU); c.stroke(); } } });
    const kidLooks = [{ skin: 'kid2', hair: 'curls', hairCol: '#1c120e', shirt: '#4a8f5a', pants: '#4a4f6a' }, { skin: 'kid3', hair: 'short', hairCol: '#c98a3a', shirt: '#6a7fd0', pants: '#7a5a3a' }, { skin: 'mariah', hair: 'ponytail', hairCol: '#2a1a12', shirt: '#d86a8a', pants: '#3a5a7a' }, { skin: 'tomas', hair: 'short', hairCol: '#5a3a22', shirt: '#e0a03a', pants: '#2f4f6a' }];
    const crowd = E.layer({ z: -820, w: 1500, h: 900, y: 360, draw: (c, w, h, t) => { [[-520, -40, 0.3, 0.5], [-410, 10, 0.32, 2.0], [-300, 40, 0.36, 3.4], [-210, 90, 0.38, 4.6]].forEach(([x, y, s, o], i) => { const ap = easeOut(clamp((t - 0.4 - i * 0.55) / 0.5)); if (ap > 0) { const r = C.run(t * 9 + o);
      C.lit(c, { cx: x + t * 14, cy: y - 100 * s * ap, w: 200, h: 260 }, xx => C.person(xx, Object.assign({ x: x + (1 - ap) * -60 + t * 14, y, s: s * ap, t, legs: r.legs, arms: r.arms, expr: 'grin' }, kidLooks[i])), { outline: 2.2 }); } }); } });
    const tomas = E.layer({ z: -560, w: 900, h: 700, draw: (c, w, h, t) => { const r = C.run(t * 11), f = Math.sin(t * 11) * 0.12;
      C.lit(c, { cx: 20, cy: 80, w: 560, h: 520 }, x => C.person(x, { x: 0, y: 250, s: 0.85, skin: 'tomas', hair: 'short', hairCol: '#5a3a22', shirt: '#d8574a', pants: '#3c5a8a', shoe: '#6a4a36', t, lean: 0.2, expr: 'grin', bob: Math.abs(Math.sin(t * 11)) * -8,
        legs: r.legs, arms: [-2.35 + f, -2.7 + f, 2.15 - f, 2.5 - f] }), { dir: 1 }); } });
    E.layer({ z: 420, w: 1300, h: 800, y: 900, draw: (c, w, h) => K.blurred(c, w, h, 9, x => { const r = rng(4); x.strokeStyle = '#16213a'; x.lineCap = 'round'; for (let i = 0; i < 90; i++) { const px = lerp(-w / 2, w / 2, r()); x.lineWidth = 6 + r() * 10; x.beginPath(); x.moveTo(px, 400); x.quadraticCurveTo(px + (r() - 0.5) * 40, 200, px + (r() - 0.5) * 90, 40 - r() * 200); x.stroke(); } }) });
    E.motes({ z: [-800, 600], x: [-600, 600], y: [-600, 800], n: 70, size: 12, vy: 14, alpha: 0.7, color: '#fff0b8', sway: 34, seed: 12 });
    E.motes({ z: [-300, 500], x: [-500, 500], y: [-100, 900], n: 22, size: 14, vy: 10, vx: 30, alpha: 0.9, color: '#ffffff', sway: 50, seed: 22 });
    return {
      update(t, d) { mariah.redraw(t); crowd.redraw(t); tomas.redraw(t);
        const p = easeInOut(clamp((t - 0.2) / (d - 0.4))), x = lerp(-420, 380, p), y = lerp(250, 640, p) + Math.sin(p * 7) * 30 * 0 ; const sc = lerp(0.62, 1.12, p); tomas.at(x, y - 120, sc); },
      cam(t, d) { const u = easeInOut(t / d); return { x: lerp(-160, 150, u), y: lerp(60, -90, u), z: E0.D + 100 - 380 * u, lx: lerp(-160, 150, u) * 0.5, ly: -40, roll: lerp(0.012, -0.012, u) }; },
      bloom() { return 0.9; } };
  };

  // ---------- scene 3: Robbie at the window ----------
  const robbieLayer = state => E => E.layer({ z: -300, w: 1000, h: 1100, draw: (c, w, h, t) => { const blink = (t % 4.3) > 4.15;
    C.lit(c, { cx: 85, cy: 130, w: 640, h: 660 }, x => C.robbieChair(x, { x: 0, y: 260, s: 1.15, wheel: state.wheel, breath: Math.sin(t * 1.3), blink, expr: state.expr || 'calm', look: [1, -0.15] }), { dir: 1 }); } });
  S.window = E => {
    backdrop(E, { sky: [[0, '#5d8ad6'], [0.5, '#f6c690'], [1, '#ffeec4']], hill: ['#a8ab84', '#6f8c5c'], forest: '#5f7f68', walls: ['#d3ae94', '#b08f7a'], roof: '#85504f', grass: ['#86ad5f', '#52804c'] });
    const tiny = E.layer({ z: -1480, w: 900, h: 260, y: 40, draw: (c, w, h, t) => { c.filter = 'blur(1.5px)'; const f = x => ({ x, y: 60, s: 0.16, t }); const r = C.run(t * 12);
      C.person(c, Object.assign(f(lerp(-420, 420, (t * 0.07) % 1)), { skin: 'tomas', shirt: '#d8574a', pants: '#3c5a8a', legs: r.legs, arms: [-2.35, -2.7, 2.15, 2.5], outline: 0 })); C.person(c, Object.assign(f(lerp(300, -420, (t * 0.05 + 0.3) % 1)), { skin: 'mariah', hair: 'ponytail', shirt: '#e8b83a', pants: '#3a6d5a', legs: r.legs, arms: r.arms, flip: true })); } });
    const R = room(E, { wx: 200, wall: ['#2d1d33', '#3d2a3a'] });
    const st = { wheel: 0, expr: 'calm' }, rob = robbieLayer(st)(E);
    const shaft = E.layer({ z: -500, w: 1600, h: 2400, add: true, opacity: 0.3, draw: (c) => { c.fillStyle = K.vgrad(c, -700, 900, [[0, 'rgba(255,214,150,.0)'], [0.3, 'rgba(255,214,150,.5)'], [1, 'rgba(255,214,150,0)']]); c.beginPath(); c.moveTo(-50, -600); c.lineTo(550, -600); c.lineTo(840, 900); c.lineTo(-300, 900); c.closePath(); c.fill(); } });
    E.motes({ z: [-450, 300], x: [-450, 450], y: [-600, 500], n: 100, size: 9, vy: 5, alpha: 0.85, color: '#ffe8bd', sway: 20, seed: 31 });
    return {
      update(t, d) { tiny.redraw(t); rob.redraw(t); R.drapes.redraw(t); rob.at(-200, 51); shaft.at(0, 0, 1, Math.sin(t * 0.3) * 0.01, 0.26 + 0.06 * Math.sin(t * 0.7)); },
      cam(t, d) { const u = easeInOut(t / d); return { x: lerp(-80, 40, u), y: lerp(60, -20, u), z: E0.D + 330 - 560 * u, lx: lerp(-20, 30, u), ly: 70, lz: -700, roll: lerp(-0.012, 0.008, u) }; },
      bloom() { return 1.05; } };
  };

  // ---------- scene 4: the daydream: he runs, then takes flight ----------
  S.dream = E => {
    E.layer({ z: -3200, w: 1600, h: 3200, draw: (c, w, h) => { c.fillStyle = K.vgrad(c, -1600, 1000, [[0, '#4f84d6'], [0.4, '#86b2e8'], [0.7, '#f6cfa4'], [1, '#ffe6bf']]); c.fillRect(-w / 2, -h / 2, w, h); } });
    E.layer({ z: -3100, w: 1600, h: 1600, add: true, draw: (c) => { K.glow(c, 0, 0, 700, 'rgba(255,230,170,.55)'); } }).at(120, -240);
    const clouds = [-2700, -2000, -1300, -700, -250].map((z, i) => E.layer({ z, w: 1900, h: 900, y: -200 + i * 40, opacity: i < 3 ? 0.85 : 0.55,
      draw: (c, w, h) => { const r = rng(40 + i); for (let k = 0; k < 4 + i; k++) K.cloud(c, lerp(-w / 2 + 200, w / 2 - 200, r()), lerp(-260, 260, r()), 0.55 + r() * 0.45 - i * 0.03, 'rgba(255,255,255,.55)', 'rgba(255,230,210,0)'); } }));
    const ridge = E.layer({ z: -2400, w: 1600, h: 1000, y: 540, draw: (c, w, h) => { K.ridge(c, w, h, { base: -120, amp: 50, seed: 71, top: '#8fb0a0', bot: '#6a8f7e', rim: 'rgba(255,240,200,.9)', depth: 400 }); K.pines(c, { n: 60, x0: -800, x1: 800, y: -100, hmin: 40, hmax: 90, jit: 12, color: '#5f8574', seed: 8 }); } });
    const town = E.layer({ z: -1500, w: 1600, h: 900, y: 680, draw: (c, w, h) => K.blurred(c, w, h, 3, x => { x.fillStyle = '#7da35a'; x.fillRect(-w / 2, -40, w, 600); K.houses(x, { x0: -800, x1: 800, base: -40, sc: 0.75, body: ['#e0b79a', '#bd957e'], roof: '#9a5a52', rim: 'rgba(255,244,200,.95)', lit: 0.15, jit: 26, seed: 51 }); }) });
    const hill = E.layer({ z: -800, w: 1700, h: 1100, y: 900, draw: (c, w, h) => { K.ridge(c, w, h, { base: -120, amp: 70, seed: 33, freq: [0.8, 2, 5], top: '#92b866', bot: '#4f7e4a', rim: 'rgba(255,240,190,.95)', rimW: 4, depth: 500 }); } });
    const boy = E.layer({ z: -520, w: 1000, h: 900, draw: (c, w, h, t) => { const fl = easeOut(clamp((t - 3.0) / 0.6)), r = C.run(t * 8), f = Math.sin(t * 5) * 0.12;
      const o = Object.assign({ x: 0, y: 260, s: 1.0, skin: 'robbie', hair: 'curls', hairCol: '#1c120e', shirt: '#2f7f86', pants: '#6d7180', shoe: '#5a3e30', t, lean: lerp(0.26, 0.5, fl), expr: 'grin', rot: 0 },
        fl < 0.5 ? { legs: r.legs, arms: r.arms } : { legs: [-0.5 - f, -0.8, -0.3 + f, -0.7], arms: [-2.3 + f, -2.6, 2.3 - f, 2.6] });
      C.lit(c, { cx: 20, cy: 60, w: 640, h: 640 }, x => C.person(x, o), { dir: 1 }); } });
    const hawkBg = E.layer({ z: -1100, w: 900, h: 500, draw: (c, w, h, t) => C.lit(c, { cx: 0, cy: 0, w: 700, h: 400 }, x => C.hawk(x, { x: 0, y: 0, s: 0.5, flap: Math.sin(t * 4.2), rot: -0.06 }), { dir: 1, outline: 2 }) });
    const bokeh = E.layer({ z: -200, w: 1300, h: 2100, add: true, opacity: 0, draw: (c, w, h) => { const r = rng(66), cols = ['rgba(255,220,150,.5)', 'rgba(255,190,150,.45)', 'rgba(255,240,200,.5)', 'rgba(190,210,255,.4)']; for (let i = 0; i < 46; i++) { const x = lerp(-w / 2, w / 2, r()), y = lerp(-h / 2, h / 2, r()), rd = 40 + r() * 90; c.fillStyle = cols[i % 4]; c.beginPath(); c.arc(x, y, rd, 0, TAU); c.fill(); } } });
    E.motes({ z: [-600, 500], x: [-600, 600], y: [-800, 900], n: 60, size: 12, vy: -30, alpha: 0.6, color: '#ffffff', sway: 20, seed: 14 });
    return {
      update(t, d) { boy.redraw(t); hawkBg.redraw(t);
        const f = easeInOut(clamp((t - 3.0) / (d - 3.0)));
        boy.at(lerp(-150, -30, f) + t * 4, lerp(120, -250, easeOut(clamp((t - 3.0) / 3.2))), 1, lerp(0, -0.32, easeOut(clamp((t - 3.0) / 2))));
        hawkBg.at(lerp(420, -520, clamp(t / d)), lerp(-180, -420, f) + Math.sin(t * 0.9) * 30);
        clouds.forEach((L, i) => L.at(lerp(0, -(120 + i * 110) * (t / d) * 2.2, 1), -200 + i * 40 + f * (60 + i * 80)));
        ridge.at(0, 540 + f * 420); town.at(0, 680 + f * 520); hill.at(0, 900 + f * 700);
        bokeh.at(0, 0, 1, 0, easeInOut(clamp((t - d * 0.62) / (d * 0.3))) * 0.9); },
      cam(t, d) { const u = easeInOut(t / d); return { x: lerp(-20, 120, u), y: lerp(0, 160, u), z: E0.D + 40 - 520 * u, lx: lerp(-20, 80, u) * 0.4, ly: 0, roll: lerp(0, -0.03, u), fov: lerp(40, 46, u) }; },
      bloom(t, d) { return 0.7 + 1.1 * easeInOut(clamp((t - d * 0.6) / (d * 0.35))); } };
  };

  // ---------- scene 5: Mama calls; one last look; something glows far away ----------
  S.call = E => {
    backdrop(E, { sky: [[0, '#8aa9de'], [0.5, '#f9d2a4'], [1, '#fff3d4']], hill: ['#a9ad88', '#70905f'], forest: '#5a7a6a', walls: ['#d6b298', '#b29480'], roof: '#85504f', grass: ['#88af62', '#548250'], sunX: 220, sunY: -190 });
    const glowTree = E.layer({ z: -1495, w: 300, h: 300, y: -130, x: -40, add: true, opacity: 0, draw: (c) => { K.glow(c, 0, 0, 150, 'rgba(255,224,140,.95)'); K.glow(c, 0, 0, 34, 'rgba(255,252,225,1)'); } });
    const R = room(E, { wx: 200, wall: ['#33213a', '#472f3d'], bleed: 'rgba(255,200,125,.6)' });
    const st = { wheel: 0, expr: 'calm' }, rob = robbieLayer(st)(E);
    const warm = E.layer({ z: 380, w: 1400, h: 2200, add: true, opacity: 0, draw: (c) => { K.glow(c, -520, 760, 900, 'rgba(255,170,90,.75)'); } });
    E.motes({ z: [-450, 300], x: [-450, 450], y: [-600, 500], n: 90, size: 9, vy: 5, alpha: 0.85, color: '#ffe0b0', sway: 20, seed: 41 });
    return {
      update(t, d) { const back = easeInOut(clamp((t - 4.8) / 3.4)), dx = back * 230; st.wheel = -dx / (120 * 1.15); st.expr = t > 6 ? 'grin' : (t < 1.8 ? 'wonder' : 'calm'); rob.redraw(t); R.drapes.redraw(t);
        rob.at(-200 - dx, 51, 1, lerp(0, -0.02, back)); warm.at(0, 0, 1, 0, easeOut(clamp(t / 1.4)) * 0.7);
        glowTree.at(-40, -130, 1 + 0.12 * Math.sin(t * 2.4), 0, easeInOut(clamp((t - 6.2) / 3.5)) * (0.65 + 0.35 * Math.sin(t * 2.4))); },
      cam(t, d) { const u = easeInOut(t / d); return { x: lerp(40, -50, u), y: lerp(-20, 30, u), z: E0.D - 250 + 480 * u, lx: lerp(20, -10, u), ly: 70, lz: -700, roll: lerp(0.008, -0.01, u) }; },
      bloom(t) { return 1.1 + 0.9 * easeInOut(clamp((t - 7) / 4)); } };
  };
})();
