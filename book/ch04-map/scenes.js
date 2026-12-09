// Part 4 — Chapter Four: The Map in the Margins. Scenes: shelf, book, map, words.
(function () {
  const K = window.KIT, C = K.chars, E0 = window.CINE, L = window.LIB, { clamp, lerp, easeOut, easeInOut, rng } = E0, TAU = Math.PI * 2;
  window.SCENES = {}; const S = window.SCENES;

  // the hand-drawn map: parchment, forest, glowing rivers, paths with symbols, and the great golden tree
  function mapDraw(c, w, h, t, o = {}) {
    const r = rng(77);
    if (o.glow) { const river0 = (pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; c.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); } c.stroke(); };
      c.lineCap = 'round'; c.strokeStyle = 'rgba(90,220,255,.85)'; c.lineWidth = 14; river0([[-w / 2 + 20, -h / 3], [-150, -h / 4], [-60, -80], [-110, 0], [-40, 150], [20, 260], [90, h / 2 - 20]]); river0([[w / 2 - 20, -h / 2 + 200], [150, -200], [90, -90], [140, 20], [60, 120]]); river0([[-w / 2 + 20, h / 4], [-200, 160], [-110, 260], [-30, 330]]); return; }
    const g = c.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, '#ecd8a6'); g.addColorStop(1, '#d6b87a');
    c.fillStyle = g; c.beginPath(); c.roundRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 18); c.fill();
    c.save(); c.clip(); K.glow(c, 0, 0, w * 0.9, 'rgba(255,255,255,0)', 'rgba(120,70,20,.45)'); c.restore();
    c.strokeStyle = 'rgba(90,55,20,.18)'; c.lineWidth = 3; [-w / 6, w / 6].forEach(x => { c.beginPath(); c.moveTo(x, -h / 2 + 20); c.lineTo(x, h / 2 - 20); c.stroke(); }); [-h / 4, 0, h / 4].forEach(y => { c.beginPath(); c.moveTo(-w / 2 + 20, y); c.lineTo(w / 2 - 20, y); c.stroke(); });
    for (let i = 0; i < 460; i++) { const x = lerp(-w / 2 + 50, w / 2 - 50, r()), y = lerp(-h / 2 + 60, h / 2 - 60, r()); if (Math.hypot(x, y * 0.7) < 150) continue; const s = 9 + r() * 11;
      c.fillStyle = r() < 0.5 ? '#4c5a40' : '#3f5246'; c.beginPath(); c.arc(x, y - s * 0.5, s * 0.62, 0, TAU); c.fill(); c.strokeStyle = '#4a3a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - s * 0.1); c.lineTo(x, y + s * 0.6); c.stroke(); }
    const river = (pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; c.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); } c.stroke(); };
    c.lineCap = 'round'; c.strokeStyle = o.glow ? 'rgba(120,230,255,.9)' : '#4aa6bd'; c.lineWidth = o.glow ? 12 : 7;
    river([[-w / 2 + 20, -h / 3], [-150, -h / 4], [-60, -80], [-110, 0], [-40, 150], [20, 260], [90, h / 2 - 20]]); river([[w / 2 - 20, -h / 2 + 200], [150, -200], [90, -90], [140, 20], [60, 120]]); river([[-w / 2 + 20, h / 4], [-200, 160], [-110, 260], [-30, 330]]);
    c.strokeStyle = 'rgba(110,70,35,.8)'; c.lineWidth = 4; c.setLineDash([14, 10]);
    const ends = [[-250, -420], [260, -380], [-270, 380], [250, 440]]; ends.forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x * 0.3, y * 0.4, 0, 0); c.stroke(); }); c.setLineDash([]);
    c.strokeStyle = '#4a2f18'; c.lineWidth = 5; c.fillStyle = 'rgba(0,0,0,0)';
    c.beginPath(); for (let a = 0; a < 12; a += 0.2) c.lineTo(-250 + Math.cos(a) * a * 3, -420 + Math.sin(a) * a * 3); c.stroke();                      // spiral
    c.beginPath(); c.moveTo(260, -330); c.bezierCurveTo(300, -380, 240, -410, 260, -450); c.bezierCurveTo(290, -410, 320, -380, 260, -330); c.stroke();    // flame
    c.beginPath(); c.ellipse(-270, 380, 40, 20, 0, 0, TAU); c.stroke(); c.beginPath(); c.arc(-270, 380, 9, 0, TAU); c.fill();                           // eye
    c.beginPath(); c.arc(250, 440, 26, 0, TAU); c.stroke(); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(250 + (i - 2) * 11, 420); c.lineTo(250 + (i - 2) * 14, 388); c.stroke(); }  // hand
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; c.strokeStyle = 'rgba(70,45,20,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 20); c.quadraticCurveTo(Math.cos(a) * 130, Math.sin(a) * 100 + 30, Math.cos(a + 0.2) * 260, Math.sin(a + 0.2) * 200 + 40); c.stroke(); }
    c.fillStyle = '#4c5a40'; c.fillRect(-14, -30, 28, 80);
    const pul = 1 + 0.04 * Math.sin(t * 2.2); [[0, -90, 90], [-70, -50, 60], [70, -50, 60], [-30, -140, 55], [40, -135, 55]].forEach(([x, y, rr], i) => { const gg = c.createRadialGradient(x - 10, y - 14, 4, x, y, rr * pul); gg.addColorStop(0, '#fff1a8'); gg.addColorStop(0.6, '#f0b93a'); gg.addColorStop(1, '#c98a1c'); c.fillStyle = gg; c.beginPath(); c.arc(x, y, rr * pul, 0, TAU); c.fill(); });
  }
  const mapLayer = (E, z, w, h) => { const base = E.layer({ z, w, h, draw: (c, ww, hh, t) => mapDraw(c, ww, hh, t) });
    const glow = E.layer({ z: z + 1, w, h, add: true, opacity: 0.55, draw: (c, ww, hh, t) => mapDraw(c, ww, hh, t, { glow: true }) });
    const gold = E.layer({ z: z + 2, w, h, add: true, opacity: 0.5, draw: (c, ww, hh, t) => { K.glow(c, 0, -90, 190 * (1 + 0.05 * Math.sin(t * 2.2)), 'rgba(255,220,110,.9)'); } });
    return { base, glow, gold, at(x, y, sc, rot, op) { [base, glow, gold].forEach(l => l.at(x, y, sc, rot)); if (op != null) { base.mat.opacity = op; glow.mat.opacity = 0.55 * op; gold.mat.opacity = 0.5 * op; } }, redraw(t) { gold.redraw(t); } }; };

  // ---------- 1. the shelf ----------
  S.shelf = E => {
    const sb = L.shelfBase(E), st = { s: 0.9, expr: 'wonder', look: [0.3, -1], reach: 0 }, ust = { s: 0.7, horn: 'silver', tilt: -0.3 }, uni = L.uniL(E, ust, -350);
    const rob = E.layer({ z: -300, w: 1000, h: 1100, draw: (c, w, h, t) => { C.lit(c, { cx: 85, cy: 60, w: 640, h: 760 }, x => C.robbieChair(x, { x: 0, y: 260, s: 0.9, flip: true, reach: st.reach, expr: st.expr, look: st.look, breath: Math.sin(t * 1.3) }), { dir: -1, light: 'rgba(255,196,120,.14)' }); } });
    const book = E.layer({ z: -290, w: 200, h: 260, draw: (c) => { c.fillStyle = '#7a4a2a'; c.fillRect(-34, -90, 68, 180); c.fillStyle = '#5a3418'; c.fillRect(-34, -90, 10, 180); c.fillStyle = 'rgba(255,214,150,.4)'; c.fillRect(-30, -70, 3, 140); } });
    E.motes({ z: [-650, 200], x: [-400, 400], y: [-900, 500], n: 90, size: 8, vy: 5, alpha: 0.8, color: '#ffe8bd', sway: 18, seed: 61 });
    return { update(t, d) { st.reach = easeInOut(clamp((t - 1.8) / 1.2)) * (1 - easeInOut(clamp((t - 5.2) / 1.4))); rob.redraw(t); uni.redraw(t); uni.at(-270, -111); rob.at(210, 89);
        const k = easeInOut(clamp((t - 3.2) / 3.4)); book.at(lerp(50, 150, k), lerp(-540, 70, k), 1, lerp(-0.2, 0.1, k), clamp((t - 2.8) / 0.4)); sb.bookGlow.at(120, -690, 1, 0, 0.35); },
      cam(t, d) { const u = easeInOut(t / d); return { x: lerp(0, 40, u), y: lerp(60, 260, Math.sin(Math.PI * u * 0.9) * 0.9), z: E0.D + 120 - 280 * u, lx: lerp(0, 60, u), ly: lerp(100, 220, u), lz: -700, roll: lerp(0.006, -0.004, u) }; }, bloom() { return 1.0; } };
  };

  // ---------- 2. the fourth book ----------
  S.book = E => {
    E.layer({ z: -1200, w: 1600, h: 2600, draw: (c, w, h) => { c.fillStyle = K.vgrad(c, -h / 2, h / 2, [[0, '#120c10'], [1, '#2a1a14']]); c.fillRect(-w / 2, -h / 2, w, h); } });
    E.layer({ z: -1100, w: 1500, h: 1500, add: true, opacity: 0.7, draw: (c) => K.glow(c, 0, 80, 620, 'rgba(255,190,110,.55)') });
    E.layer({ z: -300, w: 1500, h: 700, y: 760, draw: (c, w, h) => { c.fillStyle = K.vgrad(c, -350, 350, [[0, '#5a3a28'], [1, '#22140e']]); c.fillRect(-w / 2, -350, w, 700); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2; for (let y = -300; y < 350; y += 50) { c.beginPath(); c.moveTo(-w / 2, y); c.lineTo(w / 2, y); c.stroke(); } } });
    const stack = E.layer({ z: -400, w: 700, h: 700, draw: (c, w, h, t) => { const cols = ['#3a5a8a', '#6a8a4a', '#8a3a3a']; [0, 1, 2].forEach(i => { const k = easeOut(clamp((t - 0.3 - i * 0.9) / 0.6)), out = easeInOut(clamp((t - 1.6 - i * 0.9) / 0.6)); if (k <= 0 || out >= 1) return;
      c.save(); c.translate(lerp(-500, 0, k) + out * 520, 0); c.rotate((i - 1) * 0.05); c.fillStyle = cols[i]; c.fillRect(-120, -170, 240, 340); c.fillStyle = 'rgba(255,230,160,.5)'; c.fillRect(-100, -130, 200, 10); c.fillRect(-100, -90, 200, 10); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-120, -170, 22, 340); c.restore(); }); } });
    const leather = E.layer({ z: -380, w: 800, h: 800, draw: (c, w, h, t) => { const k = easeOut(clamp((t - 3.6) / 0.9)), open = easeInOut(clamp((t - 6.4) / 1.1)); if (k <= 0) return; c.save(); c.scale(k, k);
      const g = c.createLinearGradient(-200, -280, 200, 280); g.addColorStop(0, '#8a5a34'); g.addColorStop(1, '#5a3418'); c.fillStyle = g; c.beginPath(); c.roundRect(-210 * (1 - 0.0 * open), -290, 420, 580, 14); c.fill();
      c.strokeStyle = 'rgba(40,20,8,.6)'; c.lineWidth = 6; c.strokeRect(-186, -266, 372, 532); c.setLineDash([10, 8]); c.strokeStyle = 'rgba(230,190,120,.5)'; c.lineWidth = 3; c.strokeRect(-170, -250, 340, 500); c.setLineDash([]);
      c.fillStyle = 'rgba(255,214,150,.25)'; c.fillRect(-210, -290, 20, 580);
      if (open > 0) { c.fillStyle = '#e9dcc0'; c.beginPath(); c.moveTo(-210, -290); c.lineTo(210 * open - 210 + 420 * 0, -290 - 10 * open); c.lineTo(210 * open - 210, 290 + 10 * open); c.lineTo(-210, 290); c.closePath(); c.globalAlpha = open * 0.9; c.fill(); }
      c.restore(); } });
    const paper = E.layer({ z: -350, w: 400, h: 400, draw: (c, w, h, t) => { const k = clamp((t - 7.7) / 3.2); if (k <= 0) return; c.save(); c.fillStyle = '#e8d5a0'; c.beginPath(); c.roundRect(-60, -80, 120, 160, 6); c.fill(); c.strokeStyle = 'rgba(120,80,30,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-60, 0); c.lineTo(60, 0); c.moveTo(0, -80); c.lineTo(0, 80); c.stroke(); c.restore(); } });
    E.motes({ z: [-500, 200], x: [-400, 400], y: [-500, 600], n: 70, size: 9, vy: 6, alpha: 0.85, color: '#ffe0b0', sway: 20, seed: 33 });
    return { update(t, d) { stack.redraw(t); leather.redraw(t); paper.redraw(t); stack.at(0, -40); leather.at(0, -40);
        const k = clamp((t - 7.7) / 3.2); paper.at(lerp(30, -120, easeInOut(k)) + Math.sin(k * 9) * 30, lerp(-120, 640, k * k), 1, k * 7, k > 0 ? 1 : 0); },
      cam(t, d) { const u = easeInOut(t / d); return { x: lerp(0, -40, u), y: lerp(40, -80, u), z: E0.D + 100 - 420 * u, lx: 0, ly: lerp(30, -60, u), lz: -400, roll: lerp(-0.006, 0.01, u) }; }, bloom() { return 1.05; } };
  };

  // ---------- 3. the map ----------
  S.map = E => {
    E.layer({ z: -1200, w: 1700, h: 2800, draw: (c, w, h) => { c.fillStyle = K.vgrad(c, -h / 2, h / 2, [[0, '#0e0a10'], [1, '#2a1a14']]); c.fillRect(-w / 2, -h / 2, w, h); } });
    E.layer({ z: -1100, w: 1500, h: 1500, add: true, opacity: 0.6, draw: (c) => K.glow(c, 0, 0, 700, 'rgba(255,200,120,.5)') });
    const m = mapLayer(E, -400, 900, 1300);
    E.motes({ z: [-450, 100], x: [-400, 400], y: [-700, 700], n: 70, size: 10, vy: 8, alpha: 0.9, color: '#ffe8a8', sway: 24, seed: 71 });
    return { update(t, d) { const un = easeOut(clamp(t / 2.8)); m.redraw(t); m.at(0, 0, lerp(0.55, 1.0, un), lerp(-0.25, 0, un), un); },
      cam(t, d) { const u = easeInOut(clamp((t - 4.5) / (d - 5.5))); return { x: lerp(0, 0, u), y: lerp(-20, 160, u), z: E0.D + 160 - 640 * u, lx: 0, ly: lerp(0, 150, u), lz: -400, roll: lerp(0.01, -0.006, u) }; },
      bloom(t) { return 1.0 + 0.6 * easeInOut(clamp((t - 9) / 4)); } };
  };

  // ---------- 4. the words ----------
  S.words = E => {
    const R = L.roomBase(E), ust = { s: 0.82, horn: 'silver', lower: 0 }, uni = L.uniL(E, ust), st = { wheel: 0, expr: 'wonder', look: [0.6, -0.5] }, rob = L.robL(E, st);
    const m = mapLayer(E, -230, 900, 1300);
    const banner = E.layer({ z: -200, w: 1000, h: 300, draw: (c) => { c.fillStyle = 'rgba(236,216,166,.96)'; c.beginPath(); c.roundRect(-460, -90, 920, 180, 20); c.fill(); c.strokeStyle = '#7a5a30'; c.lineWidth = 5; c.stroke();
      c.fillStyle = '#4a2f18'; c.font = 'italic 500 50px Gar'; c.textAlign = 'center'; c.fillText('For the one who dares,', 0, -6); c.fillText('the forest reveals the truth.', 0, 54); } });
    return { update(t, d) { st.expr = t < 8 ? 'wonder' : 'smile'; ust.horn = t > 5.4 ? 'gold' : 'silver'; rob.redraw(t); uni.redraw(t); m.redraw(t); R.drapes.redraw(t);
        rob.at(310, 69); uni.at(-250, -111); m.at(40, -300, 0.5, -0.05, 1); banner.at(0, -640, 1, 0, easeInOut(clamp((t - 0.4) / 1.0))); },
      cam(t, d) { const u = easeInOut(t / d); return { x: lerp(40, -30, u), y: lerp(40, 10, u), z: E0.D + 120 - 280 * u, lx: lerp(0, -10, u), ly: lerp(100, 60, u), lz: -700, roll: lerp(0.006, -0.006, u) }; }, bloom(t) { return 1.1 + 0.4 * easeInOut(clamp((t - 5) / 2)); } };
  };
})();
