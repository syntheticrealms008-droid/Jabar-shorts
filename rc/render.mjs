// Return Cycle renderer: node rc/render.mjs <dir> [--preview t1,t2,...] [--frames N]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const dir = path.resolve(process.argv[2]), FPS = 30;
const pv = process.argv.indexOf('--preview');
const spec = JSON.parse(fs.readFileSync(path.join(dir, 'script.json'), 'utf8'));
const tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'), 'utf8'));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto('file://' + path.resolve('rc/stage.html'));
await page.addScriptTag({ path: path.resolve('rc/engine.js') });
await page.addScriptTag({ path: path.resolve('rc/art.js') });
if (fs.existsSync(path.join(dir, 'scenes.js'))) await page.addScriptTag({ path: path.join(dir, 'scenes.js') });
else { for (const f of ['people.js', 'art2.js', 'shorts.js']) await page.addScriptTag({ path: path.resolve('rc', f) }); }
await page.evaluate(async () => { for (const f of ['40px Bang', '700 40px Comic', 'italic 700 40px Comic', '400 40px Comic']) await document.fonts.load(f); });
const info = await page.evaluate(([s, t]) => window.RC.init(s, t, window.RC.build), [spec, tl]);
fs.writeFileSync(path.join(dir, 'events.json'), JSON.stringify(info.events));
console.log('events', info.events.length, errors.length ? 'ERRORS ' + errors.join(' | ') : '');
const frame = async t => { await page.evaluate(t => window.RC.render(t), t); const d = await page.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.92)); return Buffer.from(d.split(',')[1], 'base64'); };
if (pv > 0) {
  fs.mkdirSync(path.join(dir, 'preview'), { recursive: true });
  for (const t of process.argv[pv + 1].split(',').map(Number)) fs.writeFileSync(path.join(dir, 'preview', `r${t.toFixed(2)}.jpg`), await frame(t));
  console.log('preview done', errors.length ? 'ERRORS: ' + [...new Set(errors)].join(' | ') : 'no errors');
  await browser.close(); process.exit(0);
}
const fi = process.argv.indexOf('--frames'); const total = fi > 0 ? Math.min(Math.ceil(tl.duration * FPS), +process.argv[fi + 1]) : Math.ceil(tl.duration * FPS);
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', path.join(dir, 'video_silent.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now();
for (let f = 0; f < total; f++) {
  const buf = await frame(f / FPS);
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (f % 90 === 0) console.log(`frame ${f}/${total} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();
console.log('rendered', total, 'frames', errors.length ? 'ERRORS: ' + [...new Set(errors)].join(' | ') : 'no errors');
