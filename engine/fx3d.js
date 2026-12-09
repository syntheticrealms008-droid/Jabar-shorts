// Three.js finishing pass. Takes a finished 2D frame as a texture and adds real 3D depth + cinematic polish:
//  - frame lives on a plane in a perspective scene; camera drifts slowly (parallax) and settles on each cut
//  - a layer of soft dust/bokeh particles floats in FRONT of the frame at different depths (true parallax)
//  - post stack: bloom (bright-pass + separable blur), chromatic-aberration pulse on cuts, grade, vignette, grain
// Usage from the driver: fx.init({w,h,seed,params,cuts}); await fx.frame(b64jpeg, t);
(function () {
  const T = window.THREE;
  const fx = (window.fx = {});

  fx.init = function ({ w, h, seed, params, cuts }) {
    const P = Object.assign({ bloom: 0.22, thresh: 0.86, ca: 0.0006, caKick: 0.0042, grain: 0.035, vignette: 0.30,
      sat: 1.07, contrast: 1.05, sway: 1.0, dust: 120, dustAlpha: 0.30, overscan: 1.07 }, params || {});
    fx.P = P; fx.w = w; fx.h = h; fx.cuts = cuts || [];

    const renderer = (fx.renderer = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }));
    renderer.setPixelRatio(1); renderer.setSize(w, h, false);
    renderer.outputColorSpace = T.LinearSRGBColorSpace;           // we work in display space: the source is already sRGB
    document.body.style.margin = '0'; document.body.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = `width:${w}px;height:${h}px;display:block`;

    // --- scene: frame plane + dust, perspective camera framed so the plane fills the view at rest ---
    const FOV = 38, D = (h / 2) / Math.tan((FOV / 2) * Math.PI / 180);
    fx.D = D;
    const cam = (fx.cam = new T.PerspectiveCamera(FOV, w / h, 10, D * 4));
    cam.position.set(0, 0, D);
    const scene = (fx.scene = new T.Scene());
    const tex = (fx.tex = new T.Texture()); tex.colorSpace = T.LinearSRGBColorSpace; tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
    const plane = new T.Mesh(new T.PlaneGeometry(w * P.overscan, h * P.overscan), new T.MeshBasicMaterial({ map: tex, toneMapped: false }));
    scene.add(plane);

    // dust / bokeh motes (deterministic from seed), all in front of the plane
    let s = seed >>> 0 || 1; const rnd = () => ((s = (s + 0x6D2B79F5) >>> 0), ((s ^ (s >>> 15)) * (1 | s) >>> 0) / 4294967296);
    const N = P.dust, pos = new Float32Array(N * 3), meta = new Float32Array(N * 4); // size, phase, speed, depthFade
    fx.dust = [];
    for (let i = 0; i < N; i++) {
      const z = 80 + rnd() * 1100;
      fx.dust.push({ x: (rnd() - 0.5) * w * 1.5, y: (rnd() - 0.5) * h * 1.4, z, ph: rnd() * 6.283, sp: 14 + rnd() * 34, sz: 9 + rnd() * 26 + z * 0.012 });
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('aSize', new T.BufferAttribute(new Float32Array(N), 1));
    g.setAttribute('aAlpha', new T.BufferAttribute(new Float32Array(N), 1));
    const dustMat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false,
      uniforms: { uD: { value: D }, uColor: { value: new T.Color('#fff2d2') } },
      vertexShader: `attribute float aSize; attribute float aAlpha; varying float vA; uniform float uD;
        void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize * uD / -mv.z; vA = aAlpha; }`,
      fragmentShader: `varying float vA; uniform vec3 uColor;
        void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.35, d) * vA;
          // faint rim = bokeh disc look
          a += smoothstep(0.62, 0.9, d) * smoothstep(1.0, 0.9, d) * vA * 0.35; if (a < 0.003) discard; gl_FragColor = vec4(uColor, a); }`
    });
    fx.dustPts = new T.Points(g, dustMat); fx.dustPts.frustumCulled = false; scene.add(fx.dustPts);

    // --- post targets ---
    const RT = (ww, hh) => new T.WebGLRenderTarget(ww, hh, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
    fx.rtMain = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    const bw = Math.round(w / 4), bh = Math.round(h / 4);
    fx.rtA = RT(bw, bh); fx.rtB = RT(bw, bh); fx.bw = bw; fx.bh = bh;
    const quadGeo = new T.PlaneGeometry(2, 2), ocam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
    const pass = (frag, uniforms) => { const m = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
      const sc = new T.Scene(); sc.add(new T.Mesh(quadGeo, m)); return { sc, m }; };
    fx.bright = pass(`varying vec2 vUv; uniform sampler2D tex; uniform float th;
      void main(){ vec3 c = texture2D(tex, vUv).rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); float k = smoothstep(th, th + 0.14, l); gl_FragColor = vec4(c * k, 1.0); }`,
      { tex: { value: null }, th: { value: P.thresh } });
    const blurFrag = `varying vec2 vUv; uniform sampler2D tex; uniform vec2 dir;
      void main(){ vec3 s = texture2D(tex, vUv).rgb * 0.2270270270;
        s += (texture2D(tex, vUv + dir * 1.3846153846).rgb + texture2D(tex, vUv - dir * 1.3846153846).rgb) * 0.3162162162;
        s += (texture2D(tex, vUv + dir * 3.2307692308).rgb + texture2D(tex, vUv - dir * 3.2307692308).rgb) * 0.0702702703;
        gl_FragColor = vec4(s, 1.0); }`;
    fx.blurH = pass(blurFrag, { tex: { value: null }, dir: { value: new T.Vector2(2.2 / bw, 0) } });
    fx.blurV = pass(blurFrag, { tex: { value: null }, dir: { value: new T.Vector2(0, 2.2 / bh) } });
    fx.comp = pass(`varying vec2 vUv; uniform sampler2D tex; uniform sampler2D bloom; uniform float bloomK, ca, grain, vig, sat, con, time; uniform vec2 res;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){
        vec2 c = vUv - 0.5; float r2 = dot(c, c);
        vec2 off = c * ca * (1.0 + r2 * 3.0);                      // chromatic aberration grows toward the edges
        vec3 col = vec3(texture2D(tex, vUv + off).r, texture2D(tex, vUv).g, texture2D(tex, vUv - off).b);
        col += texture2D(bloom, vUv).rgb * bloomK;                 // glow
        col = (col - 0.5) * con + 0.5;                              // contrast
        float l = dot(col, vec3(0.2126, 0.7152, 0.0722)); col = mix(vec3(l), col, sat);  // saturation
        col *= 1.0 - vig * smoothstep(0.12, 0.62, r2);              // vignette
        float n = hash(vUv * res + fract(time * 7.13)) - 0.5; col += n * grain * (1.0 - l * 0.6);   // film grain, lighter in highlights
        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0); }`,
      { tex: { value: null }, bloom: { value: null }, bloomK: { value: P.bloom }, ca: { value: P.ca }, grain: { value: P.grain }, vig: { value: P.vignette },
        sat: { value: P.sat }, con: { value: P.contrast }, time: { value: 0 }, res: { value: new T.Vector2(w, h) } });
    fx.ocam = ocam;
  };

  // pulse = 1 on a cut, decaying to 0; used for the chromatic kick + bloom swell + camera settle
  fx.pulse = (t) => { let p = 0; for (const c of fx.cuts) if (t >= c) p = Math.max(p, Math.exp(-(t - c) / 0.14)); return p; };

  fx.frame = async function (b64, t) {
    const P = fx.P, D = fx.D, r = fx.renderer;
    const img = new Image(); img.src = 'data:image/jpeg;base64,' + b64; await img.decode();
    fx.tex.image = img; fx.tex.needsUpdate = true;

    // camera: slow Lissajous drift = parallax; a small push-and-settle on every cut
    const p = fx.pulse(t), sw = P.sway;
    const kick = p * p;                                            // sharper than the chroma pulse
    fx.cam.position.set(Math.sin(t * 0.62) * 0.016 * D * sw, Math.cos(t * 0.47) * 0.011 * D * sw, D * (1 - 0.012 * kick));
    fx.cam.lookAt(0, 0, 0);
    fx.cam.rotation.z += Math.sin(t * 0.31) * 0.004 * sw + kick * 0.006;
    fx.cam.updateMatrixWorld();

    // dust: drift up + sideways wobble, wrap around; fade near the camera so nothing pops
    const pos = fx.dustPts.geometry.attributes.position, sz = fx.dustPts.geometry.attributes.aSize, al = fx.dustPts.geometry.attributes.aAlpha;
    const H = fx.h * 1.4;
    fx.dust.forEach((d, i) => {
      const y = ((d.y + t * d.sp + H / 2) % H + H) % H - H / 2;
      pos.setXYZ(i, d.x + Math.sin(t * 0.8 + d.ph) * 38, y, d.z);
      sz.setX(i, d.sz);
      const edge = Math.min(1, (H / 2 - Math.abs(y)) / 160);                 // soften at the wrap edges
      al.setX(i, P.dustAlpha * edge * (0.55 + 0.45 * Math.sin(t * 1.3 + d.ph)) * (d.z > 900 ? 0.6 : 1));
    });
    pos.needsUpdate = sz.needsUpdate = al.needsUpdate = true;

    r.setRenderTarget(fx.rtMain); r.render(fx.scene, fx.cam);
    const run = (ps, src, dst) => { ps.m.uniforms.tex.value = src; r.setRenderTarget(dst); r.render(ps.sc, fx.ocam); };
    run(fx.bright, fx.rtMain.texture, fx.rtA);
    run(fx.blurH, fx.rtA.texture, fx.rtB); run(fx.blurV, fx.rtB.texture, fx.rtA);
    run(fx.blurH, fx.rtA.texture, fx.rtB); run(fx.blurV, fx.rtB.texture, fx.rtA);   // two blur rounds = wide, soft glow
    const u = fx.comp.m.uniforms;
    u.tex.value = fx.rtMain.texture; u.bloom.value = fx.rtA.texture;
    u.ca.value = P.ca + P.caKick * p; u.bloomK.value = P.bloom * (1 + 0.5 * p); u.time.value = t;
    r.setRenderTarget(null); r.render(fx.comp.sc, fx.ocam);
  };
})();
