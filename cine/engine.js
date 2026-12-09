// Cinematic 2.5D engine on Three.js: depth-layered "diorama" scenes, scripted camera, 3D motes, bloom/grade post, serif captions.
// Scenes live in window.SCENES = { id: (E) => ({ cam(t,d), update(t,d) }) }  (t = seconds since the scene started, d = its length)
(function () {
  const T = window.THREE, W = 1080, H = 1920, FOV = 40;
  const D = (H / 2) / Math.tan((FOV / 2) * Math.PI / 180);
  const E = (window.CINE = { W, H, D, T });
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t = clamp(t), t * t * (3 - 2 * t));
  const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeInOut = t => (t = clamp(t), t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const rng = s => () => ((s = (s + 0x6D2B79F5) >>> 0), ((s ^ (s >>> 15)) * (1 | s) >>> 0) / 4294967296 || 0.0001);
  Object.assign(E, { clamp, lerp, ease, easeOut, easeInOut, rng });

  let renderer, scene3, cam, rtMain, rtA, rtB, comp, bright, blurH, blurV, ocam, capScene, capCv, capCtx, capTex;
  let cur = null, curId = null, segs = [], tl, spec, chunks = [], lastKey = '';

  E.init = function (sp, timeline) {
    spec = sp; tl = timeline;
    renderer = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.autoClear = true;
    renderer.outputColorSpace = T.LinearSRGBColorSpace;
    document.body.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = `width:${W}px;height:${H}px;display:block`;
    cam = new T.PerspectiveCamera(FOV, W / H, 5, D * 6); cam.position.set(0, 0, D);
    scene3 = new T.Scene();

    const RT = (w, h, depth) => new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: !!depth });
    rtMain = RT(W, H); rtA = RT(W / 4 | 0, H / 4 | 0); rtB = RT(W / 4 | 0, H / 4 | 0);
    const quad = new T.PlaneGeometry(2, 2); ocam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
    const pass = (frag, uniforms) => { const m = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
      const sc = new T.Scene(); sc.add(new T.Mesh(quad, m)); return { sc, m }; };
    const bw = W / 4 | 0, bh = H / 4 | 0, P = Object.assign({ bloom: 0.36, thresh: 0.72, grain: 0.03, vignette: 0.34, sat: 1.06, contrast: 1.05, ca: 0.0007 }, spec.post || {});
    E.P = P;
    bright = pass(`varying vec2 vUv; uniform sampler2D tex; uniform float th;
      void main(){ vec3 c = texture2D(tex, vUv).rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); float k = smoothstep(th, th + 0.25, l); gl_FragColor = vec4(c * k, 1.0); }`,
      { tex: { value: null }, th: { value: P.thresh } });
    const blurFrag = `varying vec2 vUv; uniform sampler2D tex; uniform vec2 dir;
      void main(){ vec3 s = texture2D(tex, vUv).rgb * 0.2270270270;
        s += (texture2D(tex, vUv + dir * 1.3846153846).rgb + texture2D(tex, vUv - dir * 1.3846153846).rgb) * 0.3162162162;
        s += (texture2D(tex, vUv + dir * 3.2307692308).rgb + texture2D(tex, vUv - dir * 3.2307692308).rgb) * 0.0702702703;
        gl_FragColor = vec4(s, 1.0); }`;
    blurH = pass(blurFrag, { tex: { value: null }, dir: { value: new T.Vector2(2.6 / bw, 0) } });
    blurV = pass(blurFrag, { tex: { value: null }, dir: { value: new T.Vector2(0, 2.6 / bh) } });
    comp = pass(`varying vec2 vUv; uniform sampler2D tex, bloom; uniform float bloomK, ca, grain, vig, sat, con, time; uniform vec2 res; uniform vec4 fade; uniform vec3 tint;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){
        vec2 c = vUv - 0.5; float r2 = dot(c, c); vec2 off = c * ca * (1.0 + r2 * 3.0);
        vec3 col = vec3(texture2D(tex, vUv + off).r, texture2D(tex, vUv).g, texture2D(tex, vUv - off).b);
        col += texture2D(bloom, vUv).rgb * bloomK;
        col *= tint;
        col = (col - 0.5) * con + 0.5;
        float l = dot(col, vec3(0.2126, 0.7152, 0.0722)); col = mix(vec3(l), col, sat);
        col *= 1.0 - vig * smoothstep(0.10, 0.60, r2);
        col = mix(col, fade.rgb, fade.a);
        float n = hash(vUv * res + fract(time * 7.13)) - 0.5; col += n * grain * (1.0 - l * 0.6);
        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0); }`,
      { tex: { value: null }, bloom: { value: null }, bloomK: { value: P.bloom }, ca: { value: P.ca }, grain: { value: P.grain }, vig: { value: P.vignette },
        sat: { value: P.sat }, con: { value: P.contrast }, time: { value: 0 }, res: { value: new T.Vector2(W, H) }, fade: { value: new T.Vector4(0, 0, 0, 0) }, tint: { value: new T.Vector3(1, 1, 1) } });

    // caption overlay (drawn after post so text stays crisp)
    capCv = document.createElement('canvas'); capCv.width = W; capCv.height = H; capCtx = capCv.getContext('2d');
    capTex = new T.CanvasTexture(capCv); capTex.minFilter = T.LinearFilter; capTex.generateMipmaps = false;
    capScene = new T.Scene();
    capScene.add(new T.Mesh(quad, new T.ShaderMaterial({ vertexShader: VS, transparent: true, depthTest: false, uniforms: { tex: { value: capTex } },
      fragmentShader: `varying vec2 vUv; uniform sampler2D tex; void main(){ vec4 c = texture2D(tex, vUv); gl_FragColor = c; }` })));

    // scene segments: consecutive lines sharing a scene id; cuts land just before the narration of the new scene
    segs = [];
    tl.lines.forEach(l => { const s = segs[segs.length - 1]; if (s && s.id === l.scene) s.endLine = l; else segs.push({ id: l.scene, startLine: l, endLine: l }); });
    segs.forEach((s, i) => { s.start = i === 0 ? 0 : Math.max(0.5, s.startLine.start - 0.14); });
    segs.forEach((s, i) => { s.end = i + 1 < segs.length ? segs[i + 1].start : tl.duration + 2; });
    E.cuts = segs.slice(1).map(s => s.start);

    // caption chunks: up to 5 words, breaking at punctuation
    let cc = [];
    tl.words.forEach(w => { cc.push(w); if (cc.length >= 5 || /[.,;:!?—…]$/.test(w.w) && cc.length >= 2) { chunks.push(cc); cc = []; } });
    if (cc.length) chunks.push(cc);
    return { segs, cuts: E.cuts };
  };

  // ---------- scene building blocks ----------
  E.layer = function (o) {
    const w = o.w || 1200, h = o.h || 2000, s = (D - o.z) / D;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const ctx = cv.getContext('2d');
    const tex = new T.CanvasTexture(cv); tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
    const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, opacity: o.opacity == null ? 1 : o.opacity,
      blending: o.add ? T.AdditiveBlending : T.NormalBlending, toneMapped: false });
    const paint = t => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); ctx.translate(w / 2, h / 2); o.draw(ctx, w, h, t); tex.needsUpdate = true; };
    const mesh = new T.Mesh(new T.PlaneGeometry(w * s, h * s), mat); mesh.renderOrder = Math.round(o.z); mesh.position.set((o.x || 0) * s, -(o.y || 0) * s, o.z);
    const L = { mesh, tex, cv, ctx, w, h, s, z: o.z, mat,
      redraw(t) { paint(t); return L; },
      at(x, y, sc, rot, op) { mesh.position.set(x * s, -y * s, o.z); if (sc != null) mesh.scale.setScalar(sc); if (rot != null) mesh.rotation.z = rot; if (op != null) mat.opacity = op; return L; } };
    paint(0);
    cur.root.add(mesh); cur.layers.push(L); return L;
  };

  // 3D motes: pollen, dust, fireflies, smoke puffs. Ranges are in design px at their own depth.
  E.motes = function (o) {
    const n = o.n || 60, r = rng(o.seed || 7), pos = new Float32Array(n * 3), aR = new Float32Array(n * 4), aY = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const z = lerp(o.z[0], o.z[1], r()), s = (D - z) / D, y0 = -o.y[1] * s, y1 = -o.y[0] * s;
      pos[i * 3] = lerp(o.x[0], o.x[1], r()) * s; pos[i * 3 + 1] = lerp(y0, y1, r()); pos[i * 3 + 2] = z;
      aR.set([r(), r(), 0.55 + r() * 0.95, 0.5 + r() * 0.5], i * 4); aY.set([y0, Math.max(1, y1 - y0)], i * 2);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aR', new T.BufferAttribute(aR, 4)); g.setAttribute('aY', new T.BufferAttribute(aY, 2));
    const col = new T.Color(o.color || '#fff2c8');
    const m = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: o.add === false ? T.NormalBlending : T.AdditiveBlending,
      uniforms: { uT: { value: 0 }, uK: { value: D }, uVy: { value: o.vy == null ? 14 : o.vy }, uVx: { value: o.vx || 0 }, uSw: { value: o.sway == null ? 30 : o.sway },
        uA: { value: o.alpha == null ? 0.6 : o.alpha }, uSize: { value: o.size || 14 }, uC: { value: new T.Vector3(col.r, col.g, col.b) }, uGrow: { value: o.grow || 0 } },
      vertexShader: `attribute vec4 aR; attribute vec2 aY; uniform float uT,uK,uVy,uVx,uSw,uA,uSize,uGrow; varying float vA;
        void main(){ vec3 p = position; float sp = 0.4 + aR.y; float u = fract((p.y - aY.x) / aY.y + uVy * uT * sp / aY.y);
          p.y = aY.x + u * aY.y; p.x += sin(uT * 0.5 * sp + aR.x * 6.283) * uSw + uVx * uT * sp;
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
          gl_PointSize = max(1.0, uSize * aR.z * (1.0 + uGrow * u) * uK / -mv.z);
          vA = uA * aR.w * smoothstep(0.0, 0.12, u) * smoothstep(1.0, 0.8, u) * (0.7 + 0.3 * sin(uT * 1.7 + aR.x * 40.0)); }`,
      fragmentShader: `varying float vA; uniform vec3 uC; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, d); a *= a * vA; if (a < 0.003) discard; gl_FragColor = vec4(uC, a); }` });
    const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = Math.round(o.order == null ? (o.z[0] + o.z[1]) / 2 : o.order);
    cur.root.add(pts); cur.motes.push(m); return pts;
  };

  function buildScene(seg) {
    if (cur) { scene3.remove(cur.root); cur.layers.forEach(L => { L.tex.dispose(); L.mesh.geometry.dispose(); L.mat.dispose(); }); cur.motes.forEach(m => m.dispose()); }
    cur = { root: new T.Group(), layers: [], motes: [] }; scene3.add(cur.root);
    cur.api = window.SCENES[seg.id](E, seg) || {}; curId = seg.id + '@' + seg.start;
  }

  // ---------- captions / hook / end card ----------
  function wrap(ctx, words, maxW) {
    const lines = [[]]; let w = 0; const sp = ctx.measureText(' ').width;
    words.forEach(x => { const ww = ctx.measureText(x.w).width; if (w + ww > maxW && lines[lines.length - 1].length) { lines.push([]); w = 0; } lines[lines.length - 1].push(x); w += ww + sp; });
    return lines;
  }
  function overlay(t) {
    const hook = spec.hook, end = spec.end, hA = hook ? clamp(Math.min((t - 0.25) / 0.45, (3.7 - t) / 0.5)) : 0;
    const eA = end ? clamp((t - (tl.duration - 2.7)) / 0.6) : 0;
    let ci = -1, wi = -1;
    for (let i = 0; i < chunks.length; i++) { const c = chunks[i]; if (t >= c[0].start - 0.05 && t < c[c.length - 1].end + 0.28) { ci = i; for (let j = 0; j < c.length; j++) if (t >= c[j].start) wi = j; break; } }
    let cA = 0; if (ci >= 0) { const c = chunks[ci]; cA = clamp(Math.min((t - (c[0].start - 0.05)) / 0.12, (c[c.length - 1].end + 0.28 - t) / 0.18)); }
    if (eA > 0.01) cA *= 1 - eA;
    const key = [ci, wi, Math.round(cA * 12), Math.round(hA * 12), Math.round(eA * 12)].join('|');
    if (key === lastKey) return; lastKey = key;
    const ctx = capCtx; ctx.clearRect(0, 0, W, H); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    if (hA > 0.01 && hook) {
      ctx.save(); ctx.globalAlpha = hA * 0.62; ctx.shadowColor = 'rgba(14,8,28,1)'; ctx.shadowBlur = 70; ctx.fillStyle = 'rgba(14,8,28,.9)'; ctx.fillRect(110, 400, 860, 270); ctx.restore();
      ctx.save(); ctx.globalAlpha = hA; ctx.shadowColor = 'rgba(10,8,30,.85)'; ctx.shadowBlur = 26;
      ctx.letterSpacing = '12px'; ctx.font = '600 38px Gar'; ctx.fillStyle = '#f0c25e'; ctx.fillText(hook.kicker, W / 2 + 6, 430);
      ctx.letterSpacing = '3px'; ctx.font = '600 78px Gar'; ctx.fillStyle = '#fff6e2';
      hook.lines.forEach((l, i) => { let sz = 78; ctx.font = `600 ${sz}px Gar`; while (ctx.measureText(l).width > 940 && sz > 40) { sz -= 3; ctx.font = `600 ${sz}px Gar`; } ctx.fillText(l, W / 2, 560 + i * 100); }); ctx.restore();
    }
    if (ci >= 0 && cA > 0.01) {
      const c = chunks[ci]; ctx.save(); ctx.globalAlpha = cA; ctx.font = 'italic 500 66px Gar'; ctx.letterSpacing = '0px';
      const lines = wrap(ctx, c, 900), lh = 84, y0 = 1400 - (lines.length - 1) * lh * 0.5; ctx.textAlign = 'left';
      lines.forEach((ln, li) => {
        const sp = ctx.measureText(' ').width, tw = ln.reduce((a, x) => a + ctx.measureText(x.w).width, 0) + sp * (ln.length - 1); let x = (W - tw) / 2;
        ln.forEach(wd => { const idx = c.indexOf(wd), on = idx === wi;
          ctx.shadowColor = 'rgba(8,6,24,.9)'; ctx.shadowBlur = 18; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(12,8,30,.55)'; ctx.strokeText(wd.w, x, y0 + li * lh);
          ctx.shadowColor = on ? 'rgba(255,200,90,.9)' : 'rgba(8,6,24,.9)'; ctx.shadowBlur = on ? 26 : 12; ctx.fillStyle = on ? '#ffd98a' : '#fff6e2'; ctx.fillText(wd.w, x, y0 + li * lh);
          x += ctx.measureText(wd.w).width + sp; });
      }); ctx.restore();
    }
    if (eA > 0.01 && end) {
      ctx.save(); ctx.globalAlpha = eA; ctx.shadowColor = 'rgba(10,8,30,.9)'; ctx.shadowBlur = 24;
      ctx.letterSpacing = '4px'; ctx.font = 'italic 600 66px Gar'; ctx.fillStyle = '#f6cf7a'; ctx.fillText(end.title, W / 2, 880);
      ctx.fillStyle = 'rgba(240,194,94,.9)'; ctx.fillRect(W / 2 - 120, 930, 240, 3);
      ctx.letterSpacing = '2px'; ctx.font = '500 38px Gar'; ctx.fillStyle = '#fff6e2'; ctx.fillText(end.sub, W / 2, 1010); ctx.restore();
    }
    capTex.needsUpdate = true;
  }

  // ---------- frame ----------
  E.render = function (t) {
    t = Math.max(0, t);
    let seg = segs[0]; for (const s of segs) if (t >= s.start) seg = s;
    if (curId !== seg.id + '@' + seg.start) buildScene(seg);
    const lt = t - seg.start, d = seg.end - seg.start;
    if (cur.api.update) cur.api.update(lt, d);
    const c = cur.api.cam ? cur.api.cam(lt, d) : { x: 0, y: 0, z: D };
    cam.fov = c.fov || FOV; cam.updateProjectionMatrix(); cam.position.set(c.x || 0, c.y || 0, c.z == null ? D : c.z);
    cam.lookAt(c.lx || 0, c.ly || 0, c.lz == null ? -3000 : c.lz); if (c.roll) cam.rotation.z += c.roll; cam.updateMatrixWorld();
    const K = H / (2 * Math.tan((cam.fov / 2) * Math.PI / 180)); cur.motes.forEach(m => { m.uniforms.uT.value = t; m.uniforms.uK.value = K; });

    // transitions: dip to warm light around each cut; slow fade in at the start; dark fade under the end card
    let fa = 0, fc = [1, 0.93, 0.8];
    for (const tc of E.cuts) { const a = clamp((t - (tc - 0.3)) / 0.3), b = clamp(1 - (t - tc) / 0.45); if (t >= tc - 0.3 && t <= tc + 0.45) fa = Math.max(fa, 0.94 * ease(t < tc ? a : b)); }
    if (t < 0.9) { fa = Math.max(fa, 1 - ease(t / 0.9)); if (fa === 1 - ease(t / 0.9)) fc = [0.05, 0.05, 0.12]; }
    const endA = spec.end ? clamp((t - (tl.duration - 2.7)) / 0.8) * 0.62 : 0; let fr = fc;
    if (endA > fa) { fa = endA; fr = [0.04, 0.04, 0.1]; }
    const f = comp.m.uniforms.fade.value; f.set(fr[0], fr[1], fr[2], fa);
    comp.m.uniforms.time.value = t; comp.m.uniforms.bloomK.value = E.P.bloom * (cur.api.bloom ? cur.api.bloom(lt, d) : 1);
    if (cur.api.tint) comp.m.uniforms.tint.value.set(...cur.api.tint(lt, d)); else comp.m.uniforms.tint.value.set(1, 1, 1);

    renderer.setRenderTarget(rtMain); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene3, cam);
    const run = (ps, src, dst) => { ps.m.uniforms.tex.value = src; renderer.setRenderTarget(dst); renderer.render(ps.sc, ocam); };
    run(bright, rtMain.texture, rtA); run(blurH, rtA.texture, rtB); run(blurV, rtB.texture, rtA); run(blurH, rtA.texture, rtB); run(blurV, rtB.texture, rtA);
    comp.m.uniforms.tex.value = rtMain.texture; comp.m.uniforms.bloom.value = rtA.texture;
    renderer.setRenderTarget(null); renderer.render(comp.sc, ocam);
    overlay(t); renderer.autoClear = false; renderer.render(capScene, ocam); renderer.autoClear = true;
  };
  E.total = () => tl.duration;
})();
