#!/usr/bin/env node
// QA darvozasi: tayyor videoni avtomatik tekshiradi. Foydalanuvchiga ko'rsatishdan OLDIN majburiy.
//   node scripts/qa-video.mjs out/Nom.mp4 [--step=0.5] [--no-zones] [--no-audio] [--allow-silence] [--freeze-ok] [--fps=30] [--ref]
// Tekshiradi: format (H.264, level 4.1, kalit kadr <= 1 s, 30 fps), qotgan va qora kadrlar, ovozdagi jimlik,
// balandlik (LUFS) va cho'qqi. Instagram zonalari qizil chizilgan kontakt varaqlarni ham yozadi.
// --ref: begona (referens) videoni o'lchash uchun: format xatolari hisobga olinmaydi.
// Chiqish kodi: 0 = o'tdi, 1 = xato bor, 2 = ishga tushmadi.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
let FF, FP;
try { FF = require('ffmpeg-static'); FP = require('ffprobe-static').path; } catch { /* quyida xabar beriladi */ }
if (!FF || !FP || !fs.existsSync(FF) || !fs.existsSync(FP)) {
  console.error("To'liq ffmpeg topilmadi. O'rnatish: npm i ffmpeg-static ffprobe-static");
  process.exit(2);
}

const argv = process.argv.slice(2);
const file = argv.find((a) => !a.startsWith('--'));
const opt = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
if (!file || !fs.existsSync(file)) {
  console.error('Fayl topilmadi. Ishlatish: node scripts/qa-video.mjs out/Nom.mp4');
  process.exit(2);
}
const run = (bin, a) => { const r = spawnSync(bin, a, { encoding: 'utf8', maxBuffer: 1 << 28 }); return { out: r.stdout || '', err: r.stderr || '', code: r.status }; };
const sec = (x) => Number(x).toFixed(2);
const fails = [], warns = [], oks = [];
const isRef = Boolean(opt.ref);
const fmtFail = (m) => (isRef ? warns : fails).push(m);

// 1) Format
const probe = JSON.parse(run(FP, ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file]).out || '{}');
const v = (probe.streams || []).find((s) => s.codec_type === 'video');
const a = (probe.streams || []).find((s) => s.codec_type === 'audio');
if (!v) { console.error("Video oqimi yo'q: " + file); process.exit(2); }
const dur = parseFloat(probe.format?.duration || v.duration || 0);
const [fn, fd] = String(v.avg_frame_rate || v.r_frame_rate || '0/1').split('/').map(Number);
const fps = fd ? fn / fd : 0;
const sizeMB = (Number(probe.format?.size || 0) / 1048576).toFixed(1);
const wantFps = Number(opt.fps || 30);

if (v.width === 1080 && v.height === 1920) oks.push("O'lcham 1080x1920");
else warns.push(`O'lcham ${v.width}x${v.height} (Reels uchun 1080x1920 kerak)`);
if (Math.abs(fps - wantFps) < 0.05) oks.push(`${wantFps} kadr/s`);
else fmtFail(`Kadr tezligi ${fps.toFixed(2)} (kerak: ${wantFps}). Notekis harakat sababi shu bo'lishi mumkin`);
if (v.codec_name === 'h264' && v.pix_fmt === 'yuv420p') oks.push('H.264, yuv420p');
else fmtFail(`Kodek ${v.codec_name}/${v.pix_fmt} (kerak: h264/yuv420p)`);
if (Number(v.level) <= 41) oks.push(`Level ${(v.level / 10).toFixed(1)}`);
else fmtFail(`Level ${(v.level / 10).toFixed(1)} (kerak: 4.1). scripts/finalize-video.sh dan o'tkazing`);

// 2) Kalit kadrlar oralig'i
const pk = run(FP, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', file]).out.trim().split(/\r?\n/);
const kts = [];
for (const l of pk) { const p = l.split(','); if (p.some((x) => /^K/.test(x))) { const t = parseFloat(p.find((x) => /^-?\d/.test(x))); if (!Number.isNaN(t)) kts.push(t); } }
kts.sort((x, y) => x - y);
let maxGop = 0;
for (let i = 1; i < kts.length; i++) maxGop = Math.max(maxGop, kts[i] - kts[i - 1]);
if (kts.length) maxGop = Math.max(maxGop, dur - kts[kts.length - 1]);
if (kts.length && maxGop <= 1.1) oks.push(`Kalit kadr har ${sec(maxGop)} s da`);
else fmtFail(`Kalit kadrlar siyrak: eng uzun oraliq ${sec(maxGop)} s (kerak: <= 1 s). Pleyerda qotadi. scripts/finalize-video.sh dan o'tkazing`);

// 3) Qotgan va qora kadrlar
const vr = run(FF, ['-hide_banner', '-nostats', '-i', file, '-map', '0:v:0', '-an', '-vf', 'freezedetect=n=0.001:d=1.0,blackdetect=d=0.2:pix_th=0.06', '-f', 'null', '-']).err;
const fStarts = [...vr.matchAll(/freeze_start: ([\d.]+)/g)].map((m) => +m[1]);
const fEnds = [...vr.matchAll(/freeze_end: ([\d.]+)/g)].map((m) => +m[1]);
const freezes = fStarts.map((s, i) => ({ start: s, end: fEnds[i] ?? dur })).map((f) => ({ ...f, dur: f.end - f.start }));
const blacks = [...vr.matchAll(/black_start:([\d.]+) black_end:([\d.]+) black_duration:([\d.]+)/g)].map((m) => ({ start: +m[1], end: +m[2], dur: +m[3] }));
const longFreeze = freezes.filter((f) => f.dur >= 1.5);
if (!freezes.length) oks.push("Qotgan kadr yo'q");
for (const f of freezes) {
  const msg = `Kadr ${sec(f.start)}-${sec(f.end)} s da qimirlamaydi (${sec(f.dur)} s)`;
  if (f.dur >= 1.5 && !opt['freeze-ok']) fails.push(msg + ". Qoida: 1.5 s dan uzoq turmasin");
  else warns.push(msg);
}
if (!blacks.length) oks.push("Qora kadr yo'q");
for (const b of blacks) (b.dur >= 0.3 ? fails : warns).push(`Qora ekran ${sec(b.start)}-${sec(b.end)} s`);

// 4) Katta o'zgarishlar (kesimlar) - faqat ma'lumot
const cr = run(FF, ['-hide_banner', '-nostats', '-i', file, '-map', '0:v:0', '-an', '-vf', "select='gt(scene,0.30)',showinfo", '-f', 'null', '-']).err;
const cuts = [...cr.matchAll(/pts_time:([\d.]+)/g)].map((m) => +m[1]);
const marks = [0, ...cuts, dur];
let longestShot = 0;
for (let i = 1; i < marks.length; i++) longestShot = Math.max(longestShot, marks[i] - marks[i - 1]);

// 5) Ovoz
let loud = null, silences = [];
if (!a) {
  if (opt['no-audio']) warns.push("Ovoz yo'q (--no-audio)");
  else fails.push("Ovoz oqimi yo'q");
} else {
  const ar = run(FF, ['-hide_banner', '-nostats', '-i', file, '-map', '0:a:0', '-vn', '-af', 'silencedetect=noise=-40dB:d=0.8,ebur128=peak=true:framelog=verbose', '-f', 'null', '-']).err;
  const sS = [...ar.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Math.max(0, +m[1]));
  const sE = [...ar.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  silences = sS.map((s, i) => ({ start: s, end: sE[i] ?? dur })).map((s) => ({ ...s, dur: s.end - s.start }));
  const sum = ar.slice(ar.lastIndexOf('Summary:'));
  const I = /I:\s*(-?[\d.]+) LUFS/.exec(sum), LRA = /LRA:\s*([\d.]+) LU/.exec(sum), PK = /Peak:\s*(-?[\d.]+) dBFS/.exec(sum);
  loud = { integrated: I ? +I[1] : null, range: LRA ? +LRA[1] : null, truePeak: PK ? +PK[1] : null };
  if (loud.integrated !== null) {
    if (loud.integrated >= -18 && loud.integrated <= -10) oks.push(`Balandlik ${loud.integrated} LUFS`);
    else warns.push(`Balandlik ${loud.integrated} LUFS (odatiy oraliq: -18...-10; Instagram ~ -14 ga tenglashtiradi)`);
  }
  if (loud.truePeak !== null) {
    if (loud.truePeak <= -0.5) oks.push(`Cho'qqi ${loud.truePeak} dB`);
    else warns.push(`Cho'qqi ${loud.truePeak} dB (xirillash xavfi; -1 dB atrofida bo'lgani yaxshi)`);
  }
  if (!silences.length) oks.push("Jimlik yo'q");
  for (const s of silences) {
    const msg = `Jimlik ${sec(s.start)}-${sec(s.end)} s (${sec(s.dur)} s)`;
    if (s.dur >= 2 && !opt['allow-silence']) fails.push(msg + ". Ovoz uzilmasin");
    else warns.push(msg);
  }
}

// 6) Kontakt varaqlar
const name = path.basename(file).replace(/\.[^.]+$/, '');
const outDir = path.join(path.dirname(file), 'qa', name);
fs.mkdirSync(outDir, { recursive: true });
for (const f of fs.readdirSync(outDir)) if (/^sheet-\d+\.jpg$/.test(f)) fs.unlinkSync(path.join(outDir, f));
const step = opt.step ? Number(opt.step) : Math.max(0.5, Math.ceil((dur / 48) * 10) / 10);
const zones = v.width === 1080 && v.height === 1920 && !opt['no-zones']
  ? 'drawbox=x=0:y=0:w=iw:h=260:color=red@0.28:t=fill,drawbox=x=0:y=ih-380:w=iw:h=380:color=red@0.28:t=fill,drawbox=x=930:y=850:w=150:h=650:color=red@0.28:t=fill,'
  : '';
const fontOk = fs.existsSync('C:/Windows/Fonts/arialbd.ttf');
const stamp = fontOk ? "drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='%{pts\\:hms}':x=24:y=24:fontsize=64:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=12," : '';
const sheetArgs = (withStamp) => ['-hide_banner', '-v', 'error', '-y', '-i', file, '-an', '-vf', `fps=1/${step},${zones}${withStamp ? stamp : ''}scale=320:-2,tile=6x4:padding=6:margin=6:color=0x202020`, '-fps_mode', 'vfr', '-q:v', '3', path.join(outDir, 'sheet-%02d.jpg')];
let sr = run(FF, sheetArgs(true));
if (sr.code !== 0) sr = run(FF, sheetArgs(false));
const sheets = fs.readdirSync(outDir).filter((f) => /^sheet-\d+\.jpg$/.test(f)).sort().map((f) => path.join(outDir, f).replace(/\\/g, '/'));
if (!sheets.length) warns.push('Kontakt varaq yozilmadi: ' + sr.err.split(/\r?\n/)[0]);

// 7) Hisobot
const report = {
  file, durationSec: +sec(dur), sizeMB: +sizeMB, width: v.width, height: v.height, fps: +fps.toFixed(2), codec: v.codec_name, level: v.level,
  maxKeyframeGapSec: +sec(maxGop), freezes, blacks, cuts: cuts.length, longestShotSec: +sec(longestShot), loudness: loud, silences, sheetStepSec: step, sheets, fails, warns,
};
fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));

console.log(`QA: ${file}`);
console.log(`Format: ${v.width}x${v.height}, ${fps.toFixed(2)} kadr/s, ${v.codec_name} level ${(v.level / 10).toFixed(1)}, ${sec(dur)} s, ${sizeMB} MB${a ? `, ovoz ${a.codec_name} ${a.sample_rate} Hz` : ''}`);
console.log(`Sur'at: ${cuts.length} ta keskin almashuv, eng uzun uzluksiz bo'lak ${sec(longestShot)} s (ma'lumot uchun)`);
for (const m of oks) console.log('  [OK]   ' + m);
for (const m of warns) console.log('  [OGOH] ' + m);
for (const m of fails) console.log('  [XATO] ' + m);
console.log(`Kontakt varaqlar (har ${step} s, qizil = Instagram yopadigan joy): ${sheets.join(', ') || "yo'q"}`);
console.log(fails.length ? `NATIJA: O'TMADI (${fails.length} xato, ${warns.length} ogohlantirish)` : `NATIJA: O'TDI (${warns.length} ogohlantirish)`);
process.exit(fails.length ? 1 : 0);
