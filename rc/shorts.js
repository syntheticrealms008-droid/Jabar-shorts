// Return Cycle Short builder: turns script.json (lines with who/shot/text) into pages, panels, camera, lettering, fx and audio events.
RC.build = (api) => {
const { L, S, tl } = api, spec = api.spec, { W, H, TAU, INK, clamp, lerp, easeOut, easeIO, easeBack, noise, hash, glow, halftone, flick } = L;
const A = ART, PW = 1000, PH = 880, GX = 40, PERPAGE = 4, gy = slot => 40 + slot * 920;
const lines = tl.lines.map((l, i) => Object.assign({}, spec.lines[i], l));
const spoken = (l) => l.who !== 'n';
const speakNow = (who, t) => { for (const l of lines) if (spoken(l) && l.who === who && t >= l.start - 0.02 && t <= l.end) return 0.35 + 0.65 * Math.abs(Math.sin(t * 17)); return 0; };

// ---- group lines into panels (a line with shot 'same' joins the previous panel)
const panelsDef = [];
lines.forEach((l, i) => { const sh = (l.shot || 'same'); if (sh === 'same' && panelsDef.length) { panelsDef[panelsDef.length - 1].lines.push(i); } else panelsDef.push({ shot: sh === 'same' ? 'place:laundromat' : sh, lines: [i] }); });
const lastEnd = lines[lines.length - 1].end;
const P_END = lastEnd + 0.8;
const pageOf = pi => Math.floor(pi / PERPAGE);
const nPages = pageOf(panelsDef.length - 1) + 1;
S.pages.push({ t0: 0 });
panelsDef.forEach((p, pi) => { p.t = lines[p.lines[0]].start; if (pi > 0 && pi % PERPAGE === 0) S.pages.push({ t0: p.t - 0.42 }); });
S.pages.push({ t0: P_END });
const END = S.pages.length - 1;

// ---- panels
const KINDS = ['slideR', 'slideL', 'slideU', 'slam'];
const jag = (w, h) => [[0, 14], [w * 0.16, 0], [w * 0.2, 16], [w * 0.5, 0], [w * 0.58, 14], [w, 0], [w - 12, h * 0.4], [w + 4, h], [w * 0.8, h - 10], [w * 0.76, h + 4], [w * 0.4, h - 10], [0, h], [14, h * 0.45]];
panelsDef.forEach((p, pi) => {
  const page = pageOf(pi), slot = pi % PERPAGE, y = gy(slot);
  let shot = p.shot, tense = false, pal = null; if (shot.endsWith('!')) { tense = true; shot = shot.slice(0, -1); } if (shot.includes('@')) { [shot, pal] = shot.split('@'); }
  const kind0 = shot.split(':')[0], arg0 = shot.split(':')[1];
  const first = pi === 0, enter = first ? -0.32 : p.t - 0.12;
  let kind = first ? 'slam' : KINDS[(pi + (kind0 === 'face' ? 1 : 0)) % KINDS.length]; if (kind0 === 'drum' || kind0 === 'clock') kind = 'iris'; if (kind0 === 'mem') kind = 'cut'; if (kind0 === 'title') kind = 'slam'; if (tense && !first) kind = 'slam';
  const draw = ART2.make(shot, { speak: speakNow, pal: pal || undefined });
  const pd = { page, x: GX, y, w: PW, h: PH, enter, dur: 0.36, kind, big: tense || kind0 === 'drum', seed: 10 + pi * 7, flashIn: tense || kind0 === 'mem', draw: c => draw(c), cam: lt => ({ s: 1 + 0.07 * clamp(lt / 5) }) };
  if (tense || kind0 === 'mem') pd.pts = jag(PW, PH);
  if (!first) pd.rot = ((pi * 37) % 7 - 3) * 0.004;
  S.panels.push(pd); p.page = page; p.slot = slot; p.enter = enter; p.kind = kind0; p.arg = arg0; p.tense = tense; p.y = y;
});
// the end card
S.panels.push({ page: END, x: 0, y: 0, w: W, h: H, enter: P_END, dur: 0.1, kind: 'cut', border: false, shadow: false, ghost: false, seed: 91,
  draw(c) { const { x, w, h, t, lt } = c; x.fillStyle = '#04060a'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) { const ph = (lt * 0.7 + i / 5) % 1; x.strokeStyle = `rgba(255,170,60,${0.45 * (1 - ph)})`; x.lineWidth = 14 * (1 - ph) + 2; x.beginPath(); x.arc(w / 2, 700, 100 + ph * 760, 0, TAU); x.stroke(); }
    glow(x, w / 2, 700, 460, `rgba(255,150,40,${0.35 + 0.1 * Math.sin(lt * 8)})`); A.drawDrum(x, w / 2, 700, 160, t, { bright: 0.95 + 0.15 * Math.sin(lt * 8), vib: 2.4, spin: 1.4 });
    const a = easeBack((lt - 0.3) / 0.5, 2.2); x.save(); x.translate(w / 2, 1080); x.scale(Math.max(a, 0.001), Math.max(a, 0.001)); x.font = '150px Bang'; x.textAlign = 'center'; x.lineJoin = 'round'; x.shadowColor = '#ff7a2a'; x.shadowBlur = 50 * flick(t, 6, 9); x.lineWidth = 30; x.strokeStyle = INK; x.strokeText('RETURN CYCLE', 0, 0); x.fillStyle = '#ffd84a'; x.fillText('RETURN CYCLE', 0, 0); x.restore();
    L.text(x, `SEASON 1 · EPISODE ${spec.ep} · PART ${spec.part} OF 6`, w / 2, 1170, 40, '#9fc4d0', { align: 'center', stroke: INK, sw: 8 });
    const tag = spec.tagline || 'Every night, something comes back.', n = Math.floor(clamp((lt - 0.9) / 1.2) * tag.length); L.text(x, tag.slice(0, n), w / 2, 1260, 52, '#f4ead6', { align: 'center', italic: true, stroke: INK, sw: 10 });
    const cb = easeBack((lt - 1.8) / 0.4, 2); if (cb > 0) { const s2 = cb * (1 + 0.03 * Math.sin(lt * 6)); x.save(); x.translate(w / 2, 1480); x.rotate(-0.02); x.scale(s2, s2); x.fillStyle = '#ffd84a'; x.fillRect(-340, -50, 680, 100); A.ink(x, 7); x.strokeRect(-340, -50, 680, 100); L.text(x, (spec.next || 'NEXT NIGHT AT 2:17').toUpperCase(), 0, 20, 46, INK, { align: 'center' }); x.restore(); }
    A.drawClock(x, w / 2, 1700, 58, 17); } });

// ---- lettering: narration -> caption boxes, spoken lines -> bubbles
lines.forEach((l, i) => {
  const p = panelsDef.find(pp => pp.lines.includes(i)), nxt = lines[i + 1], t1 = Math.min(l.end + 0.55, nxt ? nxt.start - 0.04 : l.end + 0.55);
  if (!spoken(l)) S.letters.push({ page: p.page, type: 'cap', line: i, x: GX + 50, yb: p.y + PH - 36, w: 880, size: 50, rot: ((i * 13) % 5 - 2) * 0.004, t1 });
  else { const two = p.kind === 'two'; const who = l.who; const aWho = p.arg; const px = two ? (who === aWho ? GX + 300 : GX + 720) : GX + 540; S.letters.push({ page: p.page, type: 'bub', line: i, x: px, y: p.y + 150, w: 560, size: 52, tail: [two ? (who === aWho ? -20 : 20) : -20, 150], rot: ((i * 7) % 5 - 2) * 0.006, t1 }); }
});

// ---- camera: a scrolling stack; the active panel sits mid-screen with the previous one above it
const cam = (page, t, o) => S.cams.push(Object.assign({ page, t, rect: null }, o));
for (let pg = 0; pg < nPages; pg++) { const ps = panelsDef.filter(p => p.page === pg);
  ps.forEach((p, k) => { const t0 = k === 0 ? (pg === 0 ? 0 : S.pages[pg].t0) : p.enter - 0.1;
    if (k === 0) cam(pg, t0, { view: { cx: 540, cy: 889, s: 1.08 }, push: 0.06, hold: 4, dur: 0.01 });
    else cam(pg, t0, { view: { cx: 540, cy: p.y + 470, s: 1.1 }, push: 0.06, hold: 4, dur: 0.6, ease: 'back' }); }); }
cam(END, P_END, { dur: 0.01 });

// ---- fx + audio events
const R = L.rng(spec.seed || 7);
panelsDef.forEach((p, pi) => { const t = p.enter, big = p.kind === 'drum' || p.tense;
  S.shakes.push({ t, amp: big ? 20 : 9, dur: 0.4 });
  if (p.tense || p.kind === 'mem' || p.kind === 'title') { S.glitches.push({ t: t + 0.02, dur: 0.28 }); S.flashes.push({ t, dur: 0.4, a: 0.5 }); }
  const lvl = { drum: 1.0, place: 0.4, face: 0.3, two: 0.3, obj: 0.35, mem: 1.1, clock: 0.8, title: 0.6, sil: 0.35, hands: 0.4 }[p.kind] || 0.3; api.ev(Math.max(0.05, t), 'hum', { level: lvl * (p.tense ? 1.4 : 1) });
  if (p.kind === 'drum') S.rings.push({ page: p.page, t, x: 540, y: p.y + PH / 2, dur: 1.7, r: 1000, n: 3 });
  if (p.kind === 'obj' && (p.arg === 'ring' || p.arg === 'tagback')) api.ev(t + 0.2, 'sparkle');
  if (p.kind === 'clock') api.ev(t + 0.9, 'tick');
  if (p.kind === 'mem') api.ev(t + 1.6, 'sparkle');
  if (p.tense) S.beats.push({ t0: t, t1: Math.min(t + 6, P_END), bpm: 78, a: 1 });
});
S.beats.push({ t0: Math.max(0, lastEnd - 5), t1: P_END, bpm: 86, a: 1 });
if (spec.lullaby) api.ev(lines[lines.length - 1].start - 0.2, 'lullaby');
if (spec.stinger !== false) api.ev(lines[Math.max(0, lines.length - 2)].end, 'stinger');
api.ev(0.2, 'hum', { level: 0.35 }); api.ev(P_END + 0.3, 'hum', { level: 1.0 }); api.ev(P_END + 0.3, 'logo');
S.shakes.push({ t: P_END + 0.3, amp: 10, dur: 0.45 }); S.flashes.push({ t: P_END + 0.3, dur: 0.4, col: '#ffb44a', a: 0.35 });
S.rings.push({ page: END, t: P_END + 0.3, x: 540, y: 700, dur: 1.8, r: 900, n: 3 });
S.events.push({ t: 0, type: 'meta', beats: S.beats });
};
