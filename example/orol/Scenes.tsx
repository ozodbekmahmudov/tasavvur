// NAMUNA: «Agar Orol dengizi qaytib kelsa» — 10 sahna (dunyo: world.tsx).
// Har sahna: w(k) = k-so'zning sahna ichidagi kadri; f = useCurrentFrame().
import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {SP, OSW, INK, RED, GOLD, GREEN, ease, out, popS, blinkAt, Char} from '../lib/common';
import {World15, Ship, Boat, Gulls, Reeds, Fish, JumpFish, Camel, Umbrella, Train, Track, Crane, Smoke, toScr, lerpC, ySh, scAt, seaCols, mix, Cam15, HZ} from './world';

const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const Card: React.FC<{x: number; y: number; k: number; children: React.ReactNode; rot?: number; bg?: string; fs?: number; col?: string}> = ({x, y, k, children, rot = -2, bg = '#FFFDF6', fs = 64, col = INK}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k}) rotate(${rot}deg)`, opacity: k > 0.02 ? 1 : 0, background: bg, border: `7px solid ${INK}`, borderRadius: 28, padding: '12px 34px 16px', textAlign: 'center', fontFamily: OSW, fontWeight: 700, color: col, fontSize: fs, lineHeight: 1.02, boxShadow: '0 16px 0 rgba(0,0,0,0.5)', whiteSpace: 'nowrap'}}>{children}</div>
);
const Vig: React.FC<{k?: number}> = ({k = 0.4}) => <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,${k}) 100%)`}} />;
const camMv = (f: number, a: Cam15, b: Cam15, d: number) => lerpC(a, b, ease(f, 0, d));
// kemalar y bo'yicha tartiblanadi (orqadagisi oldin)
type Sh = {x: number; y: number; seed: number; tilt: number; s?: number; flip?: boolean; fresh?: boolean; name?: string};
const Ships: React.FC<{list: Sh[]; f: number; yS: number; tod: number; fixedFlo?: number}> = ({list, f, yS, tod, fixedFlo}) => (
  <>{[...list].sort((a, b) => a.y - b.y).map((s, i) => <Ship key={i} {...s} f={f} tod={tod} flo={fixedFlo ?? cl((yS - s.y) / 60)} />)}</>
);

// ---------- 1. Tun: qumdagi kema, ufqda ulkan to'lqin ----------
export const S01Night: React.FC<SP> = ({dur}) => {
  const f = useCurrentFrame();
  const cam = camMv(f, {x: 880, y: 1540, s: 1.75}, {x: 1000, y: 1080, s: 1.12}, dur);
  const crest = 0.35 + 0.65 * ease(f, 10, dur);
  const L = 0.004 + 0.03 * ease(f, 30, dur);
  const t = popS(f, 2, 12);
  return (
    <AbsoluteFill>
      <World15 f={f} cam={cam} L={L} tod={0.08} crest={crest} lamp>
        <Ships list={[{x: 1450, y: 1330, seed: 7, tilt: -5, s: 0.95, flip: true}, {x: 900, y: 1650, seed: 1, tilt: 7}]} f={f} yS={ySh(L)} tod={0.08} />
      </World15>
      <Vig k={0.55} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 430, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scale(${t * (1 + 0.02 * Math.sin(f * 0.15))}) rotate(-2deg)`, opacity: t > 0.02 ? 1 : 0, background: '#1F7FB8', border: `7px solid ${INK}`, borderRadius: 30, padding: '10px 40px 14px', fontFamily: OSW, fontWeight: 700, fontSize: 96, color: '#fff', boxShadow: '0 16px 0 rgba(0,0,0,0.55)', lineHeight: 1}}>OROL QAYTSA?</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2. Tong: to'lqin cho'l bo'ylab yuguradi, kemalar suzadi ----------
export const S02Flood: React.FC<SP> = ({dur}) => {
  const f = useCurrentFrame();
  const p = ease(f, 0, dur - 6);
  const L = 0.05 + 0.8 * p;
  const tod = 0.75 + 1.0 * ease(f, 0, dur);
  const crest = 0.9 * (1 - ease(f, dur * 0.55, dur));
  const cam = camMv(f, {x: 1080, y: 1180, s: 0.98}, {x: 1150, y: 1230, s: 1.08}, dur);
  const yS = ySh(L);
  return (
    <AbsoluteFill>
      <World15 f={f} cam={cam} L={L} tod={tod} crest={crest}>
        <Ships list={[{x: 640, y: 1160, seed: 2, tilt: 7, s: 1.1}, {x: 1300, y: 1290, seed: 3, tilt: -5, flip: true}, {x: 1720, y: 1090, seed: 4, tilt: 4, s: 1.2}, {x: 960, y: 1520, seed: 5, tilt: 8, s: 1.05}]} f={f} yS={yS} tod={tod} />
        <g opacity={ease(f, 20, 50)}><Gulls f={f} n={9} cx={1100} cy={700} spread={900} s={0.7} /></g>
      </World15>
      <Vig k={0.35} />
    </AbsoluteFill>
  );
};

// ---------- 3. Sho'r yoriqlar suv ostida qoladi, qamish o'sadi ----------
export const S03Salt: React.FC<SP> = ({dur}) => {
  const f = useCurrentFrame();
  const L = 0.86 + 0.6 * ease(f, 4, dur - 4);
  const yS = ySh(L);
  const cam = camMv(f, {x: 1000, y: 1690, s: 2.35}, {x: 1020, y: 1760, s: 2.6}, dur);
  const reed = (x: number, y: number, n: number) => <Reeds x={x} y={y} s={scAt(y) * 1.3} f={f} grow={ease(f, 10 + (x % 7) * 2, 40)} n={n} />;
  return (
    <AbsoluteFill>
      <World15 f={f} cam={cam} L={L} tod={1.85}>
        {[0, 1, 2, 3, 4].map((i) => <g key={i} opacity={0.45 * cl((yS - (1700 + i * 40)) / 80)}><Fish x={780 + i * 110 + (f * (1.2 + i * 0.3)) % 120} y={1700 + i * 40} s={0.45} f={f} ph={i} /></g>)}
        {reed(760, 1890, 9)}{reed(1290, 1900, 11)}{reed(1060, 1960, 7)}
      </World15>
      <Vig k={0.3} />
    </AbsoluteFill>
  );
};

// ---------- 4. Baliq zavodi yana tutun chiqaradi ----------
export const S04Factory: React.FC<SP> = ({dur}) => {
  const f = useCurrentFrame();
  const cam = camMv(f, {x: 2190, y: 870, s: 2.25}, {x: 2250, y: 860, s: 2.5}, dur);
  const bx = 2700 - 380 * out(f, 0, dur * 0.8);
  const crates = (
    <g>
      {/* yog'och iskala */}
      <path d="M2150,906 L2215,906 L2235,990 L2140,990Z" fill="#7A5A3E" />
      {Array.from({length: 8}).map((_, i) => <line key={i} x1={2148 - i * 1.2} y1={912 + i * 10} x2={2218 + i * 2.2} y2={912 + i * 10} stroke="#5A3E28" strokeWidth={1.5} />)}
      {[0, 1, 2].map((i) => <line key={i} x1={2152 + i * 30} y1={990} x2={2152 + i * 30} y2={1004} stroke="#4A3220" strokeWidth={3} />)}
      {[[2160, 0], [2174, 0], [2167, 1], [2190, 0]].map(([x, r], i) => <g key={i}><rect x={x} y={(900 - (r as number) * 9) - 8} width={13} height={9} fill="#B88A55" stroke="#6A4A2A" strokeWidth={1} /><ellipse cx={(x as number) + 6.5} cy={(900 - (r as number) * 9) - 8} rx={5} ry={1.6} fill="#C9D6DE" /></g>)}
      <Crane x={2135} y={906} s={0.22} f={f} />
    </g>
  );
  return (
    <AbsoluteFill>
      <World15 f={f} cam={cam} L={0.72} tod={1.9} smoke={ease(f, 4, 26)}>
        {crates}
        <Boat x={bx} y={960} s={1.2} f={f} tod={1.9} seed={2} col="#2F6FA8" />
        <Boat x={bx + 210} y={1010} s={1.25} f={f} tod={1.9} seed={4} col="#C23A2E" />
        <Smoke x={2350} y={760} f={f + 40} k={0.35 * ease(f, 10, 30)} s={0.6} />
        <Gulls f={f} n={6} cx={2260} cy={760} spread={360} s={0.28} />
      </World15>
      <Vig k={0.3} />
    </AbsoluteFill>
  );
};

// ---------- 5. Plyaj: poyezd keladi, bolalar suvga yuguradi ----------
export const S05Beach: React.FC<SP> = ({dur}) => {
  const f = useCurrentFrame();
  const cam = camMv(f, {x: 1110, y: 1420, s: 1.25}, {x: 1160, y: 1440, s: 1.32}, dur);
  const L = 0.68;
  const yS = ySh(L);
  const tp = out(f, 0, dur * 0.75);
  const tx = -500 + 1380 * tp;
  const moving = 1 - tp;
  const swim = [[1180, 1395], [1290, 1370], [1420, 1410], [1540, 1380]];
  const sea = seaCols(2);
  const kids: {x0: number; x1: number; y0: number; y1: number; look: any}[] = [
    {x0: 1230, x1: 1270, y0: 1590, y1: 1475, look: {jacket: '#F2C14E', hair: 'curly', hairColor: '#2B201C', skin: '#EBC09A'}},
    {x0: 1380, x1: 1400, y0: 1610, y1: 1480, look: {jacket: '#E2584A', hair: 'short', hairColor: '#1E1A18', skin: '#D9A07A'}},
  ];
  return (
    <AbsoluteFill>
      <World15 f={f} cam={cam} L={L} tod={2}>
        {swim.map(([x, y], i) => { const s = scAt(y); return <g key={i} transform={`translate(${x + Math.sin(f * 0.05 + i) * 6},${y})`}><ellipse cx={0} cy={2} rx={22 * s} ry={5 * s} fill="#fff" opacity={0.6} /><circle cx={0} cy={-6 * s} r={9 * s} fill={['#E9B48C', '#C98E66', '#F0C8A4', '#D9A07A'][i]} /><path d={`M${-8 * s},${-10 * s} Q0,${-18 * s} ${8 * s},${-10 * s}`} fill="#2B201C" /><path d={`M${-10 * s},0 l${-14 * s},${-12 * s * Math.abs(Math.sin(f * 0.2 + i))}`} stroke={['#E9B48C', '#C98E66', '#F0C8A4', '#D9A07A'][i]} strokeWidth={4 * s} strokeLinecap="round" /><path d={`M-40,4 Q0,0 40,4`} stroke={sea.far} strokeWidth={3} opacity={0.5} /></g>; })}
        {[[980, 1515, '#E2584A', '#F4F1EA'], [1160, 1505, '#2F8FD6', '#FFFFFF'], [1340, 1530, '#F2C14E', '#E2584A'], [1520, 1500, '#3DBE8C', '#FFFFFF'], [1690, 1540, '#E2584A', '#F2C14E']].map(([x, y, c1, c2], i) => <Umbrella key={i} x={x as number} y={y as number} s={scAt(y as number) * 1.05} c1={c1 as string} c2={c2 as string} f={f + i * 9} />)}
        <Track y={1645} s={scAt(1645)} />
        <Train x={tx} y={1645} s={scAt(1645) * 0.95} f={f} moving={moving} />
        <Gulls f={f} n={6} cx={1200} cy={760} spread={700} s={0.5} />
      </World15>
      {kids.map((k, i) => {
        const t = ease(f, 6 + i * 8, dur);
        const [sx, sy] = toScr(k.x0 + (k.x1 - k.x0) * t, k.y0 + (k.y1 - k.y0) * t, cam);
        return <Char key={i} x={sx} y={sy} h={170 - i * 10} {...k.look} walk={f * 0.5 + i} mouth="grin" brow="up" blink={blinkAt(f, 60 + i * 9)} armL={{up: 40, fore: 20}} armR={{up: 60 + Math.sin(f * 0.4) * 20, fore: 30}} flip={i === 1} />;
      })}
      <Vig k={0.25} />
    </AbsoluteFill>
  );
};

// ---------- 6. Sepiya 1960: to'la port, dunyoda 4-o'rin ----------
export const S06Port1960: React.FC<SP> = ({w, dur}) => {
  const f = useCurrentFrame();
  const cam = camMv(f, {x: 1150, y: 1340, s: 1.15}, {x: 1210, y: 1320, s: 1.24}, dur);
  const L = 1;
  const pier = (
    <g>
      <path d="M1000,1722 L1140,1722 L1090,1240 L1060,1240 Z" fill="#7A5A3E" />
      {Array.from({length: 26}).map((_, i) => { const t = Math.pow(i / 25, 1.6); const y = 1240 + (1722 - 1240) * t; const hw = 15 + 55 * t; return <line key={i} x1={1075 - hw} y1={y} x2={1075 + hw} y2={y} stroke="#4E3826" strokeWidth={1 + 2 * t} />; })}
      {[0.2, 0.5, 0.8].map((t, i) => { const y = 1240 + (1722 - 1240) * t; const hw = 15 + 55 * t; return <g key={i}><rect x={1075 - hw - 4} y={y} width={5} height={18 * t + 4} fill="#3A2818" /><rect x={1075 + hw - 1} y={y} width={5} height={18 * t + 4} fill="#3A2818" /></g>; })}
    </g>
  );
  const rank = [['1', 'KASPIY'], ['2', 'YUQORI KO\'L'], ['3', 'VIKTORIYA'], ['4', 'OROL']];
  const rk = popS(f, w(36) - 4, 12);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: 'sepia(0.9) contrast(1.08) brightness(0.98)'}}>
        <World15 f={f} cam={cam} L={L} tod={2} smoke={1}>
          <Ships list={[{x: 760, y: 1240, seed: 11, tilt: 0, fresh: true, name: 'OROL'}, {x: 1380, y: 1150, seed: 12, tilt: 0, fresh: true, s: 0.9, name: 'QIZIL BALIQCHI'}, {x: 1560, y: 1420, seed: 13, tilt: 0, fresh: true, flip: true, name: "MO'YNOQ"}]} f={f} yS={ySh(L)} tod={2} fixedFlo={1} />
          {[[880, 1520, 1], [1240, 1580, 3], [700, 1640, 5], [1450, 1650, 7], [1250, 1350, 9]].map(([x, y, s], i) => <Boat key={i} x={x} y={y} s={1.1} f={f} tod={2} seed={s} col={i % 2 ? '#2F6FA8' : '#C23A2E'} />)}
          {pier}
          <Crane x={700} y={1760} s={0.95} f={f} /><Crane x={1520} y={1780} s={1.0} f={f} ph={2} />
          <rect x={-800} y={1745} width={3600} height={40} fill="#6A5A48" />
          {Array.from({length: 18}).map((_, i) => <rect key={i} x={560 + i * 62} y={1716 - (i % 3) * 14} width={46} height={30 + (i % 3) * 14} fill={['#8A6A4A', '#6E5038', '#9A7A56'][i % 3]} stroke="#3A2818" strokeWidth={2} />)}
          <Gulls f={f} n={8} cx={1150} cy={800} spread={800} s={0.6} />
        </World15>
      </AbsoluteFill>
      {/* kino donachalari va chiziqlar */}
      <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'multiply', opacity: 0.35}}>
        {Array.from({length: 90}).map((_, i) => <div key={i} style={{position: 'absolute', left: random(`fg${i}_${Math.floor(f / 2)}`) * 1080, top: random(`fh${i}_${Math.floor(f / 2)}`) * 1920, width: 3, height: 3, borderRadius: 2, background: '#2A1A12'}} />)}
        {[0, 1].map((i) => <div key={i} style={{position: 'absolute', left: random(`ln${i}_${Math.floor(f / 3)}`) * 1080, top: 0, width: 2, height: 1920, background: '#3A2A1A', opacity: 0.5}} />)}
      </AbsoluteFill>
      <Vig k={0.6} />
      <div style={{position: 'absolute', left: 540, top: 1200, transform: `translate(-50%,-50%) scale(${popS(f, 2, 10)}) rotate(-6deg)`, border: `8px solid #C23A2E`, borderRadius: 18, padding: '4px 30px', fontFamily: OSW, fontWeight: 700, fontSize: 110, color: '#C23A2E', background: 'rgba(255,248,230,0.85)', opacity: 0.95}}>1960</div>
      <div style={{position: 'absolute', left: 540, top: 600, width: 640, transform: `translate(-50%,-50%) scale(${rk})`, opacity: rk > 0.02 ? 1 : 0, background: '#FFF8E8', border: `7px solid ${INK}`, borderRadius: 28, padding: '18px 30px', boxShadow: '0 16px 0 rgba(0,0,0,0.5)', fontFamily: OSW, fontWeight: 700, color: INK}}>
        <div style={{fontSize: 40, textAlign: 'center', marginBottom: 8}}>ENG KATTA KO'LLAR</div>
        {rank.map(([n, t], i) => {
          const on = i === 3;
          const k = popS(f, w(36) + i * 5, 8);
          return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, fontSize: on ? 62 : 46, padding: '4px 14px', borderRadius: 14, background: on ? '#1F7FB8' : 'transparent', color: on ? '#fff' : INK, transform: `scale(${k}) translateX(${on ? Math.sin(f * 0.2) * 4 : 0}px)`, transformOrigin: '0 50%'}}><span style={{width: 50, textAlign: 'center'}}>{n}</span><span>{t}</span></div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 7. Daryo suvi paxtaga burildi ----------
const RIV: [number, number][] = [[1120, 902], [1090, 1000], [1010, 1150], [930, 1300], [960, 1480], [1020, 1700], [960, 1950], [900, 2300]];
const rivAt = (y: number) => { for (let i = 0; i < RIV.length - 1; i++) { const [x0, y0] = RIV[i], [x1, y1] = RIV[i + 1]; if (y >= y0 && y <= y1) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0); } return RIV[RIV.length - 1][0]; };
export const S07Cotton: React.FC<SP> = ({dur}) => {
  const f = useCurrentFrame();
  const p = ease(f, 8, dur - 4);
  const cam = camMv(f, {x: 860, y: 1340, s: 1.05}, {x: 900, y: 1380, s: 1.14}, dur);
  const year = Math.round(1960 + 30 * p);
  const riverPoly = (y0: number, y1: number, shrink: number) => {
    const ys = Array.from({length: 40}).map((_, i) => y0 + ((y1 - y0) * i) / 39);
    const wd = (y: number) => (6 + 150 * scAt(y) * 0.9) * shrink;
    return ys.map((y) => `${(rivAt(y) - wd(y) / 2).toFixed(1)},${y.toFixed(1)}`).join(' ') + ' ' + [...ys].reverse().map((y) => `${(rivAt(y) + wd(y) / 2).toFixed(1)},${y.toFixed(1)}`).join(' ');
  };
  const water = '#2C8FB5';
  const dry = mix(water, '#C9A877', p * 0.9);
  // paxta qatorlari (chapda)
  const rows = Array.from({length: 26}).map((_, j) => 1330 + 1000 * Math.pow(j / 25, 1.4));
  return (
    <AbsoluteFill>
      <World15 f={f} cam={cam} L={0} tod={2} noCoast>
        {rows.map((y, j) => {
          const s = scAt(y);
          const xr = rivAt(y) - 60 * s - 30;
          return (
            <g key={j}>
              <rect x={-900} y={y - 10 * s} width={xr + 900} height={16 * s} fill="#4F7A2E" />
              {Array.from({length: Math.floor((xr + 900) / (26 * s + 4))}).map((_, i) => { const x = -900 + i * (26 * s + 4) + (j % 2) * 10 * s; const bl = random(`c${j}_${i}`) < 0.55; return <g key={i}><circle cx={x} cy={y - 12 * s} r={9 * s} fill={i % 2 ? '#5E8C34' : '#6FA03E'} />{bl && <circle cx={x + 3 * s} cy={y - 18 * s} r={5.5 * s * (0.6 + 0.4 * p)} fill="#FBFBF6" />}</g>; })}
            </g>
          );
        })}
        {/* yuqori daryo — to'liq */}
        <polygon points={riverPoly(902, 1300, 1)} fill={water} />
        {/* pastki daryo — quriydi */}
        <polygon points={riverPoly(1300, 2300, 1 - 0.8 * p)} fill={dry} />
        {/* kanal paxtaga */}
        <path d={`M${rivAt(1290)},1290 Q600,1330 300,1420 L-900,1560`} stroke={water} strokeWidth={28 + 34 * ease(f, 0, 20)} fill="none" />
        <path d={`M${rivAt(1290)},1290 Q600,1330 300,1420 L-900,1560`} stroke="#E6F7FB" strokeWidth={4} fill="none" strokeDasharray="22 40" strokeDashoffset={-f * 6} opacity={0.8} />
        {Array.from({length: 10}).map((_, i) => { const y = 920 + ((f * 3 + i * 40) % 380); return <ellipse key={i} cx={rivAt(y)} cy={y} rx={6 + 30 * scAt(y)} ry={1.5 + 2 * scAt(y)} fill="#E6F7FB" opacity={0.6} />; })}
        {/* belgi: OROLGA */}
        <g transform={`translate(${rivAt(1750) + 120},1750) scale(${scAt(1750)})`}>
          <rect x={-4} y={-90} width={8} height={90} fill="#5A4030" />
          <path d="M-60,-130 L60,-130 L84,-110 L60,-90 L-60,-90Z" fill="#1F7FB8" stroke={INK} strokeWidth={4} />
          <text x={8} y={-100} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={30} fill="#fff">OROLGA</text>
        </g>
      </World15>
      <Vig k={0.3} />
      <div style={{position: 'absolute', left: 540, top: 470, transform: `translate(-50%,-50%) scale(${popS(f, 0, 10)})`, fontFamily: OSW, fontWeight: 700, fontSize: 150, color: '#fff', WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', textShadow: '0 12px 0 rgba(0,0,0,0.5)'}}>{year}</div>
      <Card x={540} y={620} k={popS(f, 10, 10)} bg="#6FA03E" col="#fff" fs={48}>SUV → PAXTAGA</Card>
    </AbsoluteFill>
  );
};

// ---------- 8. Dengiz qochdi: 100+ km ----------
export const S08Retreat: React.FC<SP> = ({dur}) => {
  const f = useCurrentFrame();
  const L = 0.9 * (1 - ease(f, 0, 42));
  const yS = ySh(L);
  const cam = camMv(f, {x: 1080, y: 1200, s: 0.98}, {x: 980, y: 1520, s: 1.55}, dur);
  const lp = ease(f, 40, 66);
  const sx = 960, sy = 1600, ex = 1120, ey = 908;
  const mx = sx + (ex - sx) * lp, my = sy + (ey - sy) * lp;
  const cx = 500 + f * 5;
  return (
    <AbsoluteFill>
      <World15 f={f} cam={cam} L={L} tod={2.2}>
        <Ships list={[{x: 640, y: 1160, seed: 2, tilt: 7, s: 1.1}, {x: 1300, y: 1290, seed: 3, tilt: -5, flip: true}, {x: 1720, y: 1090, seed: 4, tilt: 4, s: 1.2}, {x: 960, y: 1640, seed: 5, tilt: 8, s: 1.05}]} f={f} yS={yS} tod={2} />
        {lp > 0 && <g>
          <line x1={sx} y1={sy} x2={mx} y2={my} stroke="#FF4D3D" strokeWidth={6} strokeDasharray="22 14" />
          <circle cx={mx} cy={my} r={9} fill="#FF4D3D" />
        </g>}
        <Camel x={cx} y={1800} s={scAt(1800) * 0.3} f={f} walk={f * 0.22} />
      </World15>
      <Vig k={0.35} />
      {lp > 0.5 && (() => { const [px, py] = toScr((sx + ex) / 2 + 40, (sy + ey) / 2, cam); return <Card x={Math.min(900, Math.max(260, px + 160))} y={Math.max(380, py)} k={popS(f, 54, 10)} bg={RED} col="#fff" fs={78} rot={-4}>100+ KM</Card>; })()}
    </AbsoluteFill>
  );
};

// ---------- 9. Ko'karal to'g'oni: suv va baliq qaytdi ----------
export const S09Dam: React.FC<SP> = ({w, dur}) => {
  const f = useCurrentFrame();
  const cam = camMv(f, {x: 1060, y: 1330, s: 1.6}, {x: 1100, y: 1360, s: 1.8}, dur);
  const rise = ease(f, 0, dur * 0.6);
  const L = 0.95;
  const DY = 1360; // to'g'on tepasi
  const gates = [800, 920, 1040, 1160, 1280, 1400];
  const net = (
    <g>
      <path d={`M1180,${DY + 4} Q1200,${DY + 70} 1235,${DY + 120 + Math.sin(f * 0.1) * 5} Q1270,${DY + 75} 1290,${DY + 6}`} fill="rgba(240,240,230,0.25)" stroke="#E9E4D6" strokeWidth={2} />
      {Array.from({length: 6}).map((_, i) => <line key={i} x1={1185 + i * 20} y1={DY + 8} x2={1215 + i * 8} y2={DY + 110} stroke="#E9E4D6" strokeWidth={1} opacity={0.7} />)}
      {[0, 1, 2, 3].map((i) => <Fish key={i} x={1215 + i * 13} y={DY + 85 - i * 8} s={0.28} f={f} ph={i * 1.7} rot={-30 + Math.sin(f * 0.3 + i) * 25} col="#B8C6CF" />)}
    </g>
  );
  return (
    <AbsoluteFill>
      <World15 f={f} cam={cam} L={L} tod={1.95} noCoast>
        {/* to'g'on orqasidagi suv sathi ko'tariladi */}
        <rect x={-900} y={DY - 6 - 20 * rise} width={3600} height={26 + 20 * rise} fill={seaCols(1.95).near} opacity={0.9} />
        {[0, 1, 2].map((k) => <JumpFish key={k} x={760 + k * 260} y={DY - 30} dist={70} h={60} t={((f + k * 23) % 55) / 34} s={0.4} f={f} ph={k} />)}
        {/* to'g'on */}
        <rect x={-900} y={DY} width={3600} height={14} fill="#CFCBC2" />
        <rect x={-900} y={DY + 14} width={3600} height={90} fill="#B5B0A6" />
        {Array.from({length: 40}).map((_, i) => <line key={i} x1={-900 + i * 90} y1={DY + 14} x2={-900 + i * 90} y2={DY + 104} stroke="#9A958B" strokeWidth={2} />)}
        {Array.from({length: 60}).map((_, i) => <rect key={i} x={-880 + i * 60} y={DY - 10} width={3} height={10} fill="#8A857C" />)}
        <rect x={-900} y={DY - 11} width={3600} height={3} fill="#8A857C" />
        {gates.map((gx, i) => (
          <g key={i}>
            <rect x={gx - 34} y={DY + 30} width={68} height={60} fill="#3A4652" />
            {Array.from({length: 6}).map((_, k) => { const y = DY + 30 + ((f * 4 + k * 12) % 72); return <rect key={k} x={gx - 30 + (k % 3) * 2} y={y} width={60} height={10} fill="#EAF7FB" opacity={0.7 * (1 - (y - DY - 30) / 80)} />; })}
            {Array.from({length: 8}).map((_, k) => { const a = (f * 2 + k * 9) % 30; return <circle key={k} cx={gx - 30 + k * 8 + Math.sin(k + f * 0.2) * 4} cy={DY + 100 + a * 0.6} r={6 + a * 0.4} fill="#fff" opacity={0.7 * (1 - a / 30)} />; })}
          </g>
        ))}
        <text x={1100} y={DY + 24} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={14} fill="#3A3A3A">KO'KARAL TO'G'ONI</text>
        {net}
        {[0, 1].map((k) => <JumpFish key={`d${k}`} x={900 + k * 380} y={DY + 150} dist={60} h={50} t={((f + 12 + k * 29) % 60) / 32} s={0.45} f={f} ph={k + 3} />)}
        <Gulls f={f} n={6} cx={1100} cy={1170} spread={500} s={0.35} />
      </World15>
      {(() => { const [x, y] = toScr(1150, DY, cam); return <Char x={x} y={y} h={230} jacket="#3E5A73" pants="#2A2E36" hair="short" hairColor="#1E1A18" skin="#C98E66" beard="#2B201C" mouth="grin" brow="up" blink={blinkAt(f, 70)} armL={{up: 50 + Math.sin(f * 0.15) * 15, fore: 60}} armR={{up: 40 + Math.sin(f * 0.15) * 15, fore: 70}} />; })()}
      <Vig k={0.3} />
      <div style={{position: 'absolute', left: 540, top: 600, transform: `translate(-50%,-50%) scale(${popS(f, w(60) + 2, 10)}) rotate(-6deg)`, border: `9px solid ${GREEN}`, borderRadius: 18, padding: '4px 30px', fontFamily: OSW, fontWeight: 700, fontSize: 92, color: GREEN, background: 'rgba(10,30,20,0.75)', whiteSpace: 'nowrap'}}>HAQIQIY · 2005</div>
      <Card x={540} y={455} k={popS(f, w(69), 10)} bg="#1F7FB8" col="#fff" fs={52}>SUV ↑   BALIQ ↑</Card>
    </AbsoluteFill>
  );
};

// ---------- 10. Sen suzgan bo'larmiding? ----------
export const S10Ask: React.FC<SP> = ({dur}) => {
  const f = useCurrentFrame();
  const cam = camMv(f, {x: 1120, y: 1430, s: 1.6}, {x: 1150, y: 1440, s: 1.75}, dur);
  const L = 0.95;
  const ship = {x: 1000, y: 1640, seed: 21, tilt: 0, s: 1};
  const sc = scAt(ship.y);
  const bob = Math.sin(f * 0.07 + ship.seed * 2) * 4;
  const [hx, hy] = toScr(ship.x + 205 * sc, ship.y - 128 * sc + bob, cam);
  return (
    <AbsoluteFill>
      <World15 f={f} cam={cam} L={L} tod={1.95}>
        <Ships list={[{x: 1500, y: 1250, seed: 22, tilt: 0, flip: true, s: 0.9}, ship]} f={f} yS={ySh(L)} tod={1.95} fixedFlo={1} />
        {[0, 1].map((k) => <JumpFish key={k} x={1300 + k * 200} y={1720 + k * 30} dist={80} h={70} t={((f + k * 27) % 54) / 34} s={0.55} f={f} ph={k + 5} />)}
        <Gulls f={f} n={7} cx={1150} cy={980} spread={600} s={0.6} />
      </World15>
      <Char x={hx} y={hy} h={330} jacket="#F2C14E" hair="curly" hairColor="#2B201C" skin="#EBC09A" mouth="grin" brow="up" blink={blinkAt(f, 58)} look={[0.4, 0]} armR={{up: 150, fore: 20 + Math.sin(f * 0.4) * 25}} armL={{up: 25, fore: 15}} />
      <Vig k={0.3} />
      <Card x={540} y={520} k={popS(f, 4, 12)} bg={GOLD} fs={74}>SEN SUZARMIDING?</Card>
    </AbsoluteFill>
  );
};
