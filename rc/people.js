// Return Cycle cast: one parametric inked, cel-shaded bust for every character. Overrides ART.drawBust (load after art.js).
(() => {
const { TAU, INK, clamp, lerp, noise, rng, halftone } = RC.L;
const ink = ART.ink;
const OFF = document.createElement('canvas'), OX = OFF.getContext('2d');
const BW = 640, BH = 860, BOX = 320, BOY = 300;

const PEOPLE = {
  noah:    { skin: '#dc9d6c', hair: 'messy', hairCol: '#16171f', shirt: '#25434f', style: 'jacket', wk: 1 },
  walt:    { skin: '#c98d63', hair: 'flatcap', hairCol: '#b9b9bd', cap: '#4a3b2f', shirt: '#7b3b2b', style: 'flannel', mustache: '#c9c9cd', browCol: '#b9b9bd', wk: 1.1, age: 1, eyeCol: '#5a6a74', droop: 0.38, browTh: 22 },
  dina:    { skin: '#b9774d', hair: 'bun', hairCol: '#1d1418', shirt: '#2f8f9a', style: 'scrubs', wk: 0.96, fem: 1, age: 0.3 },
  tess:    { skin: '#e0aa84', hair: 'long', hairCol: '#2a1a22', shirt: '#4a4f58', style: 'hoodie', wk: 0.93, fem: 1, bangs: 1 },
  briggs:  { skin: '#d79a74', hair: 'buzz', hairCol: '#8a8a90', shirt: '#8a7a52', style: 'uniform', wk: 1.08, age: 0.8, stubble: 1, hat: 'sheriff' },
  sloane:  { skin: '#e6b896', hair: 'slick', hairCol: '#c9c9cf', shirt: '#2a2d36', style: 'suit', wk: 0.98, age: 0.7, glasses: 1, tie: '#6a1f2a', eyeCol: '#6a7a8a' },
  mari:    { skin: '#e2a67e', hair: 'long', hairCol: '#3a2418', shirt: '#d8c8a8', style: 'cardigan', wk: 0.95, fem: 1, wavy: 1, age: 0.3 },
  daniel:  { skin: '#c58a62', hair: 'short', hairCol: '#1c1410', shirt: '#6b7078', style: 'tee', wk: 1.02, stubble: 1, age: 0.2 },
  lena:    { skin: '#e6b794', hair: 'wavy', hairCol: '#4a2a1e', shirt: '#1e1e26', style: 'blouse', wk: 0.95, fem: 1 },
  marcus:  { skin: '#8a5a3e', hair: 'cap', cap: '#a8302a', hairCol: '#101010', shirt: '#34506a', style: 'flannel', plaid: '#12202e', wk: 1.08, beard: 1, age: 0.3 },
  rafael:  { skin: '#c78f66', hair: 'curly', hairCol: '#1a1210', shirt: '#d8d0c0', style: 'tee', wk: 1.0, stubble: 1 },
  waitress:{ skin: '#e3b08c', hair: 'bun', hairCol: '#6a3a2a', shirt: '#d85a6a', style: 'blouse', wk: 0.97, fem: 1, age: 0.4 },
  kid:     { skin: '#e0a37a', hair: 'messy', hairCol: '#16171f', shirt: '#c0602a', style: 'tee', wk: 0.88, young: 1 },
  josie:   { skin: '#8a5a3e', hair: 'curly', hairCol: '#101010', shirt: '#e0a0c0', style: 'tee', wk: 0.86, fem: 1, young: 1 },
};

function head(c, wk, jw) { c.beginPath(); c.moveTo(-112 * wk, -40); c.bezierCurveTo(-116 * wk, -152, 116 * wk, -152, 112 * wk, -40); c.bezierCurveTo(110 * wk, 62, 72 * wk * jw, 152, 0, 158); c.bezierCurveTo(-72 * wk * jw, 152, -110 * wk, 62, -112 * wk, -40); c.closePath(); }
function eye(c, ex, ey, rx, ry, look, blink, droop, tint, skin, lashes) {
  const lidY = ey - ry + 2 * ry * clamp(blink + droop * 0.5);
  c.save(); c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, TAU); c.fillStyle = '#f6edda'; c.fill(); c.clip();
  const ix = ex + look[0] * rx * 0.5, iy = ey + look[1] * ry * 0.45, ir = Math.min(ry * 0.9, rx * 0.5);
  c.fillStyle = tint; c.beginPath(); c.arc(ix, iy, ir, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(ix, iy, ir * 0.5, 0, TAU); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - ir * 0.32, iy - ir * 0.34, ir * 0.26, 0, TAU); c.fill();
  c.fillStyle = skin; c.fillRect(ex - rx - 4, ey - ry - 6, 2 * rx + 8, lidY - (ey - ry - 6)); c.restore();
  ink(c, 7); c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, TAU); c.stroke();
  ink(c, lashes ? 14 : 11); c.beginPath(); c.moveTo(ex - rx - 2, Math.max(lidY, ey - ry)); c.quadraticCurveTo(ex, lidY - 8 * (1 - clamp(blink)), ex + rx + 2, Math.max(lidY, ey - ry)); c.stroke();
  if (lashes) { ink(c, 6); for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(ex + sx * rx, Math.max(lidY, ey - ry) - 2); c.lineTo(ex + sx * (rx + 14), Math.max(lidY, ey - ry) - 12); c.stroke(); } }
}
function brow(c, x0, y0, x1, y1, th, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x0, y0 - th / 2); c.lineTo(x1, y1 - th / 2); c.lineTo(x1, y1 + th / 2); c.lineTo(x0, y0 + th / 2); c.closePath(); c.fill(); }

function torso(c, P, skin) {
  const col = P.shirt, st = P.style; ink(c, 9);
  if (st === 'hoodie') { c.fillStyle = col; c.beginPath(); c.ellipse(0, 200, 150, 90, 0, Math.PI, TAU); c.fill(); c.stroke(); }
  c.fillStyle = col; c.beginPath(); c.moveTo(-262, 520); c.bezierCurveTo(-256, 320, -160, 250, -64, 222); c.lineTo(64, 222); c.bezierCurveTo(160, 250, 256, 320, 262, 520); c.closePath(); c.fill(); c.stroke();
  if (st === 'flannel') { c.strokeStyle = P.plaid || 'rgba(20,10,10,.45)'; c.lineWidth = 8; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 56, 250); c.lineTo(i * 62, 520); c.stroke(); } for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(-240, 300 + j * 60); c.lineTo(240, 300 + j * 60); c.stroke(); } ink(c, 9); }
  else if (st === 'jacket') { c.fillStyle = '#1a2f39'; c.beginPath(); c.moveTo(-64, 222); c.lineTo(-18, 300); c.lineTo(0, 232); c.lineTo(18, 300); c.lineTo(64, 222); c.lineTo(48, 214); c.lineTo(0, 250); c.lineTo(-48, 214); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffd84a'; c.fillRect(70, 330, 118, 52); ink(c, 5); c.strokeRect(70, 330, 118, 52); c.fillStyle = INK; c.font = '700 34px Comic'; c.fillText('NOAH', 84, 368); }
  else if (st === 'scrubs') { c.fillStyle = skin; c.beginPath(); c.moveTo(-70, 222); c.lineTo(0, 330); c.lineTo(70, 222); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#d8e8ee'; c.lineWidth = 6; c.beginPath(); c.moveTo(-64, 222); c.lineTo(-40, 520); c.moveTo(64, 222); c.lineTo(40, 520); c.stroke(); c.fillStyle = '#e8f0f2'; c.fillRect(70, 340, 90, 56); ink(c, 5); c.strokeRect(70, 340, 90, 56); }
  else if (st === 'hoodie') { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-30, 270); c.lineTo(-34, 400); c.moveTo(30, 270); c.lineTo(34, 400); c.stroke(); c.fillStyle = '#3a3f48'; c.beginPath(); c.rect(-110, 440, 220, 80); c.fill(); }
  else if (st === 'uniform') { c.fillStyle = '#6a5c3a'; c.beginPath(); c.moveTo(-64, 222); c.lineTo(-30, 300); c.lineTo(0, 232); c.lineTo(30, 300); c.lineTo(64, 222); c.lineTo(48, 214); c.lineTo(0, 250); c.lineTo(-48, 214); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e4c24a'; RC.L.starPath(c, 120, 360, 40, 18, 5, -Math.PI / 2); c.fill(); ink(c, 5); c.stroke(); c.fillStyle = '#6a5c3a'; for (const sx of [-1, 1]) c.fillRect(sx * 200 - 40, 270, 80, 26); }
  else if (st === 'suit') { c.fillStyle = '#e8e8ee'; c.beginPath(); c.moveTo(-60, 222); c.lineTo(0, 400); c.lineTo(60, 222); c.closePath(); c.fill(); c.stroke(); c.fillStyle = P.tie; c.beginPath(); c.moveTo(-14, 240); c.lineTo(14, 240); c.lineTo(24, 420); c.lineTo(0, 450); c.lineTo(-24, 420); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#1b1d24'; c.beginPath(); c.moveTo(-60, 222); c.lineTo(-130, 300); c.lineTo(-40, 520); c.lineTo(0, 400); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(60, 222); c.lineTo(130, 300); c.lineTo(40, 520); c.lineTo(0, 400); c.closePath(); c.fill(); c.stroke(); }
  else if (st === 'cardigan') { c.fillStyle = '#efe6d2'; c.beginPath(); c.moveTo(-56, 222); c.lineTo(0, 340); c.lineTo(56, 222); c.closePath(); c.fill(); c.stroke(); c.fillStyle = INK; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 380 + i * 50, 8, 0, TAU); c.fill(); } }
  else if (st === 'blouse') { c.fillStyle = skin; c.beginPath(); c.ellipse(0, 226, 70, 40, 0, 0, Math.PI); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(-70, 222); c.lineTo(-100, 270); c.lineTo(-30, 270); c.lineTo(0, 240); c.lineTo(30, 270); c.lineTo(100, 270); c.lineTo(70, 222); c.closePath(); c.fill(); c.stroke(); }
  else if (st === 'tee') { c.fillStyle = skin; c.beginPath(); c.ellipse(0, 226, 62, 44, 0, 0, Math.PI); c.fill(); c.stroke(); }
}

function hairBack(c, P, wk) {
  const h = P.hair, col = P.hairCol; c.fillStyle = col; ink(c, 9);
  if (h === 'long' || h === 'wavy') { c.beginPath(); c.moveTo(-132 * wk, -40); c.bezierCurveTo(-170 * wk, 60, -150 * wk, 220, -130 * wk, 300); c.lineTo(130 * wk, 300); c.bezierCurveTo(150 * wk, 220, 170 * wk, 60, 132 * wk, -40); c.bezierCurveTo(100, -180, -100, -180, -132 * wk, -40); c.closePath(); c.fill(); c.stroke(); }
  if (h === 'bun') { c.beginPath(); c.arc(0, -178, 42, 0, TAU); c.fill(); c.stroke(); }
}
function hairFront(c, P, wk, t) {
  const h = P.hair, col = P.hairCol, sw = Math.sin(t * 1.7) * 2; c.fillStyle = col; ink(c, 9);
  const dome = (top, low) => { c.beginPath(); c.moveTo(-128 * wk, -26); c.bezierCurveTo(-150 * wk, top, 150 * wk, top, 128 * wk, -26); c.bezierCurveTo(100 * wk, low, -100 * wk, low, -128 * wk, -26); c.closePath(); c.fill(); c.stroke(); };
  if (h === 'messy') { c.beginPath(); c.moveTo(-128, -30); c.bezierCurveTo(-154, -176, -62, -232 + sw, 30, -214); c.bezierCurveTo(124, -204, 154, -100, 126, -24); c.bezierCurveTo(108, -88, 70, -122, 22, -110); c.bezierCurveTo(-8, -102, -34, -132, -60, -96); c.bezierCurveTo(-86, -74, -106, -60, -128, -30); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#3b4f66'; c.lineWidth = 6; c.lineCap = 'round'; for (const [x0, y0, x1, y1] of [[-60, -170, -20, -196], [10, -190, 60, -176], [-96, -120, -80, -150]]) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 - 16, x1, y1); c.stroke(); } }
  else if (h === 'short' || h === 'slick') { dome(-190, -96); if (h === 'slick') { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-80, -140); c.quadraticCurveTo(0, -170, 90, -130); c.stroke(); } }
  else if (h === 'buzz') { c.globalAlpha = 0.85; dome(-170, -112); c.globalAlpha = 1; }
  else if (h === 'curly') { for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; c.beginPath(); c.arc(Math.cos(a) * 118 * wk, Math.sin(a) * 126 - 40, 34, 0, TAU); c.fill(); c.stroke(); } c.beginPath(); c.ellipse(0, -112, 112 * wk, 54, 0, Math.PI, TAU); c.fill(); }
  else if (h === 'long' || h === 'wavy') { c.beginPath(); c.moveTo(-132 * wk, -20); c.bezierCurveTo(-150 * wk, -190, 150 * wk, -190, 132 * wk, -20); c.bezierCurveTo(100, -96, 20, -116, -20, -108); c.bezierCurveTo(-70, -100, -110, -70, -132 * wk, -20); c.closePath(); c.fill(); c.stroke(); if (P.bangs) { c.beginPath(); c.moveTo(-120, -50); c.quadraticCurveTo(-30, -130, 80, -92); c.quadraticCurveTo(0, -80, -120, -50); c.fill(); } }
  else if (h === 'bun') { c.beginPath(); c.moveTo(-128 * wk, -26); c.bezierCurveTo(-150 * wk, -176, 150 * wk, -176, 128 * wk, -26); c.bezierCurveTo(70, -104, -70, -104, -128 * wk, -26); c.closePath(); c.fill(); c.stroke(); }
  else if (h === 'flatcap') { for (const sx of [-1, 1]) { c.fillStyle = col; ink(c, 7); c.beginPath(); c.ellipse(sx * 126, -4, 18, 34, 0, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = P.cap; ink(c, 9); c.beginPath(); c.moveTo(-136, -46); c.bezierCurveTo(-140, -186, 138, -186, 136, -46); c.bezierCurveTo(60, -62, -60, -62, -136, -46); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-150, -44); c.bezierCurveTo(-70, -24, 120, -30, 196, -46); c.lineTo(190, -66); c.bezierCurveTo(110, -58, -80, -52, -146, -62); c.closePath(); c.fillStyle = '#35291f'; c.fill(); c.stroke(); }
  else if (h === 'cap') { c.fillStyle = P.cap; ink(c, 9); c.beginPath(); c.moveTo(-132, -46); c.bezierCurveTo(-136, -190, 136, -190, 132, -46); c.bezierCurveTo(60, -66, -60, -66, -132, -46); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-134, -50); c.bezierCurveTo(-30, -26, 120, -34, 190, -62); c.lineTo(184, -82); c.bezierCurveTo(100, -72, -60, -66, -130, -74); c.closePath(); c.fillStyle = '#7a201c'; c.fill(); c.stroke(); }
  if (P.hat === 'sheriff') { c.fillStyle = '#5a4a2c'; ink(c, 9); c.beginPath(); c.moveTo(-138, -60); c.bezierCurveTo(-140, -190, 140, -190, 138, -60); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#463a22'; c.beginPath(); c.ellipse(0, -62, 190, 26, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#e4c24a'; c.fillRect(-52, -92, 104, 16); ink(c, 5); c.strokeRect(-52, -92, 104, 16); }
}

function drawBust(x, o) {
  const k = o.kind || 'noah', P = Object.assign({}, PEOPLE[k] || PEOPLE.noah), s = o.s || 1, t = o.t || 0, ps = Math.max(1, s) * 1.4, wk = P.wk || 1, jw = P.fem ? 0.82 : 1;
  const pw = Math.ceil(BW * ps), ph = Math.ceil(BH * ps); if (OFF.width !== pw || OFF.height !== ph) { OFF.width = pw; OFF.height = ph; }
  OX.setTransform(1, 0, 0, 1, 0, 0); OX.clearRect(0, 0, pw, ph); OX.setTransform(ps, 0, 0, ps, BOX * ps, BOY * ps);
  const c = OX, skin = P.skin; c.__skin = skin; const skinSh = '#8a5a3a';
  const sway = Math.sin(t * 1.3) * 2 + (o.breath != null ? o.breath : Math.sin(t * 2.1)) * 3;
  c.save(); c.translate(0, sway * 0.6);
  hairBack(c, P, wk); torso(c, P, skin);
  c.fillStyle = skin; ink(c, 9); c.beginPath(); c.moveTo(-54, 110); c.lineTo(-58, 238); c.quadraticCurveTo(0, 270, 58, 238); c.lineTo(54, 110); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 150, 66, 34, 0, 0, Math.PI); c.fill();
  for (const sx of [-1, 1]) { c.fillStyle = skin; ink(c, 8); c.beginPath(); c.ellipse(sx * (P.age > 0.9 ? 124 : 114) * (wk > 1 ? 1 : 1), 14, 20, 32, 0, 0, TAU); c.fill(); c.stroke(); }
  c.fillStyle = skin; ink(c, 10); head(c, wk, jw); c.fill(); c.stroke();
  const look = o.look || [0, 0], bl = o.blink || 0, drp = o.droop != null ? o.droop : (P.droop != null ? P.droop : 0.3);
  c.save(); head(c, wk, jw); c.clip();
  if (!P.age || P.age < 0.9) { c.fillStyle = 'rgba(120,60,50,.22)'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 48, 22, 38, 12, 0, 0, Math.PI); c.fill(); } }
  if (P.stubble || P.beard) { c.fillStyle = P.beard ? 'rgba(10,8,8,.85)' : 'rgba(20,14,12,.35)'; c.beginPath(); c.moveTo(-120 * wk, 40); c.bezierCurveTo(-90, 70, -60, 62, -44, 80); c.bezierCurveTo(-20, 70, 20, 70, 44, 80); c.bezierCurveTo(60, 62, 90, 70, 120 * wk, 40); c.lineTo(120, 200); c.lineTo(-120, 200); c.closePath(); c.fill(); }
  c.restore();
  const erx = (P.age > 0.9 ? 27 : 31) * (P.young ? 1.1 : 1), ery = (P.age > 0.9 ? 17 : 21) * (P.young ? 1.15 : 1), ec = P.eyeCol || '#3a2418';
  eye(c, -48 * wk, -8, erx, ery, look, bl, drp, ec, skin, P.fem); eye(c, 48 * wk, -8, erx, ery, look, bl, drp, ec, skin, P.fem);
  if (P.glasses) { ink(c, 7); c.beginPath(); c.ellipse(-48 * wk, -8, 46, 38, 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(48 * wk, -8, 46, 38, 0, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-4, -14); c.lineTo(4, -14); c.stroke(); c.fillStyle = 'rgba(200,230,255,.12)'; c.beginPath(); c.ellipse(-48 * wk, -8, 44, 36, 0, 0, TAU); c.ellipse(48 * wk, -8, 44, 36, 0, 0, TAU); c.fill(); }
  const b = o.brow == null ? 0 : o.brow, th = P.browTh || (P.fem ? 10 : 15), bc = P.browCol || (P.hairCol === '#c9c9cf' ? '#9a9aa2' : (P.hair === 'bun' || P.hair === 'long' || P.hair === 'wavy' ? P.hairCol : INK));
  brow(c, -92 * wk, -62 - b * 6 + (P.age > 0.9 ? 4 : 0), -16, -64 + b * 20, th, bc); brow(c, 92 * wk, -62 - b * 6 + (P.age > 0.9 ? 4 : 0), 16, -64 + b * 20, th, bc);
  ink(c, 7); c.beginPath(); c.moveTo(4, 8); c.bezierCurveTo(22, 34, 24, 58, 2, 62); c.stroke(); c.beginPath(); c.moveTo(-18, 70); c.quadraticCurveTo(-4, 78, 14, 70); c.stroke();
  const m = o.mouth || (P.smile ? 'smile' : 'flat'), mo = o.mo || 0; ink(c, 8); if (P.fem) c.strokeStyle = '#6a1f2a';
  if (m === 'open') { c.fillStyle = '#4a1c1c'; c.beginPath(); c.ellipse(0, 108, 24, 8 + mo * 16, 0, 0, TAU); c.fill(); c.stroke(); }
  else if (m === 'frown') { c.beginPath(); c.moveTo(-26, 114); c.quadraticCurveTo(0, 96, 26, 114); c.stroke(); }
  else if (m === 'smile') { c.beginPath(); c.moveTo(-30, 100); c.quadraticCurveTo(0, 130, 30, 100); c.stroke(); }
  else if (m === 'smirk') { c.beginPath(); c.moveTo(-24, 106); c.quadraticCurveTo(6, 118, 28, 98); c.stroke(); }
  else { c.beginPath(); c.moveTo(-26, 106); c.quadraticCurveTo(0, 110, 26, 105); c.stroke(); }
  if (P.mustache) { c.fillStyle = P.mustache; ink(c, 7); c.beginPath(); c.moveTo(-70, 92); c.quadraticCurveTo(-38, 70, 0, 88); c.quadraticCurveTo(38, 70, 70, 92); c.quadraticCurveTo(46, 122, 0, 104); c.quadraticCurveTo(-46, 122, -70, 92); c.closePath(); c.fill(); c.stroke(); }
  if (P.age > 0.5) { c.strokeStyle = 'rgba(60,30,20,.5)'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-56 * wk, -112 + i * 16); c.quadraticCurveTo(0, -122 + i * 16, 56 * wk, -112 + i * 16); c.stroke(); } for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 98, 8); c.lineTo(sx * 118, -4); c.moveTo(sx * 98, 22); c.lineTo(sx * 120, 24); c.stroke(); } }
  hairFront(c, P, wk, t);
  c.restore();
  const ex = (o.sh == null ? 0.2 : o.sh) * 112, sa = o.sa == null ? 0.88 : o.sa;
  c.save(); c.globalCompositeOperation = 'source-atop';
  c.fillStyle = `rgba(6,8,14,${sa})`; c.beginPath(); c.moveTo(ex, -320); c.bezierCurveTo(ex + 34, -120, ex - 34, 80, ex + 8, 520); c.lineTo(420, 520); c.lineTo(420, -320); c.closePath(); c.fill();
  if (sa > 0.3) halftone(c, 640, 860, ex - 46, 0, ex + 4, 0, 10, 'rgba(6,8,14,.9)', .62, -BOX, -BOY);
  const rim = o.rim == null ? 0.9 : o.rim, rc = o.rimCol || '255,170,60'; const g = c.createLinearGradient(-190, 0, ex, 0); g.addColorStop(0, `rgba(${rc},${0.55 * rim})`); g.addColorStop(0.45, `rgba(${rc},${0.18 * rim})`); g.addColorStop(1, `rgba(${rc},0)`); c.fillStyle = g; c.fillRect(-300, -320, 700, 900);
  c.restore(); c.setTransform(1, 0, 0, 1, 0, 0);
  if (o.glint) { OX.setTransform(ps, 0, 0, ps, BOX * ps, BOY * ps); OX.fillStyle = '#fff'; OX.beginPath(); OX.arc(50 * wk + look[0] * 12, -8 + look[1] * 6, 3.5, 0, TAU); OX.fill(); OX.setTransform(1, 0, 0, 1, 0, 0); }
  if (o.tear) { OX.setTransform(ps, 0, 0, ps, BOX * ps, BOY * ps); const ty = -8 + 30 + o.tear * 120; OX.fillStyle = 'rgba(190,230,255,.85)'; OX.beginPath(); OX.moveTo(-52 * wk, ty - 20); OX.quadraticCurveTo(-30 * wk, ty + 8, -52 * wk, ty + 22); OX.quadraticCurveTo(-74 * wk, ty + 8, -52 * wk, ty - 20); OX.fill(); OX.setTransform(1, 0, 0, 1, 0, 0); }
  x.save(); x.translate(o.x || 0, o.y || 0); x.rotate(o.tilt || 0); x.scale(o.s || 1, o.s || 1); if (o.flip) x.scale(-1, 1); x.drawImage(OFF, -BOX, -BOY, BW, BH); x.restore();
}
ART.drawBust = drawBust; ART.PEOPLE = PEOPLE;
})();
