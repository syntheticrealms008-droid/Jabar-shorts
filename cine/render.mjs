// Render a cinematic episode: node cine/render.mjs <dir> [--preview t1,t2,...]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const dir = path.resolve(process.argv[2]), FPS = 30;
const pv = process.argv.indexOf('--preview');
const spec = JSON.parse(fs.readFileSync(path.join(dir, 'script.json'), 'utf8'));
const tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'), 'utf8'));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-gl=angle'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto('file://' + path.resolve('cine/stage.html'));
await page.addScriptTag({ path: path.resolve('engine/three.iife.js') });
await page.addScriptTag({ path: path.resolve('cine/engine.js') });
await page.addScriptTag({ path: path.resolve('cine/kit.js') });
await page.addScriptTag({ path: path.resolve('cine/chars.js') });
await page.addScriptTag({ path: path.resolve('cine/lib.js') });
await page.addScriptTag({ path: path.join(dir, 'scenes.js') });
await page.evaluate(async () => { for (const f of ['500 66px Gar', 'italic 500 66px Gar', '600 78px Gar', 'italic 600 66px Gar']) await document.fonts.load(f); });
const info = await page.evaluate(([s, t]) => window.CINE.init(s, t), [spec, tl]);
fs.writeFileSync(path.join(dir, 'cuts.json'), JSON.stringify(info.cuts));
console.log('scenes:', info.segs.map(s => `${s.id}@${s.start.toFixed(1)}`).join(' '), errors.length ? 'ERRORS ' + errors.join(' | ') : '');
const frame = async t => { await page.evaluate(t => window.CINE.render(t), t); return page.screenshot({ type: 'jpeg', quality: 93 }); };
if (pv > 0) {
  fs.mkdirSync(path.join(dir, 'preview'), { recursive: true });
  for (const t of process.argv[pv + 1].split(',').map(Number)) fs.writeFileSync(path.join(dir, 'preview', `c${t.toFixed(1)}.jpg`), await frame(t));
  console.log('preview done', errors.length ? 'ERRORS: ' + [...new Set(errors)].join(' | ') : 'no errors');
  await browser.close(); process.exit(0);
}
const fi = process.argv.indexOf('--frames'); const total = fi > 0 ? Math.min(Math.ceil(tl.duration * FPS), +process.argv[fi + 1]) : Math.ceil(tl.duration * FPS);
const outName = process.argv.indexOf('--out') > 0 ? process.argv[process.argv.indexOf('--out') + 1] : 'video_silent.mp4';
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', path.join(dir, outName)], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now();
for (let f = 0; f < total; f++) {
  const buf = await frame(f / FPS);
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (f % 90 === 0) console.log(`frame ${f}/${total} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();
console.log('rendered', total, 'frames', errors.length ? 'ERRORS: ' + [...new Set(errors)].join(' | ') : 'no errors');
