// Render an episode: node engine/render.mjs episodes/<id> [--preview t1,t2,...]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const ep = path.resolve(process.argv[2]);
const previewArg = process.argv.indexOf('--preview');
const FPS = 30;
const tl = JSON.parse(fs.readFileSync(path.join(ep, 'timeline.json'), 'utf8'));
const spec = JSON.parse(fs.readFileSync(path.join(ep, 'script.json'), 'utf8'));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto('file://' + path.resolve('engine/stage.html'));
for (const kit of spec.kits || []) await page.addScriptTag({ path: path.resolve('engine', kit) });
await page.addScriptTag({ path: path.join(ep, 'scenes.js') });
await page.evaluate(() => document.fonts.ready);
await page.evaluate(tl => window.setup(tl), tl);
await page.evaluate(h => window.setHook(h.lines, h.dur), { lines: spec.hook || null, dur: spec.hookDur || 2.8 });
if (previewArg > 0) {
  const times = process.argv[previewArg + 1].split(',').map(Number);
  fs.mkdirSync(path.join(ep, 'preview'), { recursive: true });
  for (const t of times) {
    await page.evaluate(t => window.render(t), t);
    await page.screenshot({ path: path.join(ep, 'preview', `t${t.toFixed(1)}.jpg`), type: 'jpeg', quality: 85 });
  }
  console.log('preview frames:', times.length, errors.length ? 'ERRORS: ' + errors.join(' | ') : 'no errors');
  await browser.close(); process.exit(0);
}
const cuts = await page.evaluate(() => window.sceneCuts());
fs.writeFileSync(path.join(ep, 'cuts.json'), JSON.stringify(cuts));
const total = Math.ceil(tl.duration * FPS);
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(ep, 'video_silent.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now();
for (let f = 0; f < total; f++) {
  await page.evaluate(t => window.render(t), f / FPS);
  const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (f % 150 === 0) console.log(`frame ${f}/${total} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
}
ff.stdin.end();
await new Promise(r => ff.on('close', r));
await browser.close();
console.log('rendered', total, 'frames', errors.length ? 'ERRORS: ' + [...new Set(errors)].join(' | ') : 'no errors');
