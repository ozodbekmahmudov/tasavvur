// Umumiy reel dvigateli: sahnalar ketma-ketligi (o'tishlar bilan), so'zma-so'z subtitr, doimiy hisoblagich, ovoz va SFX.
// Har bir video faqat src/video/Video.tsx dagi CONFIG ni o'zgartiradi.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {TransitionSeries} from '@remotion/transitions';
import {T, Dir} from './transitions';
import {SP, OSW, INK, RED, popS, lin} from './common';

export const FPS = 30;
const TR = 10; // o'tish uzunligi (kadr)
const LEAD = 5; // sahna o'z so'zidan 5 kadr oldin boshlanadi

export type Word = {w: string; s: number; line?: number};
export type ReelConfig = {
  words: {total: number; words: Word[]};
  shots: [React.FC<SP>, number, Dir | null][]; // [sahna, boshlanish so'zi, o'tish]; oxirgi sahna video oxirigacha davom etadi
  counter?: {label: string; unit: string; keys: [number, number][]; red?: [number, number]; badge?: {from: number; to: number; text: string}};
  sfx: [string, number, number][]; // [fayl nomi (public/sfx), so'z indeksi, balandlik]
  riserBefore?: number; // shu so'zdan oldin riser (eng muhim lahza)
  vo?: string; // public ichidagi ovoz fayli (bo'lmasa — ovozsiz)
  voVolume?: number;
  tail?: number; // ovoz tugagandan keyin oxirgi sahna yana necha soniya turadi
};

export const reelTotal = (c: ReelConfig) => Math.round((c.words.total + (c.tail ?? 0.8)) * FPS);
const mkWs = (W: Word[]) => (i: number) => Math.round(W[Math.min(i, W.length - 1)].s * FPS);
export const reelStarts = (c: ReelConfig) => {
  const ws = mkWs(c.words.words);
  return c.shots.map(([, a], i) => (i === 0 ? 0 : Math.max(0, ws(a) - LEAD)));
};

const chunksOf = (W: Word[]) => {
  const out: number[][] = [];
  let cur: number[] = [];
  W.forEach((wd, i) => {
    cur.push(i);
    const next = W[i + 1];
    const gap = next ? next.s - wd.s : 9;
    if (cur.length >= 3 || gap > 0.75 || !next || (next.line !== undefined && next.line !== wd.line)) {
      out.push(cur);
      cur = [];
    }
  });
  return out;
};

const Subtitles: React.FC<{W: Word[]; stop: number}> = ({W, stop}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const CH = React.useMemo(() => chunksOf(W), [W]);
  let ci = -1;
  CH.forEach((c, i) => { if (t >= W[c[0]].s - 0.05) ci = i; });
  if (ci < 0 || f >= stop) return null;
  const c = CH[ci];
  const endT = CH[ci + 1] ? W[CH[ci + 1][0]].s : W[c[c.length - 1]].s + 0.8;
  if (t > endT + 0.4) return null;
  const k = popS(f, Math.round((W[c[0]].s - 0.05) * FPS), 5);
  let cw = c[0];
  c.forEach((i) => { if (t >= W[i].s - 0.03) cw = i; });
  return (
    <div style={{position: 'absolute', top: 1390, left: 60, width: 840, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 34px', transform: `scale(${0.85 + 0.15 * k})`}}>
      {c.map((i) => {
        const on = i === cw;
        return <span key={i} style={{fontFamily: OSW, fontWeight: 700, fontSize: 80, lineHeight: 1.05, textTransform: 'uppercase', color: on ? '#FFD34D' : '#FFFFFF', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(0,0,0,0.85)', transform: `scale(${on ? 1.08 : 1})`, display: 'inline-block'}}>{W[i].w}</span>;
      })}
    </div>
  );
};

const Counter: React.FC<{c: NonNullable<ReelConfig['counter']>; stop: number}> = ({c, stop}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (f >= stop) return null;
  const at = (x: number) => {
    const K = c.keys;
    for (let i = 0; i < K.length - 1; i++) if (x <= K[i + 1][0]) return lin(x, K[i][0], K[i + 1][0], K[i][1], K[i + 1][1]);
    return K[K.length - 1][1];
  };
  const v = Math.round(at(t) / 100) * 100;
  const red = c.red && t > c.red[0] && t < c.red[1];
  const moving = at(t) !== at(t + 0.1);
  const badge = c.badge && t >= c.badge.from && t < c.badge.to;
  return (
    <div style={{position: 'absolute', left: 50, top: 286, transform: `scale(${popS(f, 6, 10) * (1 + (moving ? 0.04 * Math.abs(Math.sin(f * 0.2)) : 0))})`, transformOrigin: '0 50%', display: 'flex', alignItems: 'center', gap: 12}}>
      <div style={{background: red ? RED : '#1F7FB8', border: `6px solid ${INK}`, borderRadius: 24, padding: '6px 22px 8px', fontFamily: OSW, fontWeight: 700, color: '#fff', boxShadow: '0 10px 0 rgba(0,0,0,0.5)', lineHeight: 1}}>
        <div style={{fontSize: 26, opacity: 0.9}}>{c.label}</div>
        <div style={{fontSize: 58}}>{v.toLocaleString('en-US').replace(/,/g, ' ')} {c.unit}</div>
      </div>
      {badge && <div style={{background: '#3DDC84', border: `5px solid ${INK}`, borderRadius: 20, padding: '6px 16px', fontFamily: OSW, fontWeight: 700, fontSize: 34, color: INK, transform: `scale(${popS(f, Math.round(c.badge!.from * FPS), 10)})`}}>{c.badge!.text}</div>}
    </div>
  );
};

export const Reel: React.FC<{c: ReelConfig}> = ({c}) => {
  const W = c.words.words;
  const ws = mkWs(W);
  const total = reelTotal(c);
  const starts = reelStarts(c);
  return (
    <AbsoluteFill style={{background: '#0B1433'}}>
      <TransitionSeries>
        {c.shots.map(([C, , dir], i) => {
          const next = i + 1 < c.shots.length ? starts[i + 1] : total;
          const nextHasT = i + 1 < c.shots.length && c.shots[i + 1][2] !== null;
          const dur = Math.max(TR + 2, next - starts[i] + (nextHasT ? TR : 0));
          const s0 = starts[i];
          const el = (
            <TransitionSeries.Sequence key={`s${i}`} durationInFrames={dur}>
              <C w={(k) => ws(k) - s0} dur={dur} />
            </TransitionSeries.Sequence>
          );
          return dir && i > 0 ? [<TransitionSeries.Transition key={`t${i}`} {...T[dir](TR)} />, el] : [el];
        })}
      </TransitionSeries>
      {c.counter && <Counter c={c.counter} stop={total} />}
      <Subtitles W={W} stop={total} />
      {c.vo && <Audio src={staticFile(c.vo)} volume={c.voVolume ?? 1.5} />}
      <Sequence from={0} durationInFrames={110}><Audio src={staticFile('sfx/riser.wav')} volume={0.14} /></Sequence>
      {c.riserBefore !== undefined && <Sequence from={Math.max(0, ws(c.riserBefore) - 45)}><Audio src={staticFile('sfx/riser.wav')} volume={0.18} /></Sequence>}
      {c.sfx.map(([n, i, v], k) => <Sequence key={k} from={Math.max(0, ws(i) - 1)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
