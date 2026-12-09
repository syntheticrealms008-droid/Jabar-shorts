// Illustrated storybook characters (faces, colour, shading, outline) for the cinematic engine. Drawn live with Canvas2D as jointed puppets.
// Angles are measured from "straight down", positive = swinging toward the direction the character faces (right; use flip to mirror).
(function () {
  const K = window.KIT, E = window.CINE, TAU = Math.PI * 2, { rng } = E;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
  const C = K.chars = { skin: { robbie: ['#b87348', '#8f5434'], tomas: ['#e7b48c', '#c98f66'], mariah: ['#d49a68', '#b17748'], kid2: ['#8d5a3b', '#6c4128'], kid3: ['#f1c9a4', '#d6a37c'] } };
  const tmpCache = {}; const tmp = (w, h) => { const k = w + 'x' + h; if (!tmpCache[k]) { const c = document.createElement('canvas'); c.width = w; c.height = h; tmpCache[k] = c; } const c = tmpCache[k]; c.getContext('2d').clearRect(0, 0, w, h); return c; };

  // draw fn on an offscreen canvas, add scene lighting (warm light from one side, cool shade on the other) + a dark outline, then composite
  C.lit = (ctx, box, fn, o = {}) => {
    const w = box.w, h = box.h, a = tmp(w, h), x = a.getContext('2d'); x.save(); x.translate(w / 2 - box.cx, h / 2 - box.cy); fn(x); x.restore();
    x.globalCompositeOperation = 'source-atop';
    const dir = o.dir || 1, g = x.createLinearGradient(w / 2 - dir * w * 0.5, 0, w / 2 + dir * w * 0.5, 0);
    g.addColorStop(0, o.shade || 'rgba(40,24,80,.34)'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, o.light || 'rgba(255,196,120,.30)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const gv = x.createLinearGradient(0, 0, 0, h); gv.addColorStop(0, o.top || 'rgba(255,230,180,.12)'); gv.addColorStop(1, 'rgba(30,20,60,.18)'); x.fillStyle = gv; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'source-over';
    const ow = o.outline == null ? 3.2 : o.outline;
    // outline: stamp the sprite around itself, tint it dark, draw it first
    const ol = document.createElement('canvas'); ol.width = w; ol.height = h; const ox = ol.getContext('2d');
    if (ow > 0) { for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; ox.drawImage(a, Math.cos(an) * ow, Math.sin(an) * ow); } ox.globalCompositeOperation = 'source-in'; ox.fillStyle = o.line || 'rgba(34,20,44,.92)'; ox.fillRect(0, 0, w, h); ctx.drawImage(ol, box.cx - w / 2, box.cy - h / 2); }
    ctx.drawImage(a, box.cx - w / 2, box.cy - h / 2);
  };

  const P = (x, y, a, l) => [x + Math.sin(a) * l, y + Math.cos(a) * l];
  const cap = (ctx, p, q, w, col, hi) => {
    ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
    if (hi) { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; let nx = -dy / l, ny = dx / l; if (nx * -0.5 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
      ctx.strokeStyle = hi; ctx.lineWidth = w * 0.3; ctx.beginPath(); ctx.moveTo(p[0] + nx * w * 0.2, p[1] + ny * w * 0.2); ctx.lineTo(q[0] + nx * w * 0.2, q[1] + ny * w * 0.2); ctx.stroke(); }
  };
  const ell = (ctx, x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fill(); };

  C.hair = (ctx, hx, hy, r, style, col, t = 0, pass, op = {}) => {
    const hi = mix(col, '#ffffff', 0.18); ctx.fillStyle = col;
    if (pass === 'front') {                                                // forehead fringe only, drawn over the face (never covers the eyes)
      ctx.save(); ctx.beginPath(); ctx.rect(hx - r * 1.4, hy - r * 1.5, r * 2.8, r * 0.95); ctx.clip();
      ctx.beginPath(); ctx.arc(hx - 2, hy - 6, r * 1.0, 0, TAU); ctx.fill();
      if (style === 'curls') { const q = rng(33); for (let i = 0; i < 9; i++) { const a = Math.PI * (1.15 + q() * 0.75); ell(ctx, hx + Math.cos(a) * r * 0.9, hy + Math.sin(a) * r * 0.95, 13 + q() * 7, 13 + q() * 7, i % 3 ? col : hi); } }
      if (style === 'scarf') { ctx.fillStyle = op.scarfCol || '#f1c232'; ctx.beginPath(); ctx.arc(hx - 2, hy - 6, r * 1.02, 0, TAU); ctx.fill(); }
      ctx.restore(); return;
    }
    if (style === 'curls') { const q = rng(21); for (let i = 0; i < 34; i++) { const a = Math.PI * (0.92 + q() * 1.15), rd = r * (0.78 + q() * 0.34); ell(ctx, hx + Math.cos(a) * rd, hy + Math.sin(a) * rd * 0.98, 12 + q() * 10, 12 + q() * 10, i % 5 ? col : hi); }
      ctx.beginPath(); ctx.arc(hx - 2, hy - 6, r * 0.98, Math.PI * 1.0, Math.PI * 1.98); ctx.fill(); }
    else if (style === 'short') { ctx.beginPath(); ctx.arc(hx - 2, hy - 4, r * 1.02, Math.PI * 0.98, Math.PI * 2.02); ctx.fill(); ell(ctx, hx + 14, hy - r * 0.92, 24, 14, col, -0.3); }
    else if (style === 'pigtails') { ctx.beginPath(); ctx.arc(hx - 2, hy - 4, r * 1.04, Math.PI * 0.9, Math.PI * 2.0); ctx.fill(); [-1, 1].forEach(sd => { const sw = Math.sin(t * 3 + sd) * 4; ctx.beginPath(); ctx.ellipse(hx - r * 0.7 + sd * r * 0.5, hy + r * 0.45 + sw, 13, r * 0.7, 0.2 * sd, 0, TAU); ctx.fill(); ell(ctx, hx - r * 0.7 + sd * r * 0.5, hy - r * 0.05, 9, 9, '#e0584a'); }); }
    else if (style === 'scarf') { const q = rng(8); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(hx - r * 0.7, hy - r * 0.2); ctx.bezierCurveTo(hx - r * 1.5, hy, hx - r * 1.3, hy + r * 1.4, hx - r * 0.9, hy + r * 1.6); ctx.lineTo(hx - r * 0.5, hy + r * 1.2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = op.scarfCol || '#f1c232'; ctx.beginPath(); ctx.arc(hx - 2, hy - 4, r * 1.04, Math.PI * 0.92, Math.PI * 2.0); ctx.fill(); ell(ctx, hx - r * 0.95, hy - r * 0.5, 17, 11, op.scarfCol || '#f1c232', 0.6); ell(ctx, hx - r * 1.12, hy - r * 0.2, 12, 8, op.scarfCol || '#f1c232', 1.2); }
    else if (style === 'ponytail') { ctx.beginPath(); ctx.arc(hx - 2, hy - 4, r * 1.04, Math.PI * 0.9, Math.PI * 2.0); ctx.fill(); const sw = Math.sin(t * 9) * 10; ctx.beginPath(); ctx.moveTo(hx - r * 0.8, hy - r * 0.5); ctx.bezierCurveTo(hx - r * 1.9, hy - r * 0.8 + sw, hx - r * 1.9, hy + r * 0.9 + sw, hx - r * 1.1, hy + r * 1.1 + sw); ctx.bezierCurveTo(hx - r * 1.2, hy + r * 0.3, hx - r * 1.1, hy - r * 0.1, hx - r * 0.7, hy - r * 0.2); ctx.fill(); ell(ctx, hx - r * 0.85, hy - r * 0.55, 8, 8, '#e0584a'); }
  };

  // 3/4 face looking right
  C.face = (ctx, hx, hy, r, o) => {
    const [sk, sk2] = o.skin; const g = ctx.createRadialGradient(hx - r * 0.3, hy - r * 0.4, r * 0.1, hx, hy, r * 1.1); g.addColorStop(0, mix(sk, '#ffffff', 0.12)); g.addColorStop(1, sk2);
    ell(ctx, hx - r * 0.6, hy + r * 0.1, r * 0.2, r * 0.26, sk2); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, r, 0, TAU); ctx.fill();
    ell(ctx, hx + r * 0.98, hy + r * 0.18, r * 0.14, r * 0.15, sk);                                              // nose
    const lx = (o.look || [0.6, 0])[0], ly = (o.look || [0.6, 0])[1];
    [[0.12, 1.0], [0.62, 0.86]].forEach(([ex, sc]) => { const x = hx + r * ex, y = hy - r * 0.08;
      ell(ctx, x, y, r * 0.2 * sc, r * (o.blink ? 0.03 : 0.25) * sc, '#fffaf0'); if (!o.blink) { ell(ctx, x + lx * r * 0.07, y + ly * r * 0.08, r * 0.12 * sc, r * 0.15 * sc, '#2a160f'); ell(ctx, x + lx * r * 0.07 + 3, y - 4, 2.6, 2.6, '#ffffff'); }
      ctx.strokeStyle = '#2a160f'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - r * 0.2 * sc, y - r * 0.34 * sc - (o.brow || 0)); ctx.quadraticCurveTo(x, y - r * 0.46 * sc - (o.brow || 0) * 1.4, x + r * 0.2 * sc, y - r * 0.34 * sc); ctx.stroke(); });
    ell(ctx, hx + r * 0.46, hy + r * 0.42, r * 0.17, r * 0.1, 'rgba(255,110,110,.35)');
    if (o.flour) { ctx.fillStyle = 'rgba(255,250,240,.85)'; ctx.beginPath(); ctx.arc(hx + r * 0.44, hy + r * 0.34, r * 0.24, 0.7, 4.0); ctx.fill(); }                               // cheek
    ctx.strokeStyle = '#4a1f1a'; ctx.lineWidth = 3.4; ctx.beginPath(); const mx = hx + r * 0.5, my = hy + r * 0.56;
    if (o.expr === 'grin') { ctx.moveTo(mx - r * 0.3, my - 4); ctx.quadraticCurveTo(mx, my + r * 0.34, mx + r * 0.32, my - 6); ctx.stroke(); ctx.fillStyle = '#5a1f22'; ctx.beginPath(); ctx.moveTo(mx - r * 0.3, my - 4); ctx.quadraticCurveTo(mx, my + r * 0.34, mx + r * 0.32, my - 6); ctx.fill(); }
    else if (o.expr === 'wonder') { ell(ctx, mx, my + 2, r * 0.1, r * 0.14, '#5a1f22'); }
    else if (o.expr === 'calm') { ctx.moveTo(mx - r * 0.22, my); ctx.quadraticCurveTo(mx, my + r * 0.1, mx + r * 0.22, my - 2); ctx.stroke(); }
    else { ctx.moveTo(mx - r * 0.26, my - 2); ctx.quadraticCurveTo(mx, my + r * 0.2, mx + r * 0.28, my - 4); ctx.stroke(); }
  };

  // standing / running / climbing / flying child. Origin = ground under the hips; faces right.
  C.person = (ctx, o) => {
    const s = o.s || 1; ctx.save(); ctx.translate(o.x, o.y); ctx.scale((o.flip ? -1 : 1) * s, s); ctx.rotate(o.rot || 0);
    const sk = C.skin[o.skin || 'tomas'], hipY = (o.hipY != null ? o.hipY : -150) + (o.bob || 0), lean = o.lean == null ? 0.18 : o.lean, hip = [0, hipY];
    const T = o.torso || 108, HR = o.hr || 46, L1 = o.legL || 74, sh = [Math.sin(lean) * T, hipY - Math.cos(lean) * T], neck = [sh[0] + Math.sin(lean) * 14 + 4, sh[1] - 20], hd = [neck[0] + 8, neck[1] - (HR + 6)];
    const shirt = o.shirt || '#d8574a', shirt2 = mix(shirt, '#000000', 0.22), pants = o.pants || '#3c5a8a', pants2 = mix(pants, '#000000', 0.25), shoe = o.shoe || '#5a3a2a';
    const leg = (a, b, far) => { const k = P(hip[0], hip[1], a, L1), f = P(k[0], k[1], b, L1 - 2), col = far ? pants2 : pants;
      cap(ctx, hip, k, 36, col, far ? null : mix(pants, '#ffffff', 0.2)); cap(ctx, k, f, 28, col, far ? null : mix(pants, '#ffffff', 0.2));
      ctx.save(); ctx.translate(f[0], f[1]); ctx.rotate(b * 0.5 + 0.2); ell(ctx, 16, 6, 28, 15, far ? mix(shoe, '#000000', 0.2) : shoe); ell(ctx, 22, -1, 14, 7, 'rgba(255,255,255,.22)'); ctx.restore(); };
    const arm = (a, b, far) => { const e = P(sh[0], sh[1], a, 62), h = P(e[0], e[1], b, 58), col = far ? shirt2 : shirt;
      cap(ctx, sh, e, 28, col, far ? null : mix(shirt, '#ffffff', 0.2)); cap(ctx, e, h, 22, far ? sk[1] : sk[0], null); ell(ctx, h[0], h[1], 13, 13, far ? sk[1] : sk[0]); };
    const lg = o.legs || [0.1, 0.1, -0.1, -0.2], ar = o.arms || [0.4, 1.0, -0.4, 0.6];
    arm(ar[0], ar[1], true); leg(lg[2], lg[3], true);
    const TW = o.torsoW || 84; cap(ctx, [hip[0], hip[1] + 8], sh, TW, shirt, mix(shirt, '#ffffff', 0.18)); if (!o.dress) cap(ctx, [hip[0], hip[1] + 8], [hip[0] + (sh[0] - hip[0]) * 0.28, hip[1] + (sh[1] - hip[1]) * 0.28], TW - 2, pants);
    else { ctx.fillStyle = shirt; ctx.beginPath(); ctx.moveTo(hip[0] - TW * 0.5, hip[1] - 20); ctx.lineTo(hip[0] - TW * 0.78, hip[1] + 74); ctx.lineTo(hip[0] + TW * 0.78, hip[1] + 74); ctx.lineTo(hip[0] + TW * 0.5, hip[1] - 20); ctx.closePath(); ctx.fill(); }
    leg(lg[0], lg[1], false);
    cap(ctx, [sh[0], sh[1] + 4], [neck[0], neck[1] + 6], 26, sk[1], null);
    if (o.beard) ell(ctx, hd[0] + HR * 0.34, hd[1] + HR * 0.78, HR * 0.7, HR * 0.42, o.beard);
    C.hair(ctx, hd[0], hd[1], HR, o.hair || 'short', o.hairCol || '#4a2c1c', o.t || 0, null, o); C.face(ctx, hd[0], hd[1], HR, { skin: sk, expr: o.expr || 'grin', look: o.look, blink: o.blink, brow: o.brow, flour: o.flour });
    if (o.hair === 'curls' || o.hair === 'scarf') C.hair(ctx, hd[0], hd[1], HR, o.hair, o.hairCol || '#1c120e', 0, 'front', o);
    arm(ar[2], ar[3], false); ctx.restore();
  };
  C.run = (p, amp = 1) => { const a = 0.95 * Math.sin(p) * amp, b = -a, bend = q => -(0.35 + 0.95 * Math.max(0, Math.sin(q + 1.3)));
    return { legs: [a, a + bend(p), b, b + bend(p + Math.PI)], arms: [-b * 0.9, -b * 0.9 + 1.2, -a * 0.9, -a * 0.9 + 1.2] }; };

  // Robbie in his wheelchair, in profile, elbow propped on the sill, chin in palm. Origin = rear-wheel axle; faces right.
  C.robbieChair = (ctx, o) => {
    const s = o.s || 1, sk = C.skin.robbie; ctx.save(); ctx.translate(o.x, o.y); ctx.scale((o.flip ? -1 : 1) * s, s); ctx.rotate(o.rot || 0);
    const R = 120, wheelA = o.wheel || 0, steel = '#9aa3b5', frame = '#3a4468';
    const shirt = '#2f7f86', shirt2 = '#246a70', pants = '#6d7180', pants2 = '#555867';
    // chair frame, seat, caster (behind the rider)
    cap(ctx, [-72, -16], [182, -16], 14, frame, 'rgba(255,255,255,.2)'); cap(ctx, [-72, -16], [-98, -196], 13, frame, 'rgba(255,255,255,.2)'); cap(ctx, [-98, -196], [-134, -204], 13, '#23283f', null);
    cap(ctx, [182, -16], [206, 52], 12, frame, null); cap(ctx, [206, 52], [226, 70], 12, frame, null); cap(ctx, [182, -14], [240, 56], 10, frame, null); ell(ctx, 258, 66, 34, 8, '#23283f');
    ctx.fillStyle = '#2b3a52'; ctx.beginPath(); ctx.roundRect(-96, -186, 22, 160, 8); ctx.fill();
    ctx.fillStyle = '#34506c'; ctx.beginPath(); ctx.roundRect(-76, -40, 252, 26, 12); ctx.fill();
    // caster wheel
    ctx.strokeStyle = '#2b2b38'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(214, 88, 30, 0, TAU); ctx.stroke(); ell(ctx, 214, 88, 8, 8, steel); cap(ctx, [206, 52], [214, 88], 8, frame, null);
    // Robbie: legs
    const hip = [-8, -58], knee = [158, -62], ankle = [214, 52];
    cap(ctx, hip, knee, 38, pants2, null); cap(ctx, knee, ankle, 28, pants2, null); ell(ctx, 232, 62, 30, 15, '#4a3328');
    cap(ctx, hip, [knee[0] - 6, knee[1] + 4], 40, pants, mix(pants, '#ffffff', 0.2)); cap(ctx, [knee[0] - 6, knee[1] + 4], [ankle[0] - 8, ankle[1]], 30, pants, mix(pants, '#ffffff', 0.2)); ell(ctx, 226, 64, 32, 16, '#5a3e30'); ell(ctx, 236, 58, 15, 6, 'rgba(255,255,255,.25)');
    // torso, neck, head
    const br = (o.breath || 0) * 2.5, sh = [10, -208 + br], neck = [24, -236 + br], hd = [36, -296 + br];
    cap(ctx, [hip[0], hip[1] + 6], sh, 90, shirt, mix(shirt, '#ffffff', 0.2)); cap(ctx, [hip[0] + 4, hip[1] - 2], [hip[0] + 6, hip[1] - 22], 88, '#4a4f60', null);
    cap(ctx, [sh[0], sh[1]], [neck[0], neck[1] + 6], 28, sk[1], null);
    // far arm tucked in the lap, near arm up on the sill with the hand under the chin
    cap(ctx, [sh[0] + 8, sh[1] + 20], [90, -108], 26, shirt2, null); ell(ctx, 98, -100, 13, 13, sk[1]);
    C.hair(ctx, hd[0], hd[1], 52, 'curls', '#1c120e'); C.face(ctx, hd[0], hd[1], 52, { skin: sk, expr: o.expr || 'calm', look: o.look || [1, -0.1], blink: o.blink, brow: o.brow || 0 });
    C.hair(ctx, hd[0], hd[1], 52, 'curls', '#1c120e', 0, 'front');
    const tb = !!o.table, rc = o.reach || 0, el = tb ? [112, -128] : [92 + 8 * rc, -142 - 120 * rc], wr = tb ? [196, -122] : [64 + 70 * rc, -232 + br - 150 * rc];
    cap(ctx, [sh[0] + 6, sh[1] + 12], el, 30, shirt, mix(shirt, '#ffffff', 0.2)); cap(ctx, el, wr, 25, shirt, mix(shirt, '#ffffff', 0.2)); ell(ctx, wr[0] + (tb ? 8 : -6), wr[1] + (tb ? 0 : -10), 15, 14, sk[0]);
    // big rear wheel in front of the hip: tyre, push rim, spokes
    ctx.save(); ctx.translate(0, 0); ctx.strokeStyle = '#26262f'; ctx.lineWidth = 15; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, R + 3, -2.5, -1.0); ctx.stroke();
    ctx.strokeStyle = steel; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, R - 18, 0, TAU); ctx.stroke();
    ctx.lineWidth = 2.6; for (let i = 0; i < 14; i++) { const a = wheelA + i / 14 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 18); ctx.lineTo(Math.cos(a) * (R - 18), Math.sin(a) * (R - 18)); ctx.stroke(); }
    const hg = ctx.createRadialGradient(-4, -4, 2, 0, 0, 20); hg.addColorStop(0, '#e8ecf5'); hg.addColorStop(1, '#6a7388'); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, 18, 0, TAU); ctx.fill(); ctx.restore();
    ctx.restore();
  };

  C.doll = (ctx, o) => { const s = o.s || 1; ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    ctx.fillStyle = '#4a79b8'; ctx.beginPath(); ctx.roundRect(-22, -70, 44, 70, 10); ctx.fill(); ctx.fillStyle = '#e7c9a0'; ctx.beginPath(); ctx.arc(0, -96, 26, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 22, -104); ctx.quadraticCurveTo(sd * 34, -80, sd * 28, -52); ctx.stroke(); });
    ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.arc(0, -104, 26, Math.PI, TAU); ctx.fill(); ell(ctx, -9, -94, 4.6, 4.6, '#1a1008'); ell(ctx, 9, -94, 4.6, 4.6, '#1a1008');
    ctx.strokeStyle = '#8a3a30'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, -84, 8, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.restore(); };

  // Sparkle the unicorn (faces right). Origin = ground under the body centre. o.horn: 'silver' | 'gold' | 'red'; o.lower 0..1 lowers the head (nuzzle); o.walk swings the legs.
  C.unicorn = (ctx, o) => {
    const s = o.s || 1, t = o.t || 0, lw = o.lower || 0, hornC = { silver: ['#dfeaff', 'rgba(190,215,255,.85)'], gold: ['#ffe08a', 'rgba(255,205,90,.9)'], red: ['#ff7a66', 'rgba(255,60,40,.9)'] }[o.horn || 'silver'];
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale((o.flip ? -1 : 1) * s, s); ctx.rotate(o.rot || 0);
    const coat = '#eef2fa', shade = '#a9b7d8', mane = '#bccaf0', maneHi = '#f3f7ff', sw = Math.sin(t * 1.6), sw2 = Math.sin(t * 1.3 + 1.2), wk = o.walk ? Math.sin(t * o.walk * Math.PI * 2) : 0;
    const head = [250 + 60 * lw, -560 + 190 * lw], base = [170, -430];
    const leg = (x, far, ph) => { const a = wk * 0.4 * ph, kx = x + Math.sin(a) * 40, fx = kx + Math.sin(a * 0.4) * 20; cap(ctx, [x, -260], [kx, -140], 36, far ? shade : coat, far ? null : '#ffffff'); cap(ctx, [kx, -140], [fx, -22], 26, far ? shade : coat, far ? null : '#ffffff'); ell(ctx, fx + 3, -12, 22, 14, far ? '#9aa6bf' : '#c8b27a'); };
    leg(-120, true, -1); leg(130, true, 1);
    // tail (flowing silver strands)
    for (let i = 0; i < 3; i++) { ctx.fillStyle = i % 2 ? maneHi : mane; ctx.beginPath(); ctx.moveTo(-170, -330 + i * 8); ctx.bezierCurveTo(-270 - sw * 20, -330 + i * 20, -300 + sw * 30, -150 + i * 30, -250 + sw2 * 40, -50 - i * 10); ctx.bezierCurveTo(-220, -170, -210, -260, -165, -300 + i * 10); ctx.fill(); }
    // body
    const bg = ctx.createLinearGradient(0, -420, 0, -200); bg.addColorStop(0, coat); bg.addColorStop(1, shade); ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, -310, 200, 100, 0, 0, TAU); ctx.fill();
    ell(ctx, 40, -350, 120, 40, 'rgba(255,255,255,.55)');
    leg(-95, false, 1); leg(150, false, -1);
    // neck
    ctx.fillStyle = coat; ctx.beginPath(); ctx.moveTo(110, -380); ctx.quadraticCurveTo(120 + 60 * lw, -520 + 120 * lw, head[0] - 40, head[1] - 20); ctx.lineTo(head[0] + 40, head[1] + 40); ctx.quadraticCurveTo(210 + 40 * lw, -440 + 60 * lw, 230, -330); ctx.closePath(); ctx.fill();
    // mane
    for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? maneHi : mane; const off = i * 22; ctx.beginPath(); ctx.moveTo(head[0] - 50 - off * 0.3, head[1] - 30); ctx.bezierCurveTo(150 - off + sw * 14, -540 + 80 * lw, 60 - off + sw2 * 20, -450 + 30 * lw, 40 - off, -330); ctx.bezierCurveTo(100 - off, -360, 130 - off, -450, head[0] - 20 - off * 0.3, head[1] + 30); ctx.fill(); }
    // head
    ctx.save(); ctx.translate(head[0], head[1]); ctx.rotate(0.35 + 0.5 * lw + (o.tilt || 0));
    ctx.fillStyle = coat; ctx.beginPath(); ctx.ellipse(0, 0, 78, 50, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(70, 22, 54, 34, 0.1, 0, TAU); ctx.fill();
    ell(ctx, 108, 30, 5, 7, '#aab3c8'); ell(ctx, 60, 34, 30, 8, 'rgba(255,170,190,.35)', 0.1);
    ctx.fillStyle = shade; ctx.beginPath(); ctx.moveTo(-30, -36); ctx.lineTo(-52, -92); ctx.lineTo(-4, -50); ctx.closePath(); ctx.fill(); ctx.fillStyle = coat; ctx.beginPath(); ctx.moveTo(-12, -42); ctx.lineTo(-30, -96); ctx.lineTo(14, -50); ctx.closePath(); ctx.fill();
    const lx = (o.look || [0.7, 0])[0], ly = (o.look || [0.7, 0])[1];
    ell(ctx, 28, -6, 17, o.blink ? 2 : 17, '#fbfdff'); if (!o.blink) { const g = ctx.createRadialGradient(28 + lx * 3, -6 + ly * 3, 1, 28 + lx * 3, -6 + ly * 3, 12); g.addColorStop(0, '#2a3550'); g.addColorStop(0.55, '#9fb4d8'); g.addColorStop(1, '#6c80a8'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(28 + lx * 3, -6 + ly * 3, 12, 0, TAU); ctx.fill(); ell(ctx, 24 + lx * 3, -12 + ly * 3, 3.4, 3.4, '#ffffff'); }
    // horn with glow
    const hb = [42, -38]; const hg = ctx.createRadialGradient(hb[0] + 40, hb[1] - 90, 4, hb[0] + 40, hb[1] - 90, 130); hg.addColorStop(0, hornC[1]); hg.addColorStop(1, 'rgba(255,255,255,0)');
    if (!o.noGlow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = hg; ctx.fillRect(hb[0] - 120, hb[1] - 240, 320, 320); ctx.restore(); }
    const hgr = ctx.createLinearGradient(hb[0], hb[1], hb[0] + 80, hb[1] - 170); hgr.addColorStop(0, '#f1ead8'); hgr.addColorStop(0.55, '#fff6df'); hgr.addColorStop(1, hornC[0]);
    ctx.fillStyle = hgr; ctx.beginPath(); ctx.moveTo(hb[0] - 12, hb[1] + 6); ctx.lineTo(hb[0] + 84, hb[1] - 176); ctx.lineTo(hb[0] + 22, hb[1] + 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(190,170,120,.6)'; ctx.lineWidth = 3; for (let i = 1; i < 6; i++) { const k = i / 6; ctx.beginPath(); ctx.moveTo(hb[0] - 12 + 96 * k - 8, hb[1] + 6 - 182 * k + 4); ctx.lineTo(hb[0] + 22 + 62 * k + 6, hb[1] + 2 - 178 * k - 2); ctx.stroke(); }
    ctx.restore(); ctx.restore();
  };

  // horn glow only (drawn straight onto the layer after the lit unicorn, so it gets no outline)
  C.unicornGlow = (ctx, o) => {
    const s = o.s || 1, lw = o.lower || 0, hornC = { silver: 'rgba(190,215,255,.85)', gold: 'rgba(255,205,90,.9)', red: 'rgba(255,60,40,.9)' }[o.horn || 'silver'];
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale((o.flip ? -1 : 1) * s, s); ctx.rotate(o.rot || 0); ctx.translate(250 + 60 * lw, -560 + 190 * lw); ctx.rotate(0.35 + 0.5 * lw + (o.tilt || 0));
    const hb = [42, -38], pulse = 1 + 0.06 * Math.sin((o.t || 0) * 2.4), g = ctx.createRadialGradient(hb[0] + 40, hb[1] - 90, 4, hb[0] + 40, hb[1] - 90, 140 * pulse); g.addColorStop(0, hornC); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(hb[0] - 140, hb[1] - 260, 360, 360); ctx.restore();
  };

  // coloured hawk (front/below view), wings flapping
  C.hawk = (ctx, o) => {
    const s = o.s || 1, f = o.flap || 0; ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    const dark = '#5a3b28', mid = '#8a6040', light = '#c79a6a', cream = '#f0dcc0';
    [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 10, -8); ctx.bezierCurveTo(sd * 70, -52 - 62 * f, sd * 160, -70 - 70 * f, sd * 250, -26 - 46 * f);
      for (let k = 0; k < 6; k++) { const x0 = 250 - k * 40, y0 = 16 - 38 * f * (1 - k / 6) + k * 7, x1 = x0 - 40, y1 = 16 - 38 * f * (1 - (k + 1) / 6) + (k + 1) * 7; ctx.quadraticCurveTo(sd * (x0 - 12), y0 + 28, sd * x1, Math.min(y1, 32)); }
      ctx.lineTo(sd * 10, 28); ctx.closePath(); const g = ctx.createLinearGradient(sd * 10, 0, sd * 250, 0); g.addColorStop(0, mid); g.addColorStop(1, dark); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(240,210,160,.55)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(sd * (40 + k * 36), -10 - k * 6 - 30 * f); ctx.lineTo(sd * (50 + k * 40), 24 - k * 2 - 14 * f); ctx.stroke(); } });
    ctx.beginPath(); ctx.moveTo(-16, 40); ctx.lineTo(0, 118); ctx.lineTo(16, 40); ctx.closePath(); ctx.fillStyle = mid; ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-12 + k * 2, 62 + k * 18); ctx.lineTo(12 - k * 2, 62 + k * 18); ctx.stroke(); }
    ell(ctx, 0, 12, 22, 52, cream); ell(ctx, 0, 6, 15, 36, light); ell(ctx, 0, -42, 16, 15, mid); ctx.fillStyle = '#e8b64a'; ctx.beginPath(); ctx.moveTo(-5, -36); ctx.lineTo(0, -22); ctx.lineTo(5, -36); ctx.closePath(); ctx.fill();
    ell(ctx, -7, -46, 3.6, 3.6, '#1a1008'); ell(ctx, 7, -46, 3.6, 3.6, '#1a1008'); ctx.restore();
  };
})();
