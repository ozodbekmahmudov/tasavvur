// Kontakt varaq: berilgan kadrlarni (yoki har 0.8 s ni) kichik rasm qilib, bitta jpg ga yig'adi.
// Ishlatish: node scripts/stills.mjs [kadr1,kadr2,...]   → out/stills/sheet.jpg
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const FF = require('ffmpeg-static');
const dir = path.resolve('out/stills');
fs.rmSync(dir, {recursive: true, force: true});
fs.mkdirSync(dir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const comp = await selectComposition({serveUrl, id: 'Video'});
const frames = process.argv[2] ? process.argv[2].split(',').map(Number) : Array.from({length: Math.floor(comp.durationInFrames / 24)}, (_, i) => i * 24);
for (const fr of frames) {
  await renderStill({serveUrl, composition: comp, frame: fr, output: path.join(dir, `f${String(fr).padStart(5, '0')}.jpeg`), imageFormat: 'jpeg', scale: 0.4, timeoutInMilliseconds: 120000});
}
const list = fs.readdirSync(dir).filter((f) => f.endsWith('.jpeg')).sort().map((f) => `file '${path.join(dir, f).replace(/\\/g, '/')}'`).join('\n');
fs.writeFileSync(path.join(dir, 'l.txt'), list);
const cols = 7, rows = Math.ceil(frames.length / cols);
spawnSync(FF, ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'l.txt'), '-vf', `scale=270:-1,tile=${cols}x${rows}`, '-frames:v', '1', path.join(dir, 'sheet.jpg')], {stdio: 'inherit'});
console.log('Kontakt varaq:', path.join(dir, 'sheet.jpg'));
