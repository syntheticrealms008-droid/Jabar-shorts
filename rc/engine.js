// Return Cycle animated-comic engine (Canvas2D). window.RC.init(spec, timeline, build) / RC.render(t)
(() => {
const W = 1080, H = 1920, TAU = Math.PI * 2, INK = '#07070d';
const cv = document.getElementById('c'), X = cv.getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3), easeIO = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const easeBack = (t, s = 1.70158) => { t = clamp(t); return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); };
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const noise = n => { const i = Math.floor(n), f = n - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u); };
const rng = seed => { let a = seed >>> 0; return () => ((a = (a + 0x6D2B79F5) >>> 0), ((a ^ (a >>> 15)) * (1 | a) >>> 0) / 4294967296); };

// ------------------------------------------------------------------ helpers shared with scene files
const L = {
  W, H, TAU, INK, clamp, lerp, easeOut, easeIO, easeBack, hash, noise, rng,
  glow(x, cx, cy, r, col, a = 1) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.globalAlpha = a; x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); x.restore(); },
  halftone(x, w, h, x0, y0, x1, y1, step = 14, col = INK, k = 0.62, ox = 0, oy = 0) { // dots grow along (x0,y0)->(x1,y1)
    x.save(); x.fillStyle = col; const dx = x1 - x0, dy = y1 - y0, dd = dx * dx + dy * dy || 1;
    for (let j = -1; j < h / step + 2; j++) for (let i = -1; i < w / step + 2; i++) { const px = i * step + (j & 1) * step / 2 + ox, py = j * step + oy; const t = clamp(((px - x0) * dx + (py - y0) * dy) / dd); const r = step * k * t; if (r > 0.7) { x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); } } x.restore(); },
  rain(x, w, h, t, o = {}) { const n = o.n || 120, sp = o.speed || 1400, len = o.len || 46, sl = o.slant || 0.28, r = rng(o.seed || 7); x.save(); x.strokeStyle = o.col || 'rgba(160,220,235,.55)'; x.lineWidth = o.lw || 3; x.lineCap = 'round';
    for (let i = 0; i < n; i++) { const bx = r() * (w + 200), by = r() * (h + len), v = sp * (0.8 + r() * 0.4); const y = ((by + t * v) % (h + len * 2)) - len, xx = ((bx - t * v * sl) % (w + 200) + w + 200) % (w + 200) - 100; x.globalAlpha = (o.alpha || 1) * (0.5 + r() * 0.5); x.beginPath(); x.moveTo(xx, y); x.lineTo(xx - len * sl, y + len); x.stroke(); } x.restore(); },
  flick(t, seed = 0, rate = 9) { const v = 0.82 + 0.18 * noise(t * rate + seed * 13); const k = Math.floor(t * rate * 2 + seed * 7); return hash(k) > 0.94 ? 0.25 + 0.2 * hash(k + 1) : v; },
  starPath(x, cx, cy, r1, r2, n = 4, rot = 0) { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, r = i & 1 ? r2 : r1; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); },
  speedBurst(x, cx, cy, r0, r1, n, t, col = 'rgba(255,236,170,.5)') { x.save(); x.fillStyle = col; for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 0.25, w = 0.05 + 0.04 * hash(i * 3.1); x.beginPath(); x.moveTo(cx + Math.cos(a - w) * r0, cy + Math.sin(a - w) * r0); x.lineTo(cx + Math.cos(a) * (r1 * (0.7 + 0.3 * hash(i))), cy + Math.sin(a) * (r1 * (0.7 + 0.3 * hash(i)))); x.lineTo(cx + Math.cos(a + w) * r0, cy + Math.sin(a + w) * r0); x.fill(); } x.restore(); },
  text(x, s, px, py, size, fill, o = {}) { x.save(); x.font = `${o.weight || 700} ${o.italic ? 'italic ' : ''}${size}px ${o.font || 'Comic'}`; x.textAlign = o.align || 'left'; x.textBaseline = o.base || 'alphabetic'; x.lineJoin = 'round'; if (o.stroke) { x.lineWidth = o.sw || size * 0.2; x.strokeStyle = o.stroke; x.strokeText(s, px, py); } x.fillStyle = fill; x.fillText(s, px, py); x.restore(); },
};

// ------------------------------------------------------------------ state
let S = null, grain = null;
function makeGrain() { const g = document.createElement('canvas'); g.width = g.height = 256; const c = g.getContext('2d'), d = c.createImageData(256, 256), r = rng(99); for (let i = 0; i < d.data.length; i += 4) { const v = 90 + r() * 130; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); return g; }

function shapePath(c, P, boil, amp) { // wobbly hand-inked outline for rect / circle / polygon panels
  const r = rng(boil * 7919 + (P.seed || 3)); c.beginPath();
  if (P.shape === 'circle') { const cx = P.w / 2, cy = P.h / 2, R = P.w / 2; for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, rr = R + (r() - .5) * amp; c[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.closePath(); return; }
  const pts = P.pts || [[0, 0], [P.w, 0], [P.w, P.h], [0, P.h]]; let first = true;
  for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 70)); for (let i = 0; i < n; i++) { const u = i / n; const px = lerp(a[0], b[0], u) + (r() - .5) * amp, py = lerp(a[1], b[1], u) + (r() - .5) * amp; c[first ? 'moveTo' : 'lineTo'](px, py); first = false; } }
  c.closePath();
}

function camState(k, t) { // base camera state for key k at time t (includes slow push)
  if (k.view) { const life = Math.max(0, t - k.t), hold = k.hold || 4, u = Math.min(1, life / hold); return { cx: k.view.cx + (k.dx || 0) * u, cy: k.view.cy + (k.dy || 0) * u, s: k.view.s * (1 + (k.push || 0) * u), rot: (k.rot || 0) + (k.sway ? Math.sin(t * 0.9) * k.sway : 0) }; }
  const r = k.rect || { x: 0, y: 0, w: W, h: H }, pad = k.pad == null ? 30 : k.pad;
  let s = Math.min(W / (r.w + pad * 2), H / (r.h + pad * 2)); s = Math.min(s, k.maxS || 2.6); if (!k.rect) s = 1;
  const life = Math.max(0, t - k.t), push = k.push || 0, hold = k.hold || 4;
  s *= 1 + push * Math.min(1, life / hold);
  const cx = r.x + r.w / 2 + (k.dx || 0) * Math.min(1, life / hold) + (k.bx || 0), cy = r.y + r.h / 2 + (k.dy || 0) * Math.min(1, life / hold) + (k.by || 0);
  return { cx, cy, s, rot: (k.rot || 0) + (k.sway ? Math.sin(t * 0.9) * k.sway : 0) };
}
function camAt(t, page) {
  const ks = S.cams.filter(k => k.page === page); if (!ks.length) return { cx: W / 2, cy: H / 2, s: 1, rot: 0 };
  let i = -1; for (let j = 0; j < ks.length; j++) if (t >= ks[j].t) i = j; if (i < 0) return camState(ks[0], ks[0].t);
  const k = ks[i], cur = camState(k, t); if (i === 0) { const u = easeIO((t - k.t) / (k.dur || .6)); return k.from ? mix(camState(k.from, k.t), cur, u) : cur; }
  const prev = camState(ks[i - 1], k.t), u = (k.ease === 'back' ? easeBack((t - k.t) / (k.dur || .6), 1.2) : easeIO((t - k.t) / (k.dur || .6)));
  return mix(prev, cur, u);
}
const mix = (a, b, u) => ({ cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), s: a.s * Math.pow(b.s / a.s, u), rot: lerp(a.rot, b.rot, u) });

function shakeAt(t) { let ox = 0, oy = 0, rot = 0; for (const s of S.shakes) { const u = (t - s.t) / s.dur; if (u < 0 || u > 1) continue; const d = Math.pow(1 - u, 2) * s.amp, f = (s.freq || 38); ox += Math.sin(t * f + s.t) * d; oy += Math.cos(t * f * 1.3 + s.t * 2) * d * 0.8; rot += Math.sin(t * f * .7) * d * 0.0006; } return { ox, oy, rot }; }

// ------------------------------------------------------------------ panels
function drawPanel(P, t, boil) {
  const lt = t - P.enter; if (lt < 0) return;
  const e = clamp(lt / P.dur); let sc = 1, ox = 0, oy = 0, rot = P.rot || 0, alpha = 1, irisR = null;
  switch (P.kind) {
    case 'slam': { const k = easeBack(e, 2.4); sc = lerp(1.45, 1, k); rot += (1 - k) * 0.035; alpha = clamp(e * 5); break; }
    case 'slideR': ox = (1 - easeOut(e)) * (W - P.x + 80); break;
    case 'slideL': ox = -(1 - easeOut(e)) * (P.x + P.w + 80); break;
    case 'slideU': oy = -(1 - easeOut(e)) * (P.y + P.h + 80); break;
    case 'slideD': oy = (1 - easeOut(e)) * (H - P.y + 80); break;
    case 'iris': { irisR = easeOut(e) * Math.hypot(P.w, P.h) * 0.52; sc = lerp(1.18, 1, easeOut(e)); break; }
    case 'wipe': irisR = -1; break;
  }
  const out = P.exit != null && t > P.exit ? clamp((t - P.exit) / (P.exitDur || .3)) : 0;
  if (out >= 1) return;
  X.save(); X.globalAlpha = alpha * (1 - out);
  X.translate(P.x + P.w / 2 + ox, P.y + P.h / 2 + oy); X.rotate(rot); X.scale(sc, sc); X.translate(-P.w / 2, -P.h / 2);
  if (P.shadow !== false) { X.save(); X.translate(10, 12); shapePath(X, P, boil, 4); X.fillStyle = 'rgba(0,0,0,.55)'; X.fill(); X.restore(); }
  X.save(); shapePath(X, P, boil, 4); X.clip();
  if (irisR != null && irisR >= 0) { X.beginPath(); X.arc(P.w / 2, P.h / 2, irisR, 0, TAU); X.clip(); }
  if (irisR === -1) { X.beginPath(); X.rect(0, 0, P.w * easeOut(e), P.h); X.clip(); }
  const pc = P.cam ? P.cam(lt) : null; if (pc) { X.translate(P.w / 2 + (pc.x || 0), P.h / 2 + (pc.y || 0)); X.rotate(pc.rot || 0); X.scale(pc.s || 1, pc.s || 1); X.translate(-P.w / 2, -P.h / 2); }
  P.draw({ x: X, w: P.w, h: P.h, t, lt, boil, P, e, L });
  if (P.flashIn && lt < 0.14) { X.fillStyle = `rgba(255,255,255,${(1 - lt / 0.14) * 0.9})`; X.fillRect(-100, -100, P.w + 200, P.h + 200); }
  X.restore();
  if (P.border !== false) { X.lineJoin = 'round'; X.lineWidth = P.shape === 'circle' ? 18 : 14; X.strokeStyle = INK; shapePath(X, P, boil, 4); X.stroke(); }
  X.restore();
}

function drawGhost(P, boil) { if (P.ghost === false || P.border === false) return; X.save(); X.translate(P.x + P.w / 2, P.y + P.h / 2); X.rotate(P.rot || 0); X.translate(-P.w / 2, -P.h / 2); shapePath(X, P, 0, 3); X.fillStyle = '#080b12'; X.fill(); X.lineWidth = 8; X.strokeStyle = '#161d2b'; X.lineJoin = 'round'; X.stroke(); X.restore(); }

// ------------------------------------------------------------------ lettering
const FONT = (size, w = 700) => `${w} ${size}px Comic`;
function layoutWords(words, maxW, size) { X.font = FONT(size); const sp = X.measureText(' ').width, lines = [[]]; let cx = 0; words.forEach((w, i) => { const ww = X.measureText(w.w).width; if (cx + ww > maxW && lines[lines.length - 1].length) { lines.push([]); cx = 0; } lines[lines.length - 1].push({ i, x: cx, w: ww }); cx += ww + sp; }); return lines; }
function prepLetters() { for (const l of S.letters) { if (l.type === 'cap' || l.type === 'bub') { const ln = S.tl.lines[l.line]; l.words = S.tl.words.filter(w => w.line === l.line); l.t0 = l.t0 != null ? l.t0 : ln.start - 0.12; l.t1 = l.t1 != null ? l.t1 : ln.end + 0.55; l.size = l.size || 40; l.lay = layoutWords(l.words, (l.w || 520) - 44, l.size); l.lh = l.size * 1.3; l.h = l.lay.length * l.lh + 30; if (l.yb != null) l.y = l.yb - l.h; if (l.type === 'bub') { let mx = 0; l.lay.forEach(r => { const e = r[r.length - 1]; mx = Math.max(mx, e.x + e.w); }); l.tw = mx; } } } }
function drawLetter(l, t, boil) {
  if (t < l.t0 || t > l.t1 + 0.3) return;
  const inU = easeBack((t - l.t0) / 0.28, 2.0), outU = clamp((t - l.t1) / 0.25), k = inU * (1 - outU); if (k <= 0.01) return;
  if (l.type === 'cap') {
    X.save(); X.translate(l.x + l.w / 2, l.y + l.h / 2); X.rotate((l.rot || 0) + (1 - inU) * 0.05); X.scale(k, k); X.translate(-l.w / 2, -l.h / 2);
    X.fillStyle = 'rgba(0,0,0,.6)'; X.fillRect(8, 9, l.w, l.h); X.fillStyle = l.fill || '#ffd84a'; X.fillRect(0, 0, l.w, l.h); X.lineWidth = 6; X.strokeStyle = INK; X.strokeRect(0, 0, l.w, l.h);
    X.font = FONT(l.size); X.textBaseline = 'alphabetic';
    l.lay.forEach((row, ri) => row.forEach(it => { const w = l.words[it.i]; if (t < w.start - 0.02) return; const act = t < w.end + 0.1; const up = clamp((t - w.start) / 0.12); X.fillStyle = act ? '#c4151c' : INK; X.fillText(w.w, 22 + it.x, 24 + l.size * 0.95 + ri * l.lh - (1 - up) * 8); }));
    X.restore();
  } else if (l.type === 'bub') {
    const bw = l.tw * 1.3 + 100, bh = l.lay.length * l.lh + 70, bx = l.x, by = l.y; X.save(); X.translate(bx, by); X.rotate((l.rot || 0) + Math.sin(t * 7) * 0.006); X.scale(k, k);
    const tail = l.tail || [0, bh * 0.9 + 60]; const dark = l.dark;
    const draw = (fill, lw, st) => { X.beginPath(); X.ellipse(0, 0, bw / 2, bh / 2, 0, 0, TAU); X.moveTo(-bw * 0.12, bh * 0.36); X.lineTo(tail[0], tail[1]); X.lineTo(bw * 0.08, bh * 0.42); X.closePath(); X.fillStyle = fill; X.fill(); X.lineWidth = lw; X.strokeStyle = st; X.lineJoin = 'round'; X.stroke(); };
    X.translate(7, 8); draw('rgba(0,0,0,.5)', 0, 'rgba(0,0,0,0)'); X.translate(-7, -8); draw(dark ? '#181a22' : '#fbf7ee', 7, INK);
    X.beginPath(); X.ellipse(0, 0, bw / 2 - 3.5, bh / 2 - 3.5, 0, 0, TAU); X.fillStyle = dark ? '#181a22' : '#fbf7ee'; X.fill();
    X.font = FONT(l.size, 700); X.textBaseline = 'alphabetic';
    l.lay.forEach((row, ri) => row.forEach(it => { const w = l.words[it.i]; if (t < w.start - 0.02) return; X.fillStyle = dark ? (t < w.end + 0.1 ? '#ffd84a' : '#f4ead6') : (t < w.end + 0.1 ? '#c4151c' : INK); X.fillText(w.w, -l.tw / 2 + it.x, -(l.lay.length * l.lh) / 2 + l.size * 0.85 + ri * l.lh); }));
    X.restore();
  } else if (l.type === 'sfx') {
    const lt = t - l.t0; X.save(); X.translate(l.x, l.y); X.rotate(l.rot || 0); const pulse = 1 + (l.pulse ? Math.sin(lt * l.pulse * TAU) * 0.06 : 0); X.scale(k * pulse * (l.sc || 1), k * pulse * (l.sc || 1));
    X.font = `${l.size}px Bang`; X.lineJoin = 'round'; X.textBaseline = 'alphabetic'; const chars = [...l.text]; let tw = 0; const ws = chars.map(ch => { const w = X.measureText(ch).width; tw += w; return w; }); let cx = -tw / 2;
    chars.forEach((ch, i) => { const vy = l.wave ? Math.sin(lt * 9 + i * 0.9) * l.wave : 0, vx = l.shake ? (hash(boil * 13 + i) - .5) * l.shake : 0, vy2 = l.shake ? (hash(boil * 29 + i) - .5) * l.shake : 0; X.save(); X.translate(cx + ws[i] / 2 + vx, vy + vy2); X.lineWidth = l.size * 0.24; X.strokeStyle = INK; X.strokeText(ch, -ws[i] / 2, 0); if (l.glow) { X.shadowColor = l.glow; X.shadowBlur = 28; } X.fillStyle = l.col || '#ffd84a'; X.fillText(ch, -ws[i] / 2, 0); X.restore(); cx += ws[i]; });
    X.restore();
  }
}

function drawRings(t, pg) { for (const r of S.rings) { if (r.page != null && r.page !== pg) continue; const u = (t - r.t) / r.dur; if (u < 0 || u > 1) continue; for (let i = 0; i < (r.n || 3); i++) { const v = u - i * 0.12; if (v < 0 || v > 1) continue; X.save(); X.globalAlpha = (1 - v) * (r.a || 0.7); X.strokeStyle = r.col || '#ffb44a'; X.lineWidth = 14 * (1 - v) + 3; X.beginPath(); X.arc(r.x, r.y, 40 + easeOut(v) * (r.r || 900), 0, TAU); X.stroke(); X.restore(); } } }

// ------------------------------------------------------------------ frame
function pageAt(t) { let i = 0; S.pages.forEach((p, k) => { if (t >= p.t0) i = k; }); return i; }
function inkWipe(t) { // black ink sweeps down to cover, then drains away on the new page
  for (let k = 1; k < S.pages.length; k++) { if (S.pages[k].wipe === false) continue; const t0 = S.pages[k].t0, d = 0.3, u = (t - (t0 - d)) / (2 * d); if (u < 0 || u > 1) continue; const down = u < 0.5; const p = down ? easeIO(u * 2) : easeIO((u - 0.5) * 2);
    X.save(); X.fillStyle = '#04040a'; X.beginPath(); const y0 = down ? 0 : p * (H + 120) - 60, y1 = down ? p * (H + 120) - 60 : H + 60; X.moveTo(-10, y0 + (down ? -80 : 0));
    for (let i = 0; i <= 36; i++) { const x = i / 36 * (W + 20) - 10, dr = (noise(i * 0.7 + k * 5) * 90 + Math.sin(i * 1.7 + k) * 25); if (down) X.lineTo(x, y1 + dr * p); else X.lineTo(x, y0 + dr * (1 - p)); }
    if (down) { X.lineTo(W + 10, -80); X.lineTo(-10, -80); } else { X.lineTo(W + 10, H + 80); X.lineTo(-10, H + 80); }
    X.closePath(); if (down) X.fill(); else { X.fill(); } X.restore(); if (!down) { /* new page already drawn beneath: erase by drawing only the remaining ink below y0 */ }
  }
}

function render(t) {
  const boil = Math.floor(t * 12), pg = pageAt(t), cam = camAt(t, pg), sh = shakeAt(t);
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.fillStyle = '#06070d'; X.fillRect(0, 0, W, H);
  X.save(); X.translate(W / 2 + sh.ox, H / 2 + sh.oy); X.rotate(cam.rot + sh.rot); X.scale(cam.s, cam.s); X.translate(-cam.cx, -cam.cy);
  for (const P of S.panels) if (P.page === pg && t < P.enter) drawGhost(P, boil);
  for (const P of S.panels) if (P.page === pg) drawPanel(P, t, boil);
  drawRings(t, pg);
  for (const l of S.letters) if (l.page === pg) drawLetter(l, t, boil);
  X.restore();
  // ---- screen-space finish
  for (const f of S.flashes) { const u = (t - f.t) / f.dur; if (u < 0 || u > 1) continue; X.fillStyle = f.col || '#fff'; X.globalAlpha = (f.a || 0.85) * Math.pow(1 - u, 2); X.fillRect(0, 0, W, H); X.globalAlpha = 1; }
  for (const g of S.glitches) { const u = (t - g.t) / g.dur; if (u < 0 || u > 1) continue; const r = rng(boil * 31 + 5); for (let i = 0; i < 9; i++) { const y = r() * H, hh = 20 + r() * 120, dx = (r() - .5) * 120 * (1 - u); X.drawImage(cv, 0, y, W, hh, dx, y, W, hh); } X.save(); X.globalCompositeOperation = 'screen'; X.globalAlpha = 0.35 * (1 - u); X.drawImage(cv, 14 * (1 - u), 0); X.restore(); }
  // vignette + heartbeat pulse
  let beat = 0; for (const b of S.beats) if (t >= b.t0 && t <= b.t1) { const ph = ((t - b.t0) * b.bpm / 60) % 1; beat = Math.max(Math.exp(-ph * 9), 0.6 * Math.exp(-Math.abs(ph - 0.28) * 12)) * (b.a || 1); }
  const vg = X.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${0.55 + beat * 0.25})`); X.fillStyle = vg; X.fillRect(0, 0, W, H);
  if (beat > 0.05) { X.fillStyle = `rgba(180,20,30,${beat * 0.10})`; X.fillRect(0, 0, W, H); }
  inkWipe(t);
  // paper grain (boils at 12 fps)
  X.save(); X.globalCompositeOperation = 'soft-light'; X.globalAlpha = 0.34; const gx = (hash(boil) * 256) | 0, gy = (hash(boil + 9) * 256) | 0; X.translate(-gx, -gy); X.fillStyle = X.createPattern(grain, 'repeat'); X.fillRect(gx, gy, W, H); X.restore();
}

function init(spec, tl, build) {
  grain = makeGrain(); S = { spec, tl, pages: [], panels: [], letters: [], cams: [], shakes: [], flashes: [], glitches: [], rings: [], beats: [], events: [] };
  const lineOf = id => tl.lines.find(l => l.id === id), lineIdx = id => tl.lines.findIndex(l => l.id === id);
  const api = { L, S, tl, spec, line: lineOf, idx: lineIdx, word: (id, k) => tl.words.filter(w => w.line === lineIdx(id))[k], ev: (t, type, extra) => S.events.push({ t, type, ...extra }) };
  build(api); prepLetters(); S.panels.sort((a, b) => a.enter - b.enter);
  for (const P of S.panels) api.ev(P.enter, P.kind === 'cut' ? 'cut' : 'slam', { big: !!P.big });
  for (let k = 1; k < S.pages.length; k++) if (S.pages[k].wipe !== false) api.ev(S.pages[k].t0 - 0.3, 'whoosh');
  S.events.sort((a, b) => a.t - b.t);
  return { events: S.events, duration: tl.duration };
}
window.RC = { init, render, L };
})();
