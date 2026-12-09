// Three.js finishing pass: node engine/fx3d.mjs episodes/<id> [--preview t1,t2,...]
// Reads <ep>/video_silent.mp4 (+cuts.json), writes <ep>/video_fx.mp4, then muxes the episode's existing audio into <ep>/final_3d.mp4.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const ep = path.resolve(process.argv[2]);
const pv = process.argv.indexOf('--preview');
const FPS = 30, W = 1080, H = 1920;
const spec = JSON.parse(fs.readFileSync(path.join(ep, 'script.json'), 'utf8'));
const cuts = fs.existsSync(path.join(ep, 'cuts.json')) ? JSON.parse(fs.readFileSync(path.join(ep, 'cuts.json'), 'utf8')) : [];
const paper = (spec.kits || []).some(k => k.includes('paper'));
// paper kit already has its own grain + displacement, so keep the finishing pass lighter there
const params = Object.assign(paper ? { grain: 0.018, bloom: 0.16, dustAlpha: 0.26 } : {}, spec.fx3d || {});
const seed = [...path.basename(ep)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.setContent('<!doctype html><html><body style="margin:0;background:#000"></body></html>');
// three.js bundled to a classic script (engine/three.iife.js) so it loads from setContent
await page.addScriptTag({ path: path.resolve('engine/three.iife.js') });
await page.addScriptTag({ path: path.resolve('engine/fx3d.js') });
await page.evaluate(a => window.fx.init(a), { w: W, h: H, seed, params, cuts });
const gl = await page.evaluate(() => { const c = document.createElement('canvas'); const g = c.getContext('webgl2'); return g ? 'webgl2 ok' : 'NO WEBGL2'; });
console.log(gl, errors.length ? 'ERRORS: ' + errors.join(' | ') : '');

const tmp = path.join(ep, '_fxtmp'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
const src = path.join(ep, 'video_silent.mp4');
const shot = async (t, b64) => { await page.evaluate(([b, t]) => window.fx.frame(b, t), [b64, t]); return page.screenshot({ type: 'jpeg', quality: 93 }); };

if (pv > 0) {
  const times = process.argv[pv + 1].split(',').map(Number);
  fs.mkdirSync(path.join(ep, 'preview'), { recursive: true });
  for (const t of times) {
    const f = path.join(tmp, `p${t}.jpg`);
    spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(t), '-i', src, '-frames:v', '1', '-q:v', '2', f]);
    const buf = await shot(t, fs.readFileSync(f).toString('base64'));
    fs.writeFileSync(path.join(ep, 'preview', `fx_t${t.toFixed(1)}.jpg`), buf);
  }
  console.log('fx preview frames:', times.length, errors.length ? 'ERRORS: ' + [...new Set(errors)].join(' | ') : 'no errors');
  fs.rmSync(tmp, { recursive: true, force: true }); await browser.close(); process.exit(0);
}

spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-q:v', '2', path.join(tmp, '%05d.jpg')], { stdio: 'inherit' });
const total = fs.readdirSync(tmp).filter(f => f.endsWith('.jpg')).length;
const out = path.join(ep, 'video_fx.mp4');
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now();
for (let f = 0; f < total; f++) {
  const b64 = fs.readFileSync(path.join(tmp, String(f + 1).padStart(5, '0') + '.jpg')).toString('base64');
  const buf = await shot(f / FPS, b64);
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (f % 150 === 0) console.log(`fx frame ${f}/${total} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
}
ff.stdin.end();
await new Promise(r => ff.on('close', r));
await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });
// reuse the already-mixed, loudness-normalized audio from final.mp4 (video length is identical)
const audioFrom = path.join(ep, 'final.mp4');
if (fs.existsSync(audioFrom)) {
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', out, '-i', audioFrom, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', '-shortest', path.join(ep, 'final_3d.mp4')], { stdio: 'inherit' });
  console.log(r.status === 0 ? 'final_3d.mp4 written' : 'mux failed');
}
console.log('fx pass done', total, 'frames', errors.length ? 'ERRORS: ' + [...new Set(errors)].join(' | ') : 'no errors');
