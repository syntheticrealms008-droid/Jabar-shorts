// Part 3 — Chapter Three: Sparkle. Scenes: room, origin, horn, talk, shelf.
(function () {
  const K = window.KIT, C = K.chars, E0 = window.CINE, L = window.LIB, { clamp, lerp, easeOut, easeInOut, rng } = E0, TAU = Math.PI * 2;
  window.SCENES = {}; const S = window.SCENES;
  const MORN = { sky: [[0, '#5d8ad6'], [0.5, '#f6c690'], [1, '#ffeec4']], hill: ['#a8ab84', '#6f8c5c'], forest: '#5f7f68', walls: ['#d3ae94', '#b08f7a'], roof: '#85504f', grass: ['#86ad5f', '#52804c'] };
  const robL = (E, st) => E.layer({ z: -300, w: 1000, h: 1100, draw: (c, w, h, t) => { const blink = (t % 4.3) > 4.15;
    C.lit(c, { cx: 85, cy: 130, w: 640, h: 660 }, x => C.robbieChair(x, { x: 0, y: 260, s: st.s || 1, flip: true, wheel: st.wheel || 0, breath: Math.sin(t * 1.3), blink, expr: st.expr || 'calm', look: st.look || [1, -0.1] }), { dir: -1, light: 'rgba(255,196,120,.14)' }); } });
  const uniL = (E, st, z = -350) => E.layer({ z, w: 1300, h: 1300, draw: (c, w, h, t) => { const s = st.s || 0.8;
    C.lit(c, { cx: 70 * s, cy: 560 - 395 * s, w: 1000 * s + 100, h: 800 * s + 140 }, x => C.unicorn(x, { x: 0, y: 560, s, t, horn: st.horn || 'silver', lower: st.lower || 0, tilt: st.tilt || 0, blink: (t % 3.7) > 3.55, look: st.look, noGlow: true }), { dir: 1, light: 'rgba(255,230,190,.2)' }); C.unicornGlow(c, { x: 0, y: 560, s, t, horn: st.horn || 'silver', lower: st.lower || 0, tilt: st.tilt || 0 }); } });
  const roomBase = E => { L.backdrop(E, MORN); const R = L.room(E, { wx: -150, wall: ['#2d1d33', '#3d2a3a'], bleed: 'rgba(255,200,125,.6)' });
    E.layer({ z: -690, w: 1500, h: 700, y: 520, add: true, opacity: 0.55, draw: (c) => { c.save(); c.scale(1, 0.18); K.glow(c, -150, 0, 520, 'rgba(255,220,150,.8)'); c.restore(); } });
    E.layer({ z: -500, w: 1600, h: 2400, add: true, opacity: 0.26, draw: (c) => { c.fillStyle = K.vgrad(c, -700, 900, [[0, 'rgba(255,214,150,0)'], [0.3, 'rgba(255,214,150,.5)'], [1, 'rgba(255,214,150,0)']]); c.beginPath(); c.moveTo(-350, -600); c.lineTo(200, -600); c.lineTo(500, 900); c.lineTo(-600, 900); c.closePath(); c.fill(); } });
    E.motes({ z: [-450, 300], x: [-500, 500], y: [-600, 500], n: 90, size: 9, vy: 5, alpha: 0.85, color: '#ffe8bd', sway: 20, seed: 51 }); return R; };

  // ---------- 1. the room ----------
  S.room = E => {
    const R = roomBase(E), st = { wheel: 0, expr: 'calm' }, uni = uniL(E, { s: 0.82 }), rob = robL(E, st);
    return { update(t, d) { const mv = easeInOut(clamp((t - 0.6) / 3.8)), dx = mv * 400; st.wheel = -dx / 120; st.look = [1, 0]; rob.redraw(t); uni.redraw(t); R.drapes.redraw(t);
        rob.at(700 - dx, 69); uni.at(-250, -111); },
      cam(t, d) { const u = easeInOut(t / d); return { x: lerp(120, -40, u), y: lerp(10, -10, u), z: E0.D + 200 - 380 * u, lx: lerp(60, -40, u), ly: 70, lz: -700, roll: lerp(0.008, -0.006, u) }; }, bloom() { return 1.05; } };
  };

  // ---------- 2. the garden gate, years ago ----------
  S.origin = E => {
    E.layer({ z: -3200, w: 1500, h: 2500, draw: (c, w, h) => { c.fillStyle = K.vgrad(c, -1250, 320, [[0, '#2f3466'], [0.4, '#6a5a98'], [0.7, '#e29a8e'], [0.9, '#ffd4a0'], [1, '#ffe8b8']]); c.fillRect(-w / 2, -h / 2, w, h);
      const r = rng(5); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,248,230,${0.2 + r() * 0.5})`; c.beginPath(); c.arc(lerp(-w / 2, w / 2, r()), lerp(-1200, -200, r()), 1 + r() * 1.5, 0, TAU); c.fill(); } } });
    E.layer({ z: -3100, w: 1300, h: 1300, add: true, opacity: 0.8, draw: (c) => K.glow(c, 0, 0, 560, 'rgba(255,200,130,.8)') }).at(-120, 90);
    E.layer({ z: -2500, w: 1500, h: 900, y: 330, draw: (c, w, h) => { K.ridge(c, w, h, { base: -190, amp: 40, seed: 12, top: '#6a5a98', bot: '#463f7a', rim: 'rgba(255,214,150,.8)', depth: 400 }); K.pines(c, { n: 50, x0: -760, x1: 760, y: -170, hmin: 50, hmax: 110, jit: 10, color: '#3f3a72', seed: 9 }); } });
    E.layer({ z: -1500, w: 1500, h: 800, y: 420, draw: (c, w, h) => { c.fillStyle = '#463f7a'; c.fillRect(-w / 2, 20, w, 400); K.houses(c, { x0: -700, x1: -250, base: 20, sc: 0.9, body: ['#6a5a98', '#4a4278'], roof: '#33305e', rim: 'rgba(255,206,140,.9)', lit: 0.7, glow: true, jit: 20, seed: 33 }); } });
    E.layer({ z: -700, w: 1500, h: 1200, y: 640, draw: (c, w, h) => { K.ridge(c, w, h, { base: -330, amp: 26, seed: 21, top: '#4d7a62', bot: '#1f3a3e', rim: 'rgba(255,214,150,.7)', depth: 700 });
      const fence = (x0, x1) => { for (let x = x0; x < x1; x += 52) { c.fillStyle = '#b08a60'; c.beginPath(); c.moveTo(x, -80); c.lineTo(x + 18, -104); c.lineTo(x + 36, -80); c.lineTo(x + 36, 70); c.lineTo(x, 70); c.closePath(); c.fill(); c.strokeStyle = 'rgba(40,20,10,.35)'; c.lineWidth = 3; c.stroke(); } c.fillStyle = '#8f6a44'; c.fillRect(x0, -30, x1 - x0, 18); };
      fence(-760, 80); fence(420, 760);
      for (const px of [90, 400]) { c.fillStyle = '#8a6440'; c.fillRect(px - 20, -150, 40, 240); c.fillStyle = '#a9805a'; c.beginPath(); c.arc(px, -158, 24, 0, TAU); c.fill(); }
      c.strokeStyle = '#a07a52'; c.lineWidth = 12; c.beginPath(); c.moveTo(110, -60); c.lineTo(110, 70); c.moveTo(380, -60); c.lineTo(380, 70); c.stroke();
      const r = rng(3); for (let i = 0; i < 50; i++) { c.fillStyle = ['#ffd27a', '#ff9ab0', '#fff'][i % 3]; c.beginPath(); c.arc(lerp(-w / 2, w / 2, r()), 90 + r() * 330, 3 + r() * 3, 0, TAU); c.fill(); } } });
    const kid = E.layer({ z: -500, w: 800, h: 700, draw: (c, w, h, t) => C.lit(c, { cx: 0, cy: 100, w: 520, h: 420 }, x => C.person(x, { x: 0, y: 330, s: 0.78, skin: 'robbie', hair: 'curls', hairCol: '#1c120e', shirt: '#2f7f86', pants: '#6d7180', shoe: '#5a3e30', t, hipY: -30, lean: 0.06, torso: 100, legL: 70, legs: [1.5, 1.48, 1.4, 1.38], arms: [0.5, 1.3, 0.6, 1.4], expr: t > 3 ? 'wonder' : 'calm', look: [1, -0.1], blink: (t % 3.4) > 3.25 }), { dir: 1, light: 'rgba(255,190,130,.25)' }) });
    const uni = uniL(E, { s: 0.72 }, -520), glow = E.layer({ z: -510, w: 900, h: 900, add: true, opacity: 0, draw: (c) => K.glow(c, 0, 0, 380, 'rgba(210,225,255,.8)') });
    E.motes({ z: [-600, 200], x: [-100, 500], y: [-300, 400], n: 50, size: 12, vy: 12, alpha: 0.9, color: '#e8f0ff', sway: 30, seed: 8 });
    return { update(t, d) { kid.redraw(t); uni.redraw(t); const ap = easeInOut(clamp((t - 1.4) / 2.2)); uni.at(150, 15); uni.mat.opacity = ap; glow.at(250, 160, 1 + 0.06 * Math.sin(t * 2), 0, ap * (0.5 + 0.2 * Math.sin(t * 2.2))); kid.at(-250, 130); },
      cam(t, d) { const u = easeInOut(t / d); return { x: lerp(-80, 80, u), y: lerp(40, -20, u), z: E0.D + 160 - 420 * u, lx: lerp(-40, 90, u), ly: 40, lz: -900, roll: lerp(0.01, -0.008, u) }; }, bloom() { return 1.1; } };
  };

  // ---------- 3. the horn ----------
  S.horn = E => {
    E.layer({ z: -3000, w: 1600, h: 2800, draw: (c, w, h) => { c.fillStyle = K.vgrad(c, -1400, 1400, [[0, '#101a3a'], [0.5, '#1d3a5a'], [1, '#2c5a6a']]); c.fillRect(-w / 2, -h / 2, w, h); const r = rng(11); for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(190,225,255,${0.06 + r() * 0.1})`; c.beginPath(); c.arc(lerp(-w / 2, w / 2, r()), lerp(-1200, 1200, r()), 40 + r() * 120, 0, TAU); c.fill(); } } });
    const st = { s: 1.15, horn: 'silver' }, uni = uniL(E, st, -400);
    const wash = E.layer({ z: 200, w: 1500, h: 2400, add: true, opacity: 0, draw: (c) => { c.fillStyle = 'rgba(255,40,30,.35)'; c.fillRect(-750, -1200, 1500, 2400); } });
    E.motes({ z: [-800, 300], x: [-500, 500], y: [-800, 800], n: 80, size: 11, vy: 14, alpha: 0.8, color: '#dfeaff', sway: 26, seed: 17 });
    return { update(t, d) { st.horn = t < 6.3 ? 'silver' : (t < 7.3 ? 'gold' : (t < 9.9 ? 'red' : 'silver')); st.lower = 0; uni.redraw(t); uni.at(-190, -80);
        wash.mat.opacity = t > 7.3 && t < 9.9 ? 0.6 * Math.sin(Math.PI * clamp((t - 7.3) / 2.6)) : 0; },
      cam(t, d) { const u = easeInOut(t / d); return { x: lerp(40, -60, u), y: lerp(-20, 40, u), z: E0.D + 80 - 520 * u, lx: lerp(0, -40, u), ly: 30, lz: -900, roll: lerp(0, -0.01, u) }; },
      bloom(t) { return 1.2 + 0.6 * (t > 6.3 && t < 9.9 ? 1 : 0); } };
  };

  // ---------- 4. the talk ----------
  S.talk = E => {
    const R = roomBase(E), st = { wheel: 0, expr: 'calm', look: [1, -0.1] }, ust = { s: 0.82, horn: 'silver', lower: 0 }, uni = uniL(E, ust), rob = robL(E, st);
    return { update(t, d) { const nz = easeInOut(clamp((t - 4.5) / 1.2)) * (1 - easeInOut(clamp((t - 8.6) / 1.2)));
        ust.lower = nz * 0.8; ust.horn = t > 5.4 && t < 8.6 ? 'gold' : 'silver'; st.expr = t < 3 ? 'calm' : (t < 4.4 ? 'wonder' : 'smile'); rob.redraw(t); uni.redraw(t); R.drapes.redraw(t);
        rob.at(310, 69); uni.at(-230, -111); },
      cam(t, d) { const u = easeInOut(t / d); return { x: lerp(60, -20, u), y: lerp(-10, 10, u), z: E0.D + 80 - 330 * u, lx: lerp(40, 0, u), ly: 60, lz: -700, roll: lerp(0.006, -0.006, u) }; }, bloom() { return 1.05; } };
  };

  // ---------- 5. the shelf ----------
  S.shelf = E => {
    E.layer({ z: -900, w: 1500, h: 2800, draw: (c, w, h) => { c.fillStyle = K.vgrad(c, -h / 2, h / 2, [[0, '#2a1f35'], [1, '#3a2830']]); c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = K.vgrad(c, 449, 1400, [[0, '#4a3226'], [1, '#22150f']]); c.fillRect(-w / 2, 449, w, 950); c.fillStyle = '#5a3a2a'; c.fillRect(-w / 2, 436, w, 14); } });
    E.layer({ z: -700, w: 900, h: 2600, y: -300, draw: (c, w, h) => { c.fillStyle = '#4a3020'; c.fillRect(-380, -1250, 760, 1500); c.fillStyle = '#2c1c14'; c.fillRect(-350, -1220, 700, 1440); const r = rng(7);
      for (let row = 0; row < 7; row++) { const y = -1200 + row * 205; let x = -340; while (x < 320) { const bw = 26 + r() * 26, bh = 120 + r() * 60, col = ['#8a3a3a', '#3a5a8a', '#6a8a4a', '#8a6a3a', '#5a3a6a', '#3a6a6a'][Math.floor(r() * 6)];
          c.fillStyle = col; c.fillRect(x, y + 190 - bh, bw, bh); c.fillStyle = 'rgba(255,230,160,.5)'; c.fillRect(x + 4, y + 190 - bh + 14, bw - 8, 5); c.fillRect(x + 4, y + 190 - 22, bw - 8, 4); x += bw + 2; }
        c.fillStyle = '#6a4630'; c.fillRect(-360, y + 190, 720, 14); } c.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 60; i++) c.fillRect(-340 + r() * 680, -1200 + r() * 1400, 3, 3); } });
    const bookGlow = E.layer({ z: -690, w: 700, h: 700, y: -690, x: 120, add: true, opacity: 0, draw: (c) => { K.glow(c, 0, 0, 300, 'rgba(255,214,120,.85)'); } });
    E.layer({ z: -690, w: 300, h: 300, y: -690, x: 120, draw: (c) => { c.fillStyle = '#6a4a2a'; c.fillRect(-26, -90, 52, 170); c.fillStyle = '#d9a23a'; c.fillRect(-26, -60, 52, 6); c.fillRect(-26, 20, 52, 6); c.beginPath(); c.arc(0, -20, 12, 0, TAU); c.fill(); } });
    E.layer({ z: -500, w: 1500, h: 500, y: 330, draw: (c, w, h) => { c.fillStyle = '#6a4630'; c.fillRect(-640, -40, 1280, 70); c.fillStyle = '#4a2f20'; c.fillRect(-620, 30, 40, 150); c.fillRect(580, 30, 40, 150); c.fillStyle = '#e9dcc0'; c.save(); c.rotate(-0.08); c.fillRect(-300, -62, 150, 22); c.restore(); c.fillStyle = '#2a2a30'; c.fillRect(300, -120, 18, 80); c.fillStyle = '#d9a23a'; c.beginPath(); c.arc(309, -126, 40, 0, TAU); c.fill(); } });
    const ust = { s: 0.7, horn: 'silver', tilt: -0.35 }, uni = uniL(E, ust, -350), st = { wheel: 0, expr: 'wonder', look: [0.3, -1] }, rob = robL(E, Object.assign(st, { s: 0.9 }));
    E.motes({ z: [-650, 200], x: [-400, 400], y: [-900, 500], n: 90, size: 8, vy: 5, alpha: 0.8, color: '#ffe8bd', sway: 18, seed: 61 });
    return { update(t, d) { uni.redraw(t); rob.redraw(t); uni.at(-270, -111); rob.at(210, 69 + 20); bookGlow.at(120, -690, 1 + 0.08 * Math.sin(t * 2.4), 0, easeInOut(clamp((t - 2.6) / 2.5)) * (0.55 + 0.3 * Math.sin(t * 2.4))); },
      cam(t, d) { const u = easeInOut(clamp(t / (d - 1.2))); return { x: lerp(0, 60, u), y: lerp(-180, 500, u), z: E0.D + 100 - 240 * u, lx: lerp(0, 90, u), ly: lerp(120, 540, u), lz: -700, roll: lerp(0.006, -0.004, u) }; }, bloom(t) { return 1.0 + 0.5 * easeInOut(clamp((t - 3) / 3)); } };
  };
})();
