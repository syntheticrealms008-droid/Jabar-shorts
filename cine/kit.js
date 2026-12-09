// Storybook art kit for the cinematic engine: painterly silhouettes drawn with Canvas2D. Coordinates: origin = layer centre, y down.
(function () {
  const E = window.CINE, { lerp, rng } = E, K = (window.KIT = {});
  const TAU = Math.PI * 2;

  K.vgrad = (ctx, y0, y1, stops) => { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  K.glow = (ctx, x, y, r, c0, c1) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c0); g.addColorStop(1, c1 || 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); };
  // draw something blurred (depth of field) by rendering into a scratch canvas first
  K.blurred = (ctx, w, h, px, fn) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.translate(w / 2, h / 2); fn(x);
    ctx.save(); ctx.filter = `blur(${px}px)`; ctx.drawImage(c, -w / 2, -h / 2); ctx.restore();
  };

  K.ridge = (ctx, w, h, o) => {
    const r = rng(o.seed || 1), ph = [r() * TAU, r() * TAU, r() * TAU], fr = o.freq || [1.3, 3.1, 7.7], am = [o.amp, o.amp * 0.45, o.amp * 0.18], pts = [];
    for (let x = -w / 2; x <= w / 2 + 6; x += 6) { let y = o.base; for (let i = 0; i < 3; i++) y += am[i] * Math.sin((x / w) * TAU * fr[i] + ph[i]); pts.push([x, y]); }
    ctx.beginPath(); ctx.moveTo(-w / 2, h / 2); pts.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(w / 2, h / 2); ctx.closePath();
    ctx.fillStyle = K.vgrad(ctx, o.base - o.amp * 1.4, o.base + (o.depth || 500), [[0, o.top], [1, o.bot]]); ctx.fill();
    if (o.rim) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.strokeStyle = o.rim; ctx.lineWidth = o.rimW || 3; ctx.stroke(); }
    return pts;
  };

  K.pines = (ctx, o) => {
    const r = rng(o.seed || 3);
    for (let i = 0; i < o.n; i++) {
      const x = lerp(o.x0, o.x1, r()), h = lerp(o.hmin, o.hmax, r()), w = h * 0.3, y = o.y + (r() - 0.5) * (o.jit || 0);
      ctx.fillStyle = o.color; ctx.fillRect(x - w * 0.07, y - h * 0.12, w * 0.14, h * 0.14);
      for (let k = 0; k < 3; k++) { const ty = y - h + h * 0.27 * k, by = ty + h * 0.46, half = w * (0.45 + 0.3 * k); ctx.beginPath(); ctx.moveTo(x, ty); ctx.lineTo(x + half, by); ctx.lineTo(x - half, by); ctx.closePath(); ctx.fill(); }
    }
  };

  K.houses = (ctx, o) => {
    const r = rng(o.seed || 5), chim = []; let x = o.x0;
    while (x < o.x1) {
      const sc = o.sc, w = lerp(90, 170, r()) * sc, hh = lerp(80, 150, r()) * sc, rh = lerp(50, 95, r()) * sc, yb = o.base + (r() - 0.5) * (o.jit || 0) * sc;
      ctx.fillStyle = K.vgrad(ctx, yb - hh, yb, [[0, o.body[0]], [1, o.body[1]]]); ctx.fillRect(x, yb - hh, w, hh + 200);
      ctx.fillStyle = o.roof; ctx.beginPath(); ctx.moveTo(x - 9 * sc, yb - hh); ctx.lineTo(x + w / 2, yb - hh - rh); ctx.lineTo(x + w + 9 * sc, yb - hh); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = o.rim; ctx.lineWidth = 3.2 * sc; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + w / 2, yb - hh - rh); ctx.lineTo(x + w + 9 * sc, yb - hh); ctx.stroke();
      if (r() < 0.65) { const cx = x + w * lerp(0.15, 0.7, r()); ctx.fillStyle = o.roof; ctx.fillRect(cx, yb - hh - rh * 0.95, 15 * sc, rh * 0.7); chim.push([cx + 7 * sc, yb - hh - rh * 0.95]); }
      const nw = Math.max(1, Math.round(w / 52));
      for (let i = 0; i < nw; i++) { const lit = r() < o.lit, wx = x + w * (i + 0.5) / nw - 8 * sc, wy = yb - hh * 0.7;
        ctx.fillStyle = lit ? '#ffcf78' : 'rgba(25,25,55,.5)'; ctx.fillRect(wx, wy, 16 * sc, 24 * sc);
        if (lit && o.glow) { ctx.save(); ctx.shadowColor = 'rgba(255,190,90,.9)'; ctx.shadowBlur = 18 * sc; ctx.fillRect(wx, wy, 16 * sc, 24 * sc); ctx.restore(); } }
      x += w + lerp(-12, 28, r()) * sc;
    }
    return chim;
  };

  K.tower = (ctx, x, base, sc, body, roof, rim) => {
    ctx.fillStyle = body; ctx.fillRect(x - 28 * sc, base - 300 * sc, 56 * sc, 300 * sc + 200);
    ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(x - 38 * sc, base - 300 * sc); ctx.lineTo(x, base - 420 * sc); ctx.lineTo(x + 38 * sc, base - 300 * sc); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rim; ctx.lineWidth = 3 * sc; ctx.beginPath(); ctx.moveTo(x, base - 420 * sc); ctx.lineTo(x + 38 * sc, base - 300 * sc); ctx.stroke();
    ctx.fillStyle = '#ffe4a0'; ctx.beginPath(); ctx.arc(x, base - 255 * sc, 16 * sc, 0, TAU); ctx.fill();
  };

  K.mist = (ctx, w, h, o) => {
    const r = rng(o.seed || 9);
    for (let i = 0; i < o.n; i++) { const x = lerp(-w / 2, w / 2, r()), y = lerp(-h * 0.3, h * 0.3, r()), rad = lerp(o.r0, o.r1, r());
      ctx.save(); ctx.translate(x, y); ctx.scale(1, o.squash || 0.28); K.glow(ctx, 0, 0, rad, o.color, 'rgba(255,255,255,0)'); ctx.restore(); }
  };
  K.cloud = (ctx, x, y, s, c0, c1) => {
    const r = rng(Math.floor(x * 7 + y * 3) | 1);
    for (let i = 0; i < 9; i++) { const dx = (r() - 0.5) * 260 * s, dy = (r() - 0.5) * 50 * s, rad = (60 + r() * 90) * s; ctx.save(); ctx.translate(x + dx, y + dy); ctx.scale(1.5, 0.7); K.glow(ctx, 0, 0, rad, c0, c1); ctx.restore(); }
  };

  const limb = (ctx, pts, wd) => { ctx.lineWidth = wd; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); };
  // running / reaching child silhouette (faces right; o.flip mirrors). feet at (x, y).
  K.kid = (ctx, o) => {
    const s = o.s || 1, ph = o.ph || 0, lean = o.lean == null ? 0.22 : o.lean; ctx.save(); ctx.translate(o.x, o.y); ctx.scale((o.flip ? -1 : 1) * s, s);
    const body = (dx, dy, col) => {
      ctx.save(); ctx.translate(dx, dy); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineCap = ctx.lineJoin = 'round';
      const hip = [0, -80], sh = [Math.sin(lean) * 52, -80 - Math.cos(lean) * 52];
      limb(ctx, [hip, sh], 27);
      ctx.beginPath(); ctx.arc(sh[0] + 9, sh[1] - 22, 16, 0, TAU); ctx.fill();
      if (o.hair) { ctx.beginPath(); ctx.arc(sh[0] + 5, sh[1] - 30, 14, Math.PI, TAU); ctx.fill(); }
      const leg = p => { const a = 0.95 * Math.sin(p), b = a - (0.55 + 0.55 * Math.sin(p + 1.1)); const k = [Math.sin(a) * 40, hip[1] + Math.cos(a) * 40], f = [k[0] + Math.sin(b) * 42, k[1] + Math.cos(b) * 42]; limb(ctx, [hip, k, f], 13); };
      leg(ph); leg(ph + Math.PI);
      const arm = (a1, a2) => { const e = [sh[0] + Math.cos(a1) * 30, sh[1] + Math.sin(a1) * 30], hd = [e[0] + Math.cos(a2) * 30, e[1] + Math.sin(a2) * 30]; limb(ctx, [sh, e, hd], 10); };
      if (o.pose === 'hawk') { const f = Math.sin(ph) * 0.22; arm(Math.PI + 0.85 + f, Math.PI + 0.55 + f); arm(Math.PI + 0.45 - f, Math.PI + 0.2 - f); }
      else if (o.pose === 'climb') { arm(-1.9 + Math.sin(ph) * 0.4, -1.4); arm(-1.2 - Math.sin(ph) * 0.4, -1.5); }
      else { arm(1.2 + Math.sin(ph) * 0.9, 0.2); arm(1.2 - Math.sin(ph) * 0.9, 0.2); }
      ctx.restore();
    };
    if (o.rim) body(3, -3, o.rim); body(0, 0, o.col); ctx.restore();
  };

  K.hawk = (ctx, o) => {
    const s = o.s || 1, f = o.flap || 0; ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    const draw = (dx, dy, col) => { ctx.save(); ctx.translate(dx, dy); ctx.fillStyle = col;
      [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 8, -6);
        ctx.bezierCurveTo(sd * 70, -52 - 62 * f, sd * 160, -70 - 70 * f, sd * 245, -24 - 46 * f);          // leading edge to the wing tip
        for (let k = 0; k < 6; k++) { const x0 = 245 - k * 40, y0 = 16 - 38 * f * (1 - k / 6) + k * 7, x1 = x0 - 40, y1 = 16 - 38 * f * (1 - (k + 1) / 6) + (k + 1) * 7;
          ctx.quadraticCurveTo(sd * (x0 - 12), y0 + 26, sd * x1, Math.min(y1, 30)); }
        ctx.lineTo(sd * 8, 26); ctx.closePath(); ctx.fill(); });
      ctx.beginPath(); ctx.ellipse(0, 14, 17, 44, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, -32, 12, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-14, 52); ctx.lineTo(0, 100); ctx.lineTo(14, 52); ctx.closePath(); ctx.fill(); ctx.restore(); };
    if (o.rim) draw(2, -3, o.rim); draw(0, 0, o.col); ctx.restore();
  };

  // Robbie from behind (3/4 back view), backlit by the window. Origin = centre of the head. Facing away from camera.
  K.robbie = (ctx, o) => {
    const s = o.s || 1, br = o.breath || 0; ctx.save(); ctx.translate(o.x, o.y + br * 3); ctx.scale(s * (o.sx || 1), s); ctx.rotate(o.rot || 0);
    const dark = '#17101f', shirt = '#232142';
    ctx.shadowColor = 'rgba(255,196,110,.95)'; ctx.shadowBlur = 26;
    // chair back + push handles + wheels (seen from behind: thin ellipses)
    ctx.fillStyle = '#120c1a'; ctx.strokeStyle = '#120c1a'; ctx.lineCap = 'round';
    [-1, 1].forEach(sd => { ctx.beginPath(); ctx.ellipse(sd * 205, 330, 30, 215, 0, 0, TAU); ctx.lineWidth = 12; ctx.stroke(); ctx.beginPath(); ctx.ellipse(sd * 205, 330, 24, 190, 0, 0, TAU); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(120,110,160,.55)'; ctx.stroke(); ctx.strokeStyle = '#120c1a';
      ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(sd * 108, 330); ctx.lineTo(sd * 112, 85); ctx.stroke(); ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(sd * 112, 92); ctx.lineTo(sd * 150, 100); ctx.stroke(); });
    ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(-110, 220); ctx.lineTo(110, 220); ctx.stroke();
    // torso (shirt): sloped shoulders, tapering down
    ctx.fillStyle = shirt; ctx.beginPath(); ctx.moveTo(-84, 640); ctx.lineTo(-92, 260); ctx.quadraticCurveTo(-104, 168, -66, 128); ctx.quadraticCurveTo(-40, 104, -30, 96); ctx.lineTo(30, 96);
    ctx.quadraticCurveTo(40, 104, 66, 128); ctx.quadraticCurveTo(104, 168, 92, 260); ctx.lineTo(84, 640); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,190,110,.12)'; ctx.fillRect(-48, 100, 96, 5); ctx.shadowBlur = 26;
    // right arm propped forward on the sill (elbow showing at the right shoulder)
    ctx.strokeStyle = shirt; ctx.lineWidth = 50; ctx.beginPath(); ctx.moveTo(80, 160); ctx.quadraticCurveTo(138, 196, 124, 262); ctx.stroke();
    // neck, head, ears, curls
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-34, 40); ctx.lineTo(34, 40); ctx.lineTo(38, 104); ctx.lineTo(-38, 104); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -6, 66, 72, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(-68, 4, 15, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(70, 4, 15, 0, TAU); ctx.fill();
    const r = rng(11); for (let i = 0; i < 34; i++) { const a = Math.PI * (1.0 + r() * 1.08) + 0.0, rad = 62 + r() * 12; ctx.beginPath(); ctx.arc(Math.cos(a) * rad, -6 + Math.sin(a) * (rad + 8), 12 + r() * 11, 0, TAU); ctx.fill(); }
    // nose/cheek hint on the right edge (head turned slightly toward the window)
    ctx.beginPath(); ctx.ellipse(62, 6, 11, 18, 0, 0, TAU); ctx.fill();
    ctx.restore();
  };
})();
