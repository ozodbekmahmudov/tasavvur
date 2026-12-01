// NAMUNA DUNYO (Orol/Mo'ynoq): har video uchun YANGI dunyo fayli shu uslubda yoziladi (bitta SVG sahna).
// Dunyo koordinatasi: ufq HZ=900; pastga qarab yaqinlashadi (dk 0..1), kamera {x,y,s} — kadr markazi.
// L = suv sathi (0 = quruq cho'l, 1 ≈ qirg'oq oldingi planda); yS = qirg'oq chizig'i.
import React from 'react';
import {random} from 'remotion';

export const HZ = 900;
export type Cam15 = {x: number; y: number; s: number};
export const lerpC = (a: Cam15, b: Cam15, t: number): Cam15 => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, s: a.s + (b.s - a.s) * t});
export const toScr = (x: number, y: number, c: Cam15): [number, number] => [(x - c.x) * c.s + 540, (y - c.y) * c.s + 960];
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const dk = (y: number) => cl((y - HZ) / 1020);
export const scAt = (y: number) => 0.22 + 1.05 * dk(y);
export const ySh = (L: number) => HZ + 6 + L * 800;

// --- ranglar ---
const hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => {
  const A = hx(a), B = hx(b), k = cl(t);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
};
// tod: 0 tun, 1 tong, 2 kun
const tri = (tod: number, n: string, d: string, k: string) => (tod <= 1 ? mix(n, d, tod) : mix(d, k, tod - 1));
export const seaCols = (tod: number) => ({
  far: tri(tod, '#1C2C4E', '#E9B08A', '#A8DCEB'),
  mid: tri(tod, '#132342', '#5E86A8', '#2C8FB5'),
  near: tri(tod, '#0E1C36', '#3E7FA0', '#2AA7B8'),
});

// ---------- osmon ----------
const Sky: React.FC<{tod: number; f: number}> = ({tod, f}) => {
  const top = tri(tod, '#070D26', '#40598F', '#3E8FD6');
  const midC = tri(tod, '#15224A', '#E9927A', '#8FC6EC');
  const bot = tri(tod, '#2A3B68', '#FFCF96', '#D6EEF7');
  const night = cl(1 - tod);
  const sunY = tod <= 1 ? 870 : 870 - (tod - 1) * 560;
  const sunR = tod <= 1 ? 70 : 70 - (tod - 1) * 22;
  return (
    <g>
      <defs>
        <linearGradient id="sky15" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} /><stop offset="0.62" stopColor={midC} /><stop offset="1" stopColor={bot} />
        </linearGradient>
        <radialGradient id="sun15"><stop offset="0" stopColor="#FFFDF0" /><stop offset="0.45" stopColor={tod < 1.4 ? '#FFD27A' : '#FFF6D0'} /><stop offset="1" stopColor="#FFB060" stopOpacity="0" /></radialGradient>
        <radialGradient id="moon15"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.5" stopColor="#E8EEFF" stopOpacity="0.5" /><stop offset="1" stopColor="#E8EEFF" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x={-2000} y={-1400} width={6000} height={HZ + 1400 + 4} fill="url(#sky15)" />
      {night > 0.02 && Array.from({length: 140}).map((_, i) => {
        const x = -600 + random(`sx${i}`) * 3600, y = -900 + random(`sy${i}`) * 1650;
        return <circle key={i} cx={x} cy={y} r={0.8 + random(`sr${i}`) * 2.2} fill="#fff" opacity={night * (0.35 + 0.65 * Math.abs(Math.sin(f * 0.05 + i)))} />;
      })}
      {night > 0.02 && <g opacity={night}><circle cx={760} cy={260} r={160} fill="url(#moon15)" /><circle cx={760} cy={260} r={46} fill="#F4F2E8" /><circle cx={748} cy={250} r={9} fill="#DAD6C8" /><circle cx={775} cy={275} r={6} fill="#DAD6C8" /></g>}
      {tod > 0.5 && <g opacity={cl((tod - 0.5) * 2)}><circle cx={1820} cy={sunY} r={sunR * 4} fill="url(#sun15)" /><circle cx={1820} cy={sunY} r={sunR} fill="#FFF8E0" /></g>}
      {Array.from({length: 9}).map((_, i) => {
        const y = 150 + random(`cy${i}`) * 520;
        const sp = 0.15 + 0.35 * (y / 700);
        const x = -700 + ((random(`cx${i}`) * 3800 + f * sp) % 3800);
        const s = 0.6 + random(`cs${i}`) * 1.1;
        const c = tri(tod, '#26355E', '#F7B7A0', '#FFFFFF');
        const sh = tri(tod, '#1A2548', '#C9849A', '#D9E8F3');
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${s})`} opacity={0.85}>
            <ellipse cx={0} cy={12} rx={130} ry={22} fill={sh} />
            <ellipse cx={-50} cy={0} rx={60} ry={34} fill={c} /><ellipse cx={10} cy={-14} rx={70} ry={44} fill={c} /><ellipse cx={70} cy={2} rx={55} ry={30} fill={c} />
          </g>
        );
      })}
    </g>
  );
};

// ---------- cho'l: qum, sho'r, yoriqlar, saksovul ----------
const CRACKS = (() => {
  const rows: [number, number][][] = [];
  for (let j = 0; j < 26; j++) {
    const y = HZ + 1500 * Math.pow(j / 25, 1.55);
    const step = 40 + 230 * dk(y);
    const row: [number, number][] = [];
    for (let x = -700; x < 3100; x += step) row.push([x + (random(`kx${j}_${x}`) - 0.5) * step * 0.7, y + (random(`ky${j}_${x}`) - 0.5) * step * 0.18]);
    rows.push(row);
  }
  let d = '';
  rows.forEach((row, j) => {
    row.forEach((p, i) => {
      const q = row[i + 1];
      if (q) d += `M${p[0].toFixed(1)},${p[1].toFixed(1)} L${((p[0] + q[0]) / 2).toFixed(1)},${(p[1] + (random(`m${j}${i}`) - 0.5) * 6).toFixed(1)} L${q[0].toFixed(1)},${q[1].toFixed(1)} `;
      const nr = rows[j + 1];
      if (nr) {
        let best = nr[0];
        nr.forEach((r) => { if (Math.abs(r[0] - p[0]) < Math.abs(best[0] - p[0])) best = r; });
        if (random(`v${j}${i}`) > 0.15) d += `M${p[0].toFixed(1)},${p[1].toFixed(1)} L${best[0].toFixed(1)},${best[1].toFixed(1)} `;
      }
    });
  });
  return d;
})();
const SALT = Array.from({length: 46}).map((_, i) => {
  const y = HZ + 20 + Math.pow(random(`sy${i}`), 1.3) * 1400;
  return {x: -600 + random(`sxx${i}`) * 3600, y, rx: (40 + random(`sw${i}`) * 140) * scAt(y) * 2.2, ry: (8 + random(`sh${i}`) * 26) * scAt(y) * 1.6};
});
const BUSH = Array.from({length: 34}).map((_, i) => ({x: -500 + random(`bx${i}`) * 3400, y: HZ + 30 + Math.pow(random(`by${i}`), 1.2) * 1350, k: random(`bk${i}`)}));
const Bush: React.FC<{x: number; y: number; s: number; k: number}> = ({x, y, s, k}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={34} ry={6} fill="#000" opacity={0.18} />
    {Array.from({length: 9}).map((_, i) => { const a = -160 + i * 17 + k * 10; const r = 26 + ((i * 7) % 11); return <path key={i} d={`M0,0 Q${Math.cos((a * Math.PI) / 180) * r * 0.4},${-10} ${Math.cos((a * Math.PI) / 180) * r},${Math.sin((a * Math.PI) / 180) * r * 0.9}`} stroke="#5E5A3A" strokeWidth={2.4} fill="none" />; })}
    <ellipse cx={-8} cy={-18} rx={16} ry={9} fill="#7C7E55" opacity={0.85} /><ellipse cx={10} cy={-22} rx={14} ry={8} fill="#8C8B5E" opacity={0.85} /><ellipse cx={2} cy={-28} rx={10} ry={6} fill="#9D9A6A" opacity={0.8} />
  </g>
);
const Desert: React.FC<{tod: number; sepia?: boolean}> = ({tod}) => {
  const far = tri(tod, '#3A3E52', '#D6A884', '#E3CFA6');
  const near = tri(tod, '#2C2C3A', '#B8865E', '#CBA675');
  return (
    <g>
      <defs>
        <linearGradient id="des15" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={far} /><stop offset="1" stopColor={near} /></linearGradient>
        <filter id="grain15" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} result="n" /><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.18  0 0 0 0.55 0" /></filter>
      </defs>
      <rect x={-2000} y={HZ} width={6000} height={1700} fill="url(#des15)" />
      <rect x={-2000} y={HZ} width={6000} height={1700} filter="url(#grain15)" opacity={0.5} />
      {SALT.map((s, i) => <ellipse key={i} cx={s.x} cy={s.y} rx={s.rx} ry={s.ry} fill={tri(tod, '#5D6378', '#F3E1CF', '#F7F3EA')} opacity={0.55} />)}
      <path d={CRACKS} stroke={tri(tod, '#1E1E2A', '#7A5434', '#8A6A44')} strokeWidth={2.2} fill="none" opacity={0.75} />
      <path d={CRACKS} stroke={tri(tod, '#4A4E62', '#F1D2B0', '#F4E6CC')} strokeWidth={1.1} fill="none" opacity={0.5} transform="translate(0,2.2)" />
      {BUSH.map((b, i) => <Bush key={i} x={b.x} y={b.y} s={scAt(b.y) * 1.4} k={b.k} />)}
    </g>
  );
};

// ---------- dengiz ----------
export const Sea: React.FC<{yS: number; tod: number; f: number; crest?: number; sunX?: number}> = ({yS, tod, f, crest = 0, sunX = 1820}) => {
  if (yS <= HZ + 1) return null;
  const c = seaCols(tod);
  const rows = 34;
  const glint = tod > 0.6 ? cl((tod - 0.6) / 0.6) : 0;
  const moon = cl(1 - tod);
  return (
    <g>
      <defs>
        <linearGradient id="sea15" gradientUnits="userSpaceOnUse" x1="0" y1={HZ} x2="0" y2={Math.max(yS, HZ + 300)}>
          <stop offset="0" stopColor={c.far} /><stop offset="0.25" stopColor={c.mid} /><stop offset="1" stopColor={c.near} />
        </linearGradient>
        <linearGradient id="glint15" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="0.5" stopColor="#FFF4D6" stopOpacity="0.7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      {/* nam qum chizig'i */}
      <rect x={-2000} y={yS - 4} width={6000} height={26 * scAt(yS) + 10} fill={tri(tod, '#1A1C28', '#7E5A40', '#9B7C55')} opacity={0.55} />
      <rect x={-2000} y={HZ} width={6000} height={yS - HZ} fill="url(#sea15)" />
      {/* to'lqin qatorlari */}
      {Array.from({length: rows}).map((_, j) => {
        const t = Math.pow((j + 0.5) / rows, 1.7);
        const y = HZ + (yS - HZ) * t;
        const s = scAt(y);
        const lam = 30 + 240 * s, amp = 0.6 + 5.5 * s;
        const ph = f * (0.05 + 0.04 * s) + j * 1.7;
        let d = `M-2000,${y.toFixed(1)}`;
        for (let x = -2000; x <= 4000; x += lam / 4) d += ` L${x.toFixed(0)},${(y + Math.sin((x / lam) * Math.PI * 2 + ph) * amp).toFixed(1)}`;
        return (
          <g key={j}>
            <path d={d} stroke={tri(tod, '#3A5480', '#FFE2C2', '#E6F7FB')} strokeWidth={0.8 + 2.6 * s} fill="none" opacity={0.18 + 0.22 * s} />
            <path d={d} stroke={tri(tod, '#07122A', '#2B5A7A', '#17708E')} strokeWidth={1 + 3 * s} fill="none" opacity={0.25} transform={`translate(0,${(3 + 6 * s).toFixed(1)})`} />
          </g>
        );
      })}
      {/* quyosh/oy yo'li */}
      {(glint > 0 || moon > 0) && Array.from({length: 70}).map((_, i) => {
        const t = Math.pow(random(`gl${i}`), 1.4);
        const y = HZ + 4 + (yS - HZ) * t;
        const s = scAt(y);
        const x = (glint > 0 ? sunX : 760) + (random(`gx${i}`) - 0.5) * (60 + 520 * s);
        const on = Math.max(0, Math.sin(f * 0.21 + i * 2.3));
        return <ellipse key={i} cx={x} cy={y} rx={(6 + 30 * s) * on} ry={1 + 2.2 * s} fill={glint > 0 ? '#FFF7DA' : '#DDE6FF'} opacity={Math.max(glint, moon * 0.7) * 0.9} />;
      })}
      {/* qirg'oq ko'pigi */}
      {(() => {
        const s = scAt(yS);
        let d = `M-2000,${yS}`, d2 = `M-2000,${yS}`;
        for (let x = -2000; x <= 4000; x += 24) {
          d += ` L${x},${(yS - 3 * s - Math.abs(Math.sin(x * 0.013 + f * 0.09)) * 9 * s).toFixed(1)}`;
          d2 += ` L${x},${(yS - 16 * s - Math.abs(Math.sin(x * 0.009 - f * 0.07 + 1)) * 12 * s).toFixed(1)}`;
        }
        return (
          <g>
            <path d={d2} stroke="#fff" strokeWidth={2 + 4 * s} fill="none" opacity={0.35} />
            <path d={d} stroke="#fff" strokeWidth={4 + 9 * s} fill="none" opacity={0.75} strokeLinecap="round" />
          </g>
        );
      })()}
      {/* kelayotgan katta to'lqin */}
      {crest > 0.01 && (() => {
        const s = scAt(yS);
        const h = (30 + 120 * s) * crest;
        let d = `M-2000,${yS}`;
        for (let x = -2000; x <= 4000; x += 30) d += ` L${x},${(yS - h - Math.sin(x * 0.011 + f * 0.2) * h * 0.18).toFixed(1)}`;
        d += ` L4000,${yS} Z`;
        return (
          <g>
            <path d={d} fill={c.mid} opacity={0.95} />
            <path d={d} fill="none" stroke="#F4FBFF" strokeWidth={6 + 14 * s} opacity={0.9} />
            {Array.from({length: 60}).map((_, i) => {
              const x = -400 + random(`sp${i}`) * 3200;
              const a = (f * 2 + i * 13) % 40;
              return <circle key={i} cx={x + Math.sin(i) * a} cy={yS - h - a * (1 + s * 3) * crest} r={(2 + 6 * s) * (1 - a / 40)} fill="#fff" opacity={0.8 * crest} />;
            })}
          </g>
        );
      })()}
    </g>
  );
};

// ---------- uzoq qirg'oqlar: Mo'ynoq shahri va baliq zavodi ----------
const House: React.FC<{x: number; w: number; h: number; c: string; tod: number; i: number}> = ({x, w, h, c, tod, i}) => (
  <g>
    <rect x={x} y={848 - h} width={w} height={h} fill={c} />
    <rect x={x - 2} y={848 - h - 3} width={w + 4} height={4} fill="#8E7C66" />
    {Array.from({length: Math.max(1, Math.floor(w / 14))}).map((_, k) => <rect key={k} x={x + 4 + k * 14} y={848 - h + 6} width={6} height={6} fill={tod < 0.8 && (i + k) % 3 !== 0 ? '#FFD27A' : '#3A4652'} />)}
  </g>
);
export const FarCoast: React.FC<{tod: number; f: number; smoke: number; lamp?: boolean}> = ({tod, f, smoke, lamp}) => {
  const rock = tri(tod, '#262A3E', '#A77A5A', '#B8946A');
  const rockD = tri(tod, '#1A1D2C', '#7A5440', '#8E6E4C');
  const top = tri(tod, '#30344A', '#C49A70', '#D3B486');
  return (
    <g>
      {/* chap: Mo'ynoq jari */}
      <path d={`M-900,848 L640,848 Q700,850 720,872 L760,906 L-900,906 Z`} fill={rock} />
      <path d={`M-900,848 L640,848 Q700,850 720,872 L760,906 L-900,906 Z`} fill="none" stroke={rockD} strokeWidth={2} />
      {Array.from({length: 22}).map((_, i) => <path key={i} d={`M${-880 + i * 72},851 l${6 + (i % 3) * 4},${40 + (i % 4) * 5}`} stroke={rockD} strokeWidth={2} opacity={0.6} />)}
      <rect x={-900} y={844} width={1540} height={6} fill={top} />
      {Array.from({length: 16}).map((_, i) => <House key={i} x={-860 + i * 82 + (i % 3) * 9} w={30 + (i % 4) * 10} h={14 + (i % 3) * 6} c={['#E9DCC3', '#D8C7A6', '#EFE6D2', '#C9B8A0'][i % 4]} tod={tod} i={i} />)}
      {Array.from({length: 9}).map((_, i) => <ellipse key={i} cx={-820 + i * 160} cy={826} rx={7} ry={26} fill={tri(tod, '#1C2A26', '#5C6B3C', '#6E8A46')} />)}
      {/* mayoq */}
      <g transform="translate(300,848)">
        <path d="M-9,0 L-6,-78 L6,-78 L9,0 Z" fill="#F4F1EA" />
        {[0, 1, 2].map((k) => <path key={k} d={`M${-8.6 + k * 1},${-14 - k * 24} L${-7.8 + k * 1},${-26 - k * 24} L${7.8 - k * 1},${-26 - k * 24} L${8.6 - k * 1},${-14 - k * 24} Z`} fill="#D2463A" />)}
        <rect x={-8} y={-90} width={16} height={12} fill="#2A3440" /><path d="M-10,-90 L0,-100 L10,-90Z" fill="#D2463A" />
        {lamp && <g opacity={cl(1 - tod)}><circle cx={0} cy={-84} r={22} fill="#FFE9A0" opacity={0.5} /><path d={`M0,-84 L${600 * Math.cos(f * 0.08)},${-84 - 40} L${600 * Math.cos(f * 0.08)},${-84 + 40} Z`} fill="#FFF3C2" opacity={0.18} /></g>}
      </g>
      {/* Orol yodgorligi: zinapoya + stela */}
      <g transform="translate(560,848)">
        {Array.from({length: 9}).map((_, i) => <rect key={i} x={30 + i * 9} y={i * 6.4} width={12} height={3} fill="#EDE6D8" opacity={0.9} />)}
        <path d="M-6,0 L-3,-96 L3,-96 L6,0Z" fill="#F7F5F0" /><path d="M3,-96 Q26,-76 4,-40Z" fill="#3E86B8" />
        <rect x={-18} y={-4} width={36} height={4} fill="#CFC6B4" />
      </g>
      {/* o'ng: baliq zavodi */}
      <path d={`M1880,906 L1920,866 Q1940,849 1990,848 L3200,848 L3200,906 Z`} fill={rock} />
      <rect x={1900} y={844} width={1300} height={6} fill={top} />
      <g>
        {[0, 1, 2, 3].map((k) => (
          <g key={k} transform={`translate(${2000 + k * 96},848)`}>
            <rect x={0} y={-52} width={92} height={52} fill={['#B6573A', '#A84E35', '#BE6142', '#A9533A'][k]} />
            <path d="M0,-52 L23,-70 L23,-52 L46,-70 L46,-52 L69,-70 L69,-52 L92,-70 L92,-52 Z" fill="#8A8F96" />
            {Array.from({length: 5}).map((_, w) => <rect key={w} x={7 + w * 17} y={-40} width={9} height={14} fill={tod < 0.8 ? '#FFD27A' : '#2C3640'} opacity={0.9} />)}
          </g>
        ))}
        <rect x={2010} y={-8 + 848 - 70} width={360} height={9} fill="#F1EBDD" />
        <text x={2190} y={848 - 72} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={8} fill="#2A1A12">BALIQ KONSERVA ZAVODI</text>
        <g transform="translate(2420,848)">
          <path d="M-12,0 L-7,-150 L7,-150 L12,0Z" fill="#E9E3D8" />
          {[0, 1, 2, 3].map((k) => <path key={k} d={`M${-11 + k * 1.1},${-20 - k * 36} L${-10 + k * 1.1},${-36 - k * 36} L${10 - k * 1.1},${-36 - k * 36} L${11 - k * 1.1},${-20 - k * 36}Z`} fill="#C2392F" />)}
        </g>
        <Smoke x={2420} y={698} f={f} k={smoke} />
      </g>
    </g>
  );
};
export const Smoke: React.FC<{x: number; y: number; f: number; k: number; s?: number}> = ({x, y, f, k, s = 1}) => {
  if (k <= 0.01) return null;
  return (
    <g>
      {Array.from({length: 18}).map((_, i) => {
        const life = 140;
        const age = (f * 1.2 + i * (life / 18)) % life;
        const t = age / life;
        const px = x + (age * 0.9 + Math.sin(age * 0.06 + i) * 10) * s;
        const py = y - age * 1.3 * s;
        const r = (8 + age * 0.33) * s;
        return <circle key={i} cx={px} cy={py} r={r} fill={mix('#6E6A66', '#C9C6C2', t)} opacity={k * 0.6 * (1 - t) * Math.min(1, age / 8)} />;
      })}
    </g>
  );
};

// ---------- kema (zanglagan baliqchi kemasi) ----------
export const Ship: React.FC<{x: number; y: number; s?: number; f: number; flo: number; tilt?: number; seed?: number; fresh?: boolean; name?: string; tod: number; flip?: boolean}> = ({x, y, s = 1, f, flo, tilt = 5, seed = 1, fresh, name = "MO'YNOQ", tod, flip}) => {
  const sc = scAt(y) * s;
  const bob = Math.sin(f * 0.07 + seed * 2) * 4 * flo;
  const rot = tilt * (1 - flo) + Math.sin(f * 0.05 + seed) * 1.6 * flo;
  const sink = 22 * (1 - flo);
  const id = `sh${seed}`;
  const dark = tri(tod, '#2A1810', '#6E3A22', '#7A3418');
  const hullTop = fresh ? '#22364F' : tri(tod, '#4A2A1C', '#B8603A', '#A44A26');
  const hullBot = fresh ? '#15253A' : tri(tod, '#24140E', '#5E2A16', '#4A1E10');
  const paint = fresh ? '#F3F1EA' : tri(tod, '#2C4A50', '#4E8A88', '#2F6F79');
  const cabin = fresh ? '#F6F4EE' : tri(tod, '#5A5A60', '#D8C2A8', '#D9D2C3');
  const sea = seaCols(tod);
  const body = (
    <g>
      <defs>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={hullTop} /><stop offset="0.55" stopColor={mix(hullTop, hullBot, 0.5)} /><stop offset="1" stopColor={hullBot} /></linearGradient>
      </defs>
      {/* mast va arqonlar */}
      <line x1={70} y1={-108} x2={70} y2={-300} stroke={dark} strokeWidth={6} />
      <line x1={40} y1={-262} x2={100} y2={-262} stroke={dark} strokeWidth={5} />
      <path d="M70,-300 L232,-128 M70,-300 L-140,-176 M70,-262 L150,-116" stroke={dark} strokeWidth={1.6} fill="none" opacity={0.8} />
      {/* rubka */}
      <rect x={-160} y={-178} width={118} height={80} fill={cabin} />
      <rect x={-140} y={-220} width={70} height={44} fill={cabin} />
      <rect x={-146} y={-224} width={82} height={6} fill={fresh ? '#C23A2E' : dark} />
      <rect x={-166} y={-182} width={130} height={6} fill={fresh ? '#C23A2E' : dark} />
      {[0, 1, 2].map((k) => <rect key={k} x={-134 + k * 21} y={-210} width={15} height={16} fill={tod < 0.8 ? '#FFCF7A' : '#1E2B33'} />)}
      {[0, 1, 2, 3].map((k) => <rect key={k} x={-150 + k * 27} y={-160} width={18} height={18} rx={3} fill="#1E2B33" />)}
      {!fresh && Array.from({length: 7}).map((_, k) => <path key={k} d={`M${-156 + k * 17},-176 l${random(`${id}r${k}`) * 4},${18 + random(`${id}q${k}`) * 50}`} stroke="#8A4A26" strokeWidth={3} opacity={0.45} />)}
      <rect x={-104} y={-262} width={16} height={42} fill={fresh ? '#1E2430' : '#2A2220'} /><rect x={-104} y={-252} width={16} height={8} fill="#C23A2E" />
      {/* korpus */}
      <path d="M-200,-95 L170,-110 Q215,-115 240,-135 Q225,-60 165,0 L-165,0 Q-200,-20 -206,-55 Z" fill={`url(#${id}h)`} />
      <path d="M-198,-92 L170,-106 Q205,-110 228,-126 L224,-112 Q200,-98 168,-92 L-198,-78Z" fill={paint} opacity={fresh ? 1 : 0.75} />
      <path d="M-170,-14 L163,-14 L165,0 L-165,0Z" fill={fresh ? '#B23A2E' : '#5A1A12'} opacity={0.85} />
      {!fresh && Array.from({length: 16}).map((_, k) => { const xx = -190 + k * 25 + random(`${id}s${k}`) * 10; return <path key={k} d={`M${xx},${-88 + k * -0.7} l${random(`${id}a${k}`) * 3},${20 + random(`${id}b${k}`) * 60}`} stroke="#3A160A" strokeWidth={3 + random(`${id}w${k}`) * 3} opacity={0.4} strokeLinecap="round" />; })}
      {!fresh && Array.from({length: 10}).map((_, k) => <circle key={k} cx={-180 + random(`${id}c${k}`) * 380} cy={-90 + random(`${id}d${k}`) * 16} r={3 + random(`${id}e${k}`) * 6} fill="#9A4422" opacity={0.75} />)}
      {[0, 1, 2, 3, 4].map((k) => <g key={k}><circle cx={-110 + k * 48} cy={-64} r={7} fill="#1A1412" /><circle cx={-110 + k * 48} cy={-64} r={7} fill="none" stroke={fresh ? '#C9CED6' : '#B07A55'} strokeWidth={2} /></g>)}
      <text x={150} y={-74} fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={17} fill={fresh ? '#fff' : '#E9D8C0'} opacity={fresh ? 1 : 0.6} textAnchor="middle" transform="rotate(-3,150,-74)">{name}</text>
      {/* panjara */}
      <path d="M-196,-112 L168,-126 Q210,-130 236,-150" stroke={fresh ? '#E6E8EE' : '#3A2A22'} strokeWidth={2.5} fill="none" />
      {Array.from({length: 14}).map((_, k) => <line key={k} x1={-190 + k * 28} y1={-95 - k * 1.1} x2={-190 + k * 28} y2={-112 - k * 1.1} stroke={fresh ? '#E6E8EE' : '#3A2A22'} strokeWidth={2} />)}
    </g>
  );
  return (
    <g transform={`translate(${x},${y + bob + sink * sc * 0.4})`}>
      {/* soya / aks */}
      {flo < 0.99 && <ellipse cx={30 * sc} cy={4 * sc} rx={260 * sc} ry={24 * sc} fill="#000" opacity={0.25 * (1 - flo)} />}
      {flo > 0.01 && (
        <g transform={`scale(${(flip ? -1 : 1) * sc},${-0.55 * sc}) rotate(${rot})`} opacity={0.22 * flo}>{body}</g>
      )}
      <g transform={`scale(${(flip ? -1 : 1) * sc},${sc}) rotate(${rot})`}>{body}</g>
      {/* qum ko'mib turgan joy */}
      {flo < 0.99 && <path d={`M${-240 * sc},${2 * sc} Q${-80 * sc},${-30 * sc} ${60 * sc},${-14 * sc} Q${180 * sc},${-4 * sc} ${250 * sc},${4 * sc} Z`} fill={tri(tod, '#2C2C3A', '#C3946A', '#D2B183')} opacity={1 - flo} />}
      {/* suv qatlami va ko'pik */}
      {flo > 0.01 && (
        <g opacity={flo}>
          <path d={`M${-270 * sc},${-14 * sc} ${Array.from({length: 19}).map((_, k) => `L${(-270 + k * 30) * sc},${(-16 + Math.sin(k * 1.3 + f * 0.15) * 4) * sc}`).join(' ')} L${270 * sc},${30 * sc} L${-270 * sc},${30 * sc} Z`} fill={sea.near} opacity={0.82} />
          <path d={`M${-240 * sc},${-15 * sc} ${Array.from({length: 17}).map((_, k) => `L${(-240 + k * 30) * sc},${(-17 + Math.sin(k * 1.7 - f * 0.18) * 3) * sc}`).join(' ')}`} stroke="#fff" strokeWidth={4 * sc} fill="none" opacity={0.8} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

// kichik yog'och qayiq (baliqchi)
export const Boat: React.FC<{x: number; y: number; s?: number; f: number; tod: number; seed?: number; col?: string}> = ({x, y, s = 1, f, tod, seed = 1, col = '#2F6FA8'}) => {
  const sc = scAt(y) * s;
  const bob = Math.sin(f * 0.09 + seed) * 3;
  const r = Math.sin(f * 0.06 + seed * 3) * 3;
  const sea = seaCols(tod);
  return (
    <g transform={`translate(${x},${y + bob}) scale(${sc}) rotate(${r})`}>
      <path d="M-70,-26 L70,-30 Q60,-4 46,0 L-52,0 Q-66,-8 -70,-26Z" fill="#F2EEE4" />
      <path d="M-70,-26 L70,-30 L68,-22 L-68,-18Z" fill={col} />
      <rect x={-30} y={-56} width={34} height={28} fill="#F2EEE4" /><rect x={-26} y={-50} width={10} height={9} fill="#2A3440" /><rect x={-12} y={-50} width={10} height={9} fill="#2A3440" />
      <line x1={30} y1={-30} x2={30} y2={-90} stroke="#5A4030" strokeWidth={3} />
      <path d={`M-80,-4 ${Array.from({length: 9}).map((_, k) => `L${-80 + k * 20},${-6 + Math.sin(k + f * 0.2) * 2}`).join(' ')} L80,14 L-80,14Z`} fill={sea.near} opacity={0.8} />
    </g>
  );
};

// ---------- baliq ----------
export const Fish: React.FC<{x: number; y: number; s: number; f: number; ph?: number; rot?: number; col?: string}> = ({x, y, s, f, ph = 0, rot = 0, col = '#9FB4C2'}) => {
  const tail = Math.sin(f * 0.6 + ph) * 22;
  const id = `fi${Math.round(ph * 100)}`;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix(col, '#2C4250', 0.6)} /><stop offset="0.45" stopColor={col} /><stop offset="1" stopColor="#F2F6F8" /></linearGradient></defs>
      <g transform={`rotate(${tail},-36,0)`}><path d="M-34,0 L-62,-18 Q-54,0 -62,18 Z" fill={mix(col, '#2C4250', 0.4)} /></g>
      <ellipse cx={0} cy={0} rx={40} ry={13} fill={`url(#${id})`} />
      <path d="M-10,-11 Q2,-24 14,-11Z" fill={mix(col, '#2C4250', 0.5)} />
      <path d={`M2,4 Q-6,${14 + Math.sin(f * 0.5 + ph) * 3} -12,6Z`} fill={mix(col, '#2C4250', 0.3)} opacity={0.8} />
      <path d="M20,-9 Q26,0 20,9" stroke="#2C4250" strokeWidth={1.4} fill="none" opacity={0.5} />
      <circle cx={28} cy={-3} r={3.2} fill="#111" /><circle cx={29} cy={-4} r={1} fill="#fff" />
      <ellipse cx={4} cy={-3} rx={22} ry={3} fill="#fff" opacity={0.35} />
    </g>
  );
};
// suvdan sakrayotgan baliq: t 0..1
export const JumpFish: React.FC<{x: number; y: number; dist: number; h: number; t: number; s: number; f: number; ph?: number}> = ({x, y, dist, h, t, s, f, ph = 0}) => {
  const splash = (t0: number, cx: number) => {
    const a = Math.abs(t - t0);
    if (a > 0.25) return null;
    const k = 1 - a / 0.25;
    return (
      <g>
        <ellipse cx={cx} cy={y} rx={30 * s * (1.4 - k)} ry={7 * s * (1.4 - k)} fill="none" stroke="#fff" strokeWidth={3 * s} opacity={k * 0.8} />
        {Array.from({length: 7}).map((_, i) => <circle key={i} cx={cx + (i - 3) * 7 * s} cy={y - Math.sin(k * Math.PI) * (10 + (i % 3) * 8) * s} r={3 * s} fill="#fff" opacity={k} />)}
      </g>
    );
  };
  const tt = cl(t);
  const px = x + dist * tt;
  const py = y - 4 * h * tt * (1 - tt);
  const ang = (Math.atan2(-4 * h * (1 - 2 * tt), dist) * 180) / Math.PI;
  return (
    <g>
      {splash(0, x)}{splash(1, x + dist)}
      {t > 0 && t < 1 && <Fish x={px} y={py} s={s} f={f} ph={ph} rot={ang} />}
    </g>
  );
};

// ---------- chag'alay ----------
export const Gull: React.FC<{x: number; y: number; s: number; f: number; ph?: number; flip?: boolean}> = ({x, y, s, f, ph = 0, flip}) => {
  const a = Math.sin(f * 0.32 + ph);
  const tip = -26 * a;
  return (
    <g transform={`translate(${x},${y}) scale(${(flip ? -1 : 1) * s},${s})`}>
      <path d={`M-4,0 Q-26,${tip - 12} -56,${tip}`} stroke="#F7F7F4" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d={`M-40,${tip * 0.8 - 4} L-56,${tip}`} stroke="#33373D" strokeWidth={7} strokeLinecap="round" />
      <path d={`M4,0 Q26,${tip - 12} 56,${tip}`} stroke="#E9E9E4" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d={`M40,${tip * 0.8 - 4} L56,${tip}`} stroke="#33373D" strokeWidth={7} strokeLinecap="round" />
      <ellipse cx={0} cy={2} rx={16} ry={7} fill="#FBFBF8" />
      <circle cx={14} cy={-1} r={6} fill="#FBFBF8" /><path d="M19,-1 L27,1 L19,2Z" fill="#F2B233" /><circle cx={15} cy={-2} r={1.2} fill="#111" />
      <path d="M-14,2 L-24,6 L-14,6Z" fill="#E4E4E0" />
    </g>
  );
};
export const Gulls: React.FC<{f: number; n?: number; cx?: number; cy?: number; spread?: number; s?: number}> = ({f, n = 7, cx = 1200, cy = 600, spread = 700, s = 0.8}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const r = random(`g${i}`);
      const x = cx + (r - 0.5) * spread + Math.sin(f * 0.012 + i) * 120 + f * (0.6 + r);
      const y = cy + (random(`gy${i}`) - 0.5) * spread * 0.35 + Math.sin(f * 0.03 + i * 2) * 20;
      return <Gull key={i} x={x} y={y} s={s * (0.6 + random(`gs${i}`) * 0.7)} f={f} ph={i * 1.3} flip={i % 4 === 0} />;
    })}
  </g>
);

// ---------- qamish ----------
export const Reeds: React.FC<{x: number; y: number; s: number; f: number; grow: number; n?: number}> = ({x, y, s, f, grow, n = 9}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {Array.from({length: n}).map((_, i) => {
      const h = (80 + ((i * 37) % 60)) * grow;
      const bx = (i - n / 2) * 9;
      const sw = Math.sin(f * 0.05 + i) * 8 * grow;
      return (
        <g key={i}>
          <path d={`M${bx},0 Q${bx + sw * 0.3},${-h * 0.5} ${bx + sw},${-h}`} stroke={i % 2 ? '#6F8A3A' : '#87A04A'} strokeWidth={3} fill="none" />
          {i % 3 === 0 && grow > 0.6 && <ellipse cx={bx + sw} cy={-h + 10} rx={3.5} ry={11} fill="#6B4A2A" transform={`rotate(${sw},${bx + sw},${-h + 10})`} />}
          <path d={`M${bx},-10 Q${bx - 18},${-h * 0.35} ${bx - 26 + sw * 0.5},${-h * 0.55}`} stroke="#7E9A44" strokeWidth={2} fill="none" opacity={0.8} />
        </g>
      );
    })}
  </g>
);

// ---------- tuya ----------
export const Camel: React.FC<{x: number; y: number; s: number; f: number; walk: number}> = ({x, y, s, f, walk}) => {
  const leg = (k: number) => Math.sin(walk + k) * 16;
  const c = '#C7A06A', d = '#A8824F';
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={90} ry={10} fill="#000" opacity={0.2} />
      {[[-48, 0], [-30, Math.PI], [36, Math.PI * 0.5], [54, Math.PI * 1.5]].map(([lx, ph], i) => (
        <g key={i} transform={`rotate(${leg(ph as number)},${lx},-92)`}><path d={`M${(lx as number) - 7},-92 L${(lx as number) - 5},-4 L${(lx as number) + 5},-4 L${(lx as number) + 7},-92Z`} fill={i % 2 ? d : c} /><ellipse cx={lx as number} cy={-2} rx={9} ry={4} fill={d} /></g>
      ))}
      <path d="M-70,-100 Q-72,-140 -40,-150 Q-20,-190 0,-150 Q20,-185 40,-148 Q72,-140 70,-104 Q40,-86 -60,-90Z" fill={c} />
      <path d="M62,-128 Q92,-140 98,-180 Q100,-200 116,-202 L136,-196 Q140,-188 130,-184 L112,-182 Q104,-140 74,-104Z" fill={c} />
      <circle cx={120} cy={-196} r={2.4} fill="#222" />
      <path d="M-70,-104 Q-86,-96 -84,-70" stroke={d} strokeWidth={5} fill="none" />
      <path d="M-30,-150 Q-10,-120 20,-150" stroke={d} strokeWidth={3} fill="none" opacity={0.6} />
    </g>
  );
};

// ---------- soyabon, poyezd ----------
export const Umbrella: React.FC<{x: number; y: number; s: number; c1: string; c2: string; f: number}> = ({x, y, s, c1, c2, f}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={20} cy={4} rx={80} ry={12} fill="#000" opacity={0.18} />
    <rect x={-46} y={-8} width={80} height={14} rx={3} fill={c2} opacity={0.9} transform="skewX(-20)" />
    <line x1={0} y1={0} x2={-4} y2={-120} stroke="#EDE8DC" strokeWidth={4} />
    <g transform={`rotate(${Math.sin(f * 0.06) * 2},-4,-120)`}>
      <path d="M-84,-108 Q-4,-168 76,-108 Z" fill={c1} />
      {[-1, 1].map((k) => <path key={k} d={`M-4,-140 Q${-4 + k * 30},-130 ${-4 + k * 46},-110 L${-4 + k * 20},-110Z`} fill={c2} />)}
      <path d="M-84,-108 Q-74,-100 -64,-108 Q-54,-100 -44,-108 Q-34,-100 -24,-108 Q-14,-100 -4,-108 Q6,-100 16,-108 Q26,-100 36,-108 Q46,-100 56,-108 Q66,-100 76,-108" fill={c1} stroke={c1} />
    </g>
  </g>
);
export const Train: React.FC<{x: number; y: number; s: number; f: number; moving: number}> = ({x, y, s, f, moving}) => {
  const car = (dx: number, loco: boolean, i: number) => (
    <g key={i} transform={`translate(${dx},0)`}>
      <rect x={0} y={-118} width={loco ? 170 : 220} height={96} rx={loco ? 10 : 6} fill={loco ? '#1F5FA8' : '#F1F1EC'} />
      {loco ? <path d="M170,-118 Q206,-112 214,-70 L214,-22 L170,-22Z" fill="#1F5FA8" /> : null}
      <rect x={0} y={-60} width={loco ? 214 : 220} height={12} fill={loco ? '#F4F4EE' : '#1F5FA8'} />
      {loco ? <path d="M176,-110 Q200,-104 206,-80 L176,-80Z" fill="#9EC9EE" /> : Array.from({length: 6}).map((_, w) => <rect key={w} x={12 + w * 34} y={-104} width={26} height={30} rx={4} fill="#9EC9EE" />)}
      {!loco && Array.from({length: 6}).map((_, w) => (w + i) % 2 === 0 ? <circle key={`p${w}`} cx={25 + w * 34} cy={-86} r={7} fill={['#E9B48C', '#C98E66', '#F0C8A4'][w % 3]} /> : null)}
      {[30, (loco ? 150 : 190)].map((wx, k) => <g key={k}><circle cx={wx} cy={-16} r={14} fill="#2A2A2E" /><circle cx={wx} cy={-16} r={5} fill="#8A8A90" transform={`rotate(${f * moving * 20},${wx},-16)`} /><line x1={wx - 10} y1={-16} x2={wx + 10} y2={-16} stroke="#8A8A90" strokeWidth={2} transform={`rotate(${f * moving * 20},${wx},-16)`} /></g>)}
      {loco && <text x={84} y={-70} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={18} fill="#fff">TOSHKENT — MO'YNOQ</text>}
    </g>
  );
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {car(-690, false, 2)}{car(-460, false, 1)}{car(-230, false, 0)}{car(0, true, 3)}
    </g>
  );
};
export const Track: React.FC<{y: number; s: number; x0?: number; x1?: number}> = ({y, s, x0 = -800, x1 = 3200}) => (
  <g>
    <rect x={x0} y={y - 6 * s} width={x1 - x0} height={22 * s} fill="#8C7A64" />
    {Array.from({length: Math.floor((x1 - x0) / (30 * s))}).map((_, i) => <rect key={i} x={x0 + i * 30 * s} y={y - 2 * s} width={14 * s} height={14 * s} fill="#5E4A36" />)}
    <rect x={x0} y={y - 4 * s} width={x1 - x0} height={3 * s} fill="#B9BCC2" /><rect x={x0} y={y + 6 * s} width={x1 - x0} height={3 * s} fill="#B9BCC2" />
  </g>
);

// ---------- port krani (1960) ----------
export const Crane: React.FC<{x: number; y: number; s: number; f: number; ph?: number}> = ({x, y, s, f, ph = 0}) => {
  const sw = Math.sin(f * 0.03 + ph) * 0.35 + 0.65;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-30} y={-20} width={60} height={20} fill="#3A3A3A" />
      {Array.from({length: 8}).map((_, i) => <g key={i}><line x1={-14} y1={-20 - i * 30} x2={14} y2={-50 - i * 30} stroke="#5A5A5A" strokeWidth={3} /><line x1={14} y1={-20 - i * 30} x2={-14} y2={-50 - i * 30} stroke="#5A5A5A" strokeWidth={3} /></g>)}
      <line x1={-14} y1={-20} x2={-14} y2={-260} stroke="#4A4A4A" strokeWidth={5} /><line x1={14} y1={-20} x2={14} y2={-260} stroke="#4A4A4A" strokeWidth={5} />
      <g transform={`scale(${sw},1) translate(0,-260)`}>
        <path d="M-60,0 L240,-10 L240,4 L-60,10Z" fill="#5A5A5A" /><line x1={0} y1={-60} x2={240} y2={-8} stroke="#4A4A4A" strokeWidth={3} /><line x1={0} y1={-60} x2={-60} y2={0} stroke="#4A4A4A" strokeWidth={3} />
        <line x1={200} y1={0} x2={200} y2={120 + Math.sin(f * 0.05) * 30} stroke="#222" strokeWidth={2} />
        <rect x={180} y={120 + Math.sin(f * 0.05) * 30} width={40} height={26} fill="#8A6A4A" />
      </g>
    </g>
  );
};

// ---------- butun dunyo ----------
export type WorldOpts = {f: number; cam: Cam15; L: number; tod: number; crest?: number; smoke?: number; lamp?: boolean; children?: React.ReactNode; front?: React.ReactNode; noCoast?: boolean};
export const World15: React.FC<WorldOpts> = ({f, cam, L, tod, crest = 0, smoke = 0, lamp, children, front, noCoast}) => {
  const yS = ySh(L);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <g transform={`translate(540,960) scale(${cam.s}) translate(${-cam.x},${-cam.y})`}>
        <Sky tod={tod} f={f} />
        <rect x={-2000} y={HZ - 8} width={6000} height={10} fill={tri(tod, '#2A3A62', '#FFD6B0', '#E7F2F6')} opacity={0.6} />
        <Desert tod={tod} />
        <Sea yS={yS} tod={tod} f={f} crest={crest} />
        {!noCoast && <FarCoast tod={tod} f={f} smoke={smoke} lamp={lamp} />}
        {children}
        {front}
      </g>
    </svg>
  );
};
