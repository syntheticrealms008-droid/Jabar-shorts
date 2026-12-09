// Return Cycle art kit: inked, cel-shaded characters and props (Canvas2D). Needs engine.js first.
(() => {
const { TAU, INK, clamp, lerp, easeOut, hash, noise, rng, glow, halftone } = RC.L;
const AMB = '#ffb44a';
const OFF = document.createElement('canvas'), OX = OFF.getContext('2d');
const BW = 640, BH = 860, BOX = 320, BOY = 300;           // offscreen bust canvas: size and origin

function headPath(c, wk = 1) { c.beginPath(); c.moveTo(-112 * wk, -40); c.bezierCurveTo(-116 * wk, -152, 116 * wk, -152, 112 * wk, -40); c.bezierCurveTo(110 * wk, 62, 72 * wk, 152, 0, 158); c.bezierCurveTo(-72 * wk, 152, -110 * wk, 62, -112 * wk, -40); c.closePath(); }
function ink(c, lw = 8) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; }

function eye(c, ex, ey, rx, ry, look, blink, droop, tint = '#3a2418') {
  const lidY = ey - ry + 2 * ry * clamp(blink + droop * 0.5);
  c.save(); c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, TAU); c.fillStyle = '#f6edda'; c.fill(); c.clip();
  const ix = ex + look[0] * rx * 0.5, iy = ey + look[1] * ry * 0.45, ir = Math.min(ry * 0.9, rx * 0.5);
  c.fillStyle = tint; c.beginPath(); c.arc(ix, iy, ir, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(ix, iy, ir * 0.5, 0, TAU); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - ir * 0.32, iy - ir * 0.34, ir * 0.26, 0, TAU); c.fill();
  c.fillStyle = c.__skin || '#d99a6a'; c.fillRect(ex - rx - 4, ey - ry - 6, 2 * rx + 8, lidY - (ey - ry - 6));   // upper lid (skin) covers the top
  c.restore();
  ink(c, 7); c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, TAU); c.stroke();
  ink(c, 11); c.beginPath(); c.moveTo(ex - rx - 2, Math.max(lidY, ey - ry)); c.quadraticCurveTo(ex, lidY - 8 * (1 - clamp(blink)), ex + rx + 2, Math.max(lidY, ey - ry)); c.stroke();
}
function brow(c, x0, y0, x1, y1, th, col = INK) { c.fillStyle = col; c.beginPath(); c.moveTo(x0, y0 - th / 2); c.lineTo(x1, y1 - th / 2); c.lineTo(x1, y1 + th / 2); c.lineTo(x0, y0 + th / 2); c.closePath(); c.fill(); }

function drawBust(x, o) {
  const k = o.kind || 'noah', walt = k === 'walt', s = o.s || 1, t = o.t || 0, ps = Math.max(1, s) * 1.4;
  const pw = Math.ceil(BW * ps), ph = Math.ceil(BH * ps); if (OFF.width !== pw || OFF.height !== ph) { OFF.width = pw; OFF.height = ph; }
  OX.setTransform(1, 0, 0, 1, 0, 0); OX.clearRect(0, 0, pw, ph); OX.setTransform(ps, 0, 0, ps, BOX * ps, BOY * ps);
  const c = OX, skin = walt ? '#c98d63' : '#dc9d6c', skinSh = walt ? '#8c5a3a' : '#a96a42'; c.__skin = skin;
  const sway = Math.sin(t * 1.3) * 2 + (o.breath != null ? o.breath : Math.sin(t * 2.1)) * 3;
  c.save(); c.translate(0, sway * 0.6);
  // --- shoulders / clothing
  ink(c, 9); c.fillStyle = walt ? '#7b3b2b' : '#25434f'; c.beginPath(); c.moveTo(-262, 520); c.bezierCurveTo(-256, 320, -160, 250, -64, 222); c.lineTo(64, 222); c.bezierCurveTo(160, 250, 256, 320, 262, 520); c.closePath(); c.fill(); c.stroke();
  if (walt) { c.strokeStyle = 'rgba(20,10,10,.45)'; c.lineWidth = 8; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 56, 250); c.lineTo(i * 62, 520); c.stroke(); } for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(-240, 300 + j * 60); c.lineTo(240, 300 + j * 60); c.stroke(); } ink(c, 9); }
  else { c.fillStyle = '#1a2f39'; c.beginPath(); c.moveTo(-64, 222); c.lineTo(-18, 300); c.lineTo(0, 232); c.lineTo(18, 300); c.lineTo(64, 222); c.lineTo(48, 214); c.lineTo(0, 250); c.lineTo(-48, 214); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffd84a'; c.fillRect(70, 330, 118, 52); ink(c, 5); c.strokeRect(70, 330, 118, 52); c.fillStyle = INK; c.font = '700 34px Comic'; c.fillText('NOAH', 84, 368); }
  // --- neck
  c.fillStyle = skin; ink(c, 9); c.beginPath(); c.moveTo(-54, 110); c.lineTo(-58, 238); c.quadraticCurveTo(0, 270, 58, 238); c.lineTo(54, 110); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = skinSh; c.beginPath(); c.ellipse(0, 150, 66, 34, 0, 0, Math.PI); c.fill();
  // --- ears + head
  for (const sx of [-1, 1]) { c.fillStyle = skin; ink(c, 8); c.beginPath(); c.ellipse(sx * (walt ? 124 : 114), 14, 20, 32, 0, 0, TAU); c.fill(); c.stroke(); }
  const wk = walt ? 1.1 : 1; c.fillStyle = skin; ink(c, 10); headPath(c, wk); c.fill(); c.stroke();
  // --- face features
  const look = o.look || [0, 0], bl = o.blink || 0, drp = o.droop != null ? o.droop : (walt ? 0.38 : 0.3);
  c.save(); headPath(c, wk); c.clip();
  if (!walt) { c.fillStyle = 'rgba(120,60,50,.25)'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 48, 22, 38, 12, 0, 0, Math.PI); c.fill(); } }                                    // tired under-eye shade
  c.restore();
  const erx = walt ? 27 : 31, ery = walt ? 17 : 21;
  eye(c, -48 * wk, -8, erx, ery, look, bl, drp, walt ? '#5a6a74' : '#3a2418'); eye(c, 48 * wk, -8, erx, ery, look, bl, drp, walt ? '#5a6a74' : '#3a2418');
  const b = o.brow == null ? 0 : o.brow, th = walt ? 22 : 15, bc = walt ? '#b9b9bd' : INK;
  brow(c, -92 * wk, -62 - b * 6 + (walt ? 4 : 0), -16, -64 + b * 20, th, bc); brow(c, 92 * wk, -62 - b * 6 + (walt ? 4 : 0), 16, -64 + b * 20, th, bc);
  ink(c, 7); c.beginPath(); c.moveTo(4, 8); c.bezierCurveTo(22, 34, 24, 58, 2, 62); c.stroke(); c.beginPath(); c.moveTo(-18, 70); c.quadraticCurveTo(-4, 78, 14, 70); c.stroke();
  const m = o.mouth || 'flat', mo = o.mo || 0;                                                                                                              // mouth
  ink(c, 8);
  if (m === 'open') { c.fillStyle = '#4a1c1c'; c.beginPath(); c.ellipse(0, 108, 24, 8 + mo * 16, 0, 0, TAU); c.fill(); c.stroke(); }
  else if (m === 'frown') { c.beginPath(); c.moveTo(-26, 114); c.quadraticCurveTo(0, 96, 26, 114); c.stroke(); }
  else if (m === 'smirk') { c.beginPath(); c.moveTo(-24, 106); c.quadraticCurveTo(6, 118, 28, 98); c.stroke(); }
  else { c.beginPath(); c.moveTo(-26, 106); c.quadraticCurveTo(0, 110, 26, 105); c.stroke(); }
  if (walt) { c.fillStyle = '#c9c9cd'; ink(c, 7); c.beginPath(); c.moveTo(-70, 92); c.quadraticCurveTo(-38, 70, 0, 88); c.quadraticCurveTo(38, 70, 70, 92); c.quadraticCurveTo(46, 122, 0, 104); c.quadraticCurveTo(-46, 122, -70, 92); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(60,30,20,.55)'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-56 * wk, -112 + i * 16); c.quadraticCurveTo(0, -122 + i * 16, 56 * wk, -112 + i * 16); c.stroke(); } for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 98, 8); c.lineTo(sx * 118, -4); c.moveTo(sx * 98, 22); c.lineTo(sx * 120, 24); c.stroke(); } }
  // --- hair / cap
  const hs = Math.sin(t * 1.7) * 2;
  if (!walt) { c.fillStyle = '#16171f'; ink(c, 9); c.beginPath(); c.moveTo(-128, -30); c.bezierCurveTo(-154, -176, -62, -232 + hs, 30, -214); c.bezierCurveTo(124, -204, 154, -100, 126, -24); c.bezierCurveTo(108, -88, 70, -122, 22, -110); c.bezierCurveTo(-8, -102, -34, -132, -60, -96); c.bezierCurveTo(-86, -74, -106, -60, -128, -30); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#3b4f66'; c.lineWidth = 6; c.lineCap = 'round'; for (const [x0, y0, x1, y1] of [[-60, -170, -20, -196], [10, -190, 60, -176], [-96, -120, -80, -150]]) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 - 16, x1, y1); c.stroke(); } }
  else { for (const sx of [-1, 1]) { c.fillStyle = '#b9b9bd'; ink(c, 7); c.beginPath(); c.ellipse(sx * 126, -4, 18, 34, 0, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = '#4a3b2f'; ink(c, 9); c.beginPath(); c.moveTo(-136, -46); c.bezierCurveTo(-140, -186, 138, -186, 136, -46); c.bezierCurveTo(60, -62, -60, -62, -136, -46); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-150, -44); c.bezierCurveTo(-70, -24, 120, -30, 196, -46); c.lineTo(190, -66); c.bezierCurveTo(110, -58, -80, -52, -146, -62); c.closePath(); c.fillStyle = '#35291f'; c.fill(); c.stroke(); }
  c.restore();
  // --- cel shading: hard shadow edge sweeps across, with halftone fringe and amber rim on the lit side
  const ex = (o.sh == null ? 0.2 : o.sh) * 112, sa = o.sa == null ? 0.88 : o.sa;
  c.save(); c.globalCompositeOperation = 'source-atop';
  c.fillStyle = `rgba(6,8,14,${sa})`; c.beginPath(); c.moveTo(ex, -320); c.bezierCurveTo(ex + 34, -120, ex - 34, 80, ex + 8, 520); c.lineTo(420, 520); c.lineTo(420, -320); c.closePath(); c.fill();
  if (sa > 0.3) { halftone(c, 640, 860, ex - 46, 0, ex + 4, 0, 10, 'rgba(6,8,14,.9)', .62, -BOX, -BOY); }
  const rim = o.rim == null ? 0.9 : o.rim; const g = c.createLinearGradient(-190, 0, ex, 0); g.addColorStop(0, `rgba(255,170,60,${0.55 * rim})`); g.addColorStop(0.45, `rgba(255,170,60,${0.18 * rim})`); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.fillRect(-300, -320, 700, 900);
  c.restore(); c.setTransform(1, 0, 0, 1, 0, 0);
  if (o.glint) { OX.setTransform(ps, 0, 0, ps, BOX * ps, BOY * ps); OX.fillStyle = '#fff'; for (const sx of [1]) { OX.beginPath(); OX.arc(sx * 50 * wk + (look[0]) * 12, -8 + look[1] * 6, 3.5, 0, TAU); OX.fill(); } OX.setTransform(1, 0, 0, 1, 0, 0); }
  // --- blit
  x.save(); x.translate(o.x || 0, o.y || 0); x.rotate(o.tilt || 0); x.scale(o.s || 1, o.s || 1); x.drawImage(OFF, -BOX, -BOY, BW, BH); x.restore();
}

// ---- washer drum / porthole (origin = centre)
function drawDrum(x, cx, cy, R, t, o = {}) {
  const br = o.bright == null ? 1 : o.bright, vib = o.vib || 0, sp = o.spin == null ? 1.2 : o.spin, jx = (noise(t * 30) - .5) * vib, jy = (noise(t * 27 + 9) - .5) * vib;
  x.save(); x.translate(cx + jx, cy + jy);
  x.fillStyle = '#8f9ba3'; ink(x, 12); x.beginPath(); x.arc(0, 0, R * 1.1, 0, TAU); x.fill(); x.stroke();
  const mg = x.createLinearGradient(-R, -R, R, R); mg.addColorStop(0, '#d7dee2'); mg.addColorStop(0.5, '#7b8891'); mg.addColorStop(1, '#4a565d'); x.strokeStyle = mg; x.lineWidth = R * 0.16; x.beginPath(); x.arc(0, 0, R * 1.02, 0, TAU); x.stroke();
  x.fillStyle = '#26323a'; ink(x, 8); x.beginPath(); x.arc(0, 0, R * 0.93, 0, TAU); x.fill(); x.stroke();
  x.save(); x.beginPath(); x.arc(0, 0, R * 0.86, 0, TAU); x.clip();
  const g = x.createRadialGradient(0, 0, 4, 0, 0, R * 0.9); g.addColorStop(0, `rgba(255,246,206,${br})`); g.addColorStop(0.42, `rgba(255,180,74,${br})`); g.addColorStop(1, `rgba(110,42,10,${0.55 + 0.45 * br})`); x.fillStyle = g; x.fillRect(-R, -R, 2 * R, 2 * R);
  x.strokeStyle = `rgba(255,255,255,${0.7 * br})`; x.lineWidth = R * 0.035; x.lineCap = 'round'; for (let i = 0; i < 5; i++) { const r = R * (0.16 + i * 0.15), a0 = t * sp * (1 + i * .35) * (i & 1 ? -1 : 1) + i * 1.4; x.beginPath(); x.arc(0, 0, r, a0, a0 + 1.7 + (i % 2) * .6); x.stroke(); }
  if (o.inner) o.inner(x, R, t);
  halftone(x, R * 2, R * 2, R * 0.2, R * 0.2, R * 0.9, R * 0.9, 12, 'rgba(7,7,13,.8)', .62, -R, -R); x.restore();
  x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(-R * 0.45, -R * 0.5, R * 0.3, R * 0.1, -0.7, 0, TAU); x.fill();
  x.restore();
}

function drawRing(x, cx, cy, s, t, o = {}) {
  x.save(); x.translate(cx, cy); x.scale(s, s); x.rotate(o.rot || 0);
  const g = x.createLinearGradient(-110, -80, 110, 80); g.addColorStop(0, '#fff3b0'); g.addColorStop(0.45, '#f0b432'); g.addColorStop(1, '#8c5a14');
  x.beginPath(); x.ellipse(0, 0, 104, 76, 0, 0, TAU); x.ellipse(0, -4, 64, 40, 0, 0, TAU); x.fillStyle = g; x.fill('evenodd'); ink(x, 9); x.beginPath(); x.ellipse(0, 0, 104, 76, 0, 0, TAU); x.stroke(); x.beginPath(); x.ellipse(0, -4, 64, 40, 0, 0, TAU); x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.ellipse(0, 0, 84, 58, 0, Math.PI * 1.05, Math.PI * 1.55); x.stroke();
  const ph = (t * (o.glintSpeed || 0.8)) % 1, a = ph * TAU; const gx = Math.cos(a) * 84, gy = Math.sin(a) * 58; x.fillStyle = '#fff'; RC.L.starPath(x, gx, gy, 20 * (0.5 + 0.5 * Math.sin(ph * Math.PI)), 4, 4, 0); x.fill();
  x.restore();
}

function drawTag(x, tx, ty, rot, s, o = {}) {
  x.save(); x.translate(tx, ty); x.rotate(rot); x.scale(s, s);
  ink(x, 7); x.fillStyle = '#f3e7c6'; x.beginPath(); x.moveTo(-120, 0); x.lineTo(120, 0); x.lineTo(120, 230); x.lineTo(-120, 230); x.lineTo(-120, 40); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#c8bd9c'; x.beginPath(); x.arc(-84, 26, 12, 0, TAU); x.fill(); ink(x, 5); x.stroke();
  x.strokeStyle = 'rgba(120,110,80,.3)'; x.lineWidth = 3; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-100, 188 + i * 10); x.lineTo(100, 188 + i * 10); x.stroke(); }
  x.fillStyle = '#2a2230'; x.font = 'italic 700 58px Comic'; x.textAlign = 'center'; x.fillText(o.name || 'DANIEL', 10, 92);
  const pulse = o.pulse || 0; x.fillStyle = `rgb(${190 + 60 * pulse},${30 + 20 * (1 - pulse)},${40})`; x.font = '700 72px Bang'; x.fillText(o.hours || '5 HOURS', 10, 172);
  x.restore();
}

function drawClock(x, cx, cy, r, minutes, o = {}) {
  x.save(); x.translate(cx, cy); ink(x, r * 0.12); x.fillStyle = '#efe4c8'; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.stroke();
  x.strokeStyle = INK; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.lineWidth = r * 0.06; x.beginPath(); x.moveTo(Math.sin(a) * r * 0.78, -Math.cos(a) * r * 0.78); x.lineTo(Math.sin(a) * r * 0.92, -Math.cos(a) * r * 0.92); x.stroke(); }
  const ha = (2 + minutes / 60) / 12 * TAU, ma = minutes / 60 * TAU; x.lineCap = 'round'; x.lineWidth = r * 0.1; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(ha) * r * 0.5, -Math.cos(ha) * r * 0.5); x.stroke(); x.lineWidth = r * 0.07; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(ma) * r * 0.78, -Math.cos(ma) * r * 0.78); x.stroke(); x.fillStyle = '#c4151c'; x.beginPath(); x.arc(0, 0, r * 0.09, 0, TAU); x.fill(); x.restore();
}

function wisps(x, cx, cy, t, n = 5, col = 'rgba(190,150,255,.55)', h = 340) { x.save(); x.strokeStyle = col; x.lineWidth = 9; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const ox = (i - (n - 1) / 2) * 46, ph = (t * 0.45 + i * 0.23) % 1; x.globalAlpha = Math.sin(ph * Math.PI) * 0.9; x.beginPath(); x.moveTo(cx + ox, cy - ph * 40); for (let k = 1; k <= 8; k++) { const u = k / 8; x.lineTo(cx + ox + Math.sin(u * 5 + t * 1.6 + i) * 28 * u, cy - ph * 40 - u * h * (0.5 + ph * 0.5)); } x.stroke(); } x.restore(); }

function sparkles(x, cx, cy, t, t0, n = 26, spread = 420, col = '#fff0b0') { x.save(); x.fillStyle = col; for (let i = 0; i < n; i++) { const r = rng(i * 17 + 3), a = r() * TAU, d = spread * (0.3 + r() * 0.7), life = (t - t0 - r() * 0.8) / 1.1; if (life < 0 || life > 1) continue; const k = 1 - Math.pow(1 - life, 2); const px = cx + Math.cos(a) * d * (1 - k * 0.9), py = cy + Math.sin(a) * d * (1 - k * 0.9); x.globalAlpha = Math.sin(life * Math.PI); RC.L.starPath(x, px, py, 10 + r() * 16, 3, 4, a); x.fill(); } x.restore(); }

window.ART = { drawBust, drawDrum, drawRing, drawTag, drawClock, wisps, sparkles, ink, AMB };
})();
