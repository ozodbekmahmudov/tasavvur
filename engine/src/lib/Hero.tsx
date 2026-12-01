// «Heroot» kanalining doimiy qahramoni — Hero. To'liq kodda (SVG) chizilgan.
// Katta bosh, katta ko'zlar, zamonaviy kiyim. Pozalar: qo'llar burchagi + yuz ifodasi + qarash.
// Xuddi shu chizma boshqa odamlar uchun ham ishlatiladi (rang, soch, soqol, do'ppi o'zgaradi).
import React from 'react';

export type Mouth = 'smile' | 'grin' | 'o' | 'flat' | 'worried' | 'open' | 'scream';
export type Brow = 'calm' | 'up' | 'angry' | 'sad';
export type Hair = 'short' | 'curly' | 'bald' | 'long' | 'bun';
export type ArmPose = {up: number; fore: number}; // gradus: 0 = pastga, + = tashqariga

export type Look = {
  skin?: string;
  hairColor?: string;
  hair?: Hair;
  jacket?: string;
  pants?: string;
  doppi?: boolean;
  beard?: string; // soqol rangi
  scarf?: string; // ro'mol rangi (ayollar)
  glasses?: boolean;
  outfit?: 'casual' | 'worker' | 'chef' | 'office' | 'temur'; // ishga mos kiyim
};

export type HeroProps = Look & {
  mouth?: Mouth;
  brow?: Brow;
  look?: [number, number];
  blink?: number;
  armL?: ArmPose;
  armR?: ArmPose;
  handL?: React.ReactNode;
  handR?: React.ReactNode;
  legs?: boolean;
  faceLight?: string;
  tilt?: number;
  frontHands?: boolean; // qo'llar yuz ustida (yuzni ushlagan poza)
  pupil?: number; // qorachiq kattaligi (qo'rquvda kichik)
  sit?: boolean; // o'tirgan: tizzalar oldinga bukilgan, boldirlar pastga (oyoq uchi baribir y=826 da)
  sweat?: boolean;
  walk?: number; // yurish fazasi (radian): oyoqlar sonidan tebranadi, qadam ko'tariladi
};

const INK = '#2A1A12';
const SW = 6;
const SH = {L: [128, 478], R: [272, 478]} as const;
const UP_LEN = 105;
const FORE_LEN = 98;

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
};

const rad = (d: number) => (d * Math.PI) / 180;
const armPts = (side: -1 | 1, p: ArmPose) => {
  const [sx, sy] = side < 0 ? SH.L : SH.R;
  const a1 = rad(p.up) * side;
  const ex = sx + Math.sin(a1) * UP_LEN;
  const ey = sy + Math.cos(a1) * UP_LEN;
  const a2 = rad(p.up + p.fore) * side;
  return {sx, sy, ex, ey, hx: ex + Math.sin(a2) * FORE_LEN, hy: ey + Math.cos(a2) * FORE_LEN};
};

const Arm: React.FC<{side: -1 | 1; p: ArmPose; prop?: React.ReactNode; jacket: string; skin: string}> = ({side, p, prop, jacket, skin}) => {
  const {sx, sy, ex, ey, hx, hy} = armPts(side, p);
  const d = `M${sx},${sy} L${ex},${ey} L${hx},${hy}`;
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={58 + SW * 2} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={jacket} strokeWidth={58} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${ex},${ey} L${hx},${hy}`} fill="none" stroke={shade(jacket, 0.75)} strokeWidth={20} strokeLinecap="round" opacity={0.35} />
      {prop ? <g transform={`translate(${hx},${hy})`}>{prop}</g> : null}
      <circle cx={hx} cy={hy} r={27} fill={skin} stroke={INK} strokeWidth={SW} />
    </g>
  );
};

const MouthShape: React.FC<{m: Mouth}> = ({m}) => {
  switch (m) {
    case 'smile':
      return <path d="M168,352 Q200,382 232,352" fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />;
    case 'grin':
      return (
        <g>
          <path d="M160,346 Q200,402 240,346 Z" fill="#7A2B22" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M170,350 L230,350 Q226,362 200,363 Q174,362 170,350Z" fill="#fff" />
        </g>
      );
    case 'o':
      return <ellipse cx={200} cy={362} rx={17} ry={22} fill="#7A2B22" stroke={INK} strokeWidth={SW} />;
    case 'scream':
      return (
        <g>
          <ellipse cx={200} cy={378} rx={34} ry={50} fill="#5E1A14" stroke={INK} strokeWidth={SW} />
          <ellipse cx={200} cy={408} rx={20} ry={12} fill="#E2584A" />
        </g>
      );
    case 'open':
      return <path d="M172,350 Q200,340 228,350 Q226,392 200,394 Q174,392 172,350Z" fill="#7A2B22" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />;
    case 'worried':
      return <path d="M170,366 q10,-10 20,0 q10,10 20,0 q10,-10 20,0" fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />;
    default:
      return <path d="M176,362 L224,362" stroke={INK} strokeWidth={SW} strokeLinecap="round" />;
  }
};

const BROWS: Record<Brow, [number, number]> = {calm: [0, 0], up: [-16, 6], angry: [6, -14], sad: [-6, 14]};

const HairFront: React.FC<{hair: Hair; c: string}> = ({hair, c}) => {
  if (hair === 'bald') return <path d="M70,190 Q90,150 120,140 M330,190 Q310,150 280,140" stroke={c} strokeWidth={14} fill="none" strokeLinecap="round" />;
  if (hair === 'curly')
    return <path d="M54,240 Q30,150 90,120 Q100,70 160,80 Q200,50 245,78 Q300,66 318,118 Q372,140 348,240 Q336,200 312,190 Q300,214 272,198 Q250,222 224,200 Q200,226 176,200 Q150,224 128,198 Q100,216 86,190 Q64,206 54,240Z" fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />;
  if (hair === 'long' || hair === 'bun')
    return <path d="M60,250 Q44,110 200,92 Q356,110 340,250 Q320,170 250,150 Q200,180 150,150 Q80,170 60,250Z" fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />;
  return (
    <g>
      <path d="M54,250 Q40,120 150,92 Q200,70 262,88 Q362,116 348,250 Q336,196 300,176 Q284,206 252,190 Q236,214 200,196 Q170,218 146,190 Q114,210 94,184 Q64,206 54,250Z" fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M120,120 Q170,96 230,104" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.15} />
    </g>
  );
};

export const Hero: React.FC<HeroProps> = ({
  mouth = 'smile', brow = 'calm', look = [0, 0], blink = 0,
  armL = {up: 12, fore: 6}, armR = {up: 12, fore: 6}, handL, handR, legs = true, faceLight, tilt = 0, sit = false,
  skin = '#F1C29A', hairColor = '#2B201C', hair = 'short', jacket = '#1E7A83', pants = '#25304F',
  doppi, beard, scarf, glasses, frontHands, sweat, pupil = 1, outfit = 'casual', walk,
}) => {
  if (outfit === 'worker') { jacket = '#2F4A7A'; pants = '#2F4A7A'; }
  if (outfit === 'chef') { jacket = '#F7F5F0'; pants = '#3A3A44'; }
  if (outfit === 'office') { jacket = '#3A4256'; pants = '#2B3140'; }
  if (outfit === 'temur') { jacket = '#7A1F2B'; pants = '#3A2A22'; }
  const [lx, ly] = look;
  const [bLift, bAng] = BROWS[brow];
  const eyeRy = 50 * (1 - blink * 0.94);
  const skinSh = shade(skin, 0.9);
  return (
    <svg viewBox="0 0 400 860" width="100%" height="100%" style={{overflow: 'visible'}}>
      {legs && !sit && <ellipse cx={200} cy={838} rx={130} ry={16} fill="rgba(0,0,0,0.22)" />}
      {legs && !sit && (
        <g>
          {(() => {
            const sw = walk === undefined ? 0 : Math.sin(walk) * 17;
            const lift = (k: number) => (walk === undefined ? 0 : Math.max(0, Math.sin(walk + k)) * -14);
            return (
              <>
                <g transform={`translate(0 ${lift(Math.PI)}) rotate(${-sw} 171 650)`}>
                  <rect x={148} y={640} width={46} height={170} rx={20} fill={pants} stroke={INK} strokeWidth={SW} />
                  <path d="M134,812 Q136,790 172,792 Q200,794 198,826 L136,826 Q130,822 134,812Z" fill="#F4F4F4" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
                </g>
                <g transform={`translate(0 ${lift(0)}) rotate(${sw} 229 650)`}>
                  <rect x={206} y={640} width={46} height={170} rx={20} fill={pants} stroke={INK} strokeWidth={SW} />
                  <path d="M266,812 Q264,790 228,792 Q200,794 202,826 L264,826 Q270,822 266,812Z" fill="#F4F4F4" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
                </g>
              </>
            );
          })()}
        </g>
      )}
      {(hair === 'long') && <path d="M60,250 Q40,420 90,470 L310,470 Q360,420 340,250 Z" fill={hairColor} stroke={INK} strokeWidth={SW} />}
      {scarf && <path d="M40,260 Q30,90 200,70 Q370,90 360,260 L380,500 Q200,540 20,500 Z" fill={scarf} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />}
      <Arm side={-1} p={armL} prop={handL} jacket={jacket} skin={outfit === 'worker' ? '#F2C14E' : skin} />
      <path d="M118,500 Q118,452 160,446 L240,446 Q282,452 282,500 L290,660 Q200,676 110,660 Z" fill={jacket} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M248,452 Q282,460 282,520 L288,655 Q262,662 238,664 Z" fill={shade(jacket, 0.75)} opacity={0.55} />
      <path d="M170,446 L200,500 L230,446 Z" fill="#F5F1E8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M200,500 L200,664" stroke={INK} strokeWidth={4} />
      {outfit === 'worker' && (
        <g>
          {/* aks qaytaruvchi jilet */}
          <path d="M126,500 Q128,462 166,452 L184,452 L184,664 Q150,664 116,656 Z" fill="#FF8A1F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M274,500 Q272,462 234,452 L216,452 L216,664 Q250,664 284,656 Z" fill="#FF8A1F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M120,560 L184,560 M216,560 L280,560 M118,610 L184,610 M216,610 L284,610" stroke="#E8EEF5" strokeWidth={12} />
          {/* asboblar kamari */}
          <rect x={112} y={628} width={176} height={26} rx={6} fill="#7A4A2E" stroke={INK} strokeWidth={5} />
          <rect x={126} y={634} width={34} height={44} rx={6} fill="#8F5A39" stroke={INK} strokeWidth={4} />
          <rect x={240} y={634} width={34} height={44} rx={6} fill="#8F5A39" stroke={INK} strokeWidth={4} />
          <rect x={186} y={630} width={28} height={22} rx={4} fill="#C9CED6" stroke={INK} strokeWidth={3} />
        </g>
      )}
      {outfit === 'chef' && (
        <g>
          <path d="M140,520 L260,520 L272,668 Q200,680 128,668 Z" fill="#E2584A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M150,520 Q200,470 250,520" fill="none" stroke={INK} strokeWidth={5} />
          {[480, 520, 560].map((y) => <g key={y}><circle cx={180} cy={y} r={6} fill={INK} /><circle cx={220} cy={y} r={6} fill={INK} /></g>)}
        </g>
      )}
      {outfit === 'temur' && (
        <g>
          {/* zarrin hoshiyali chopon, oltin kamar */}
          <path d="M184,452 L176,664 M216,452 L224,664" stroke="#E0B040" strokeWidth={12} />
          <rect x={112} y={584} width={176} height={30} rx={8} fill="#E0B040" stroke={INK} strokeWidth={5} />
          <circle cx={200} cy={599} r={16} fill="#C8302E" stroke={INK} strokeWidth={4} />
          {[480, 530].map((y) => <path key={y} d={`M130,${y} q16,-10 32,0 M238,${y} q16,-10 32,0`} stroke="#E0B040" strokeWidth={5} fill="none" />)}
        </g>
      )}
      {outfit === 'office' && (
        <path d="M200,452 L188,470 L196,560 L200,580 L204,560 L212,470 Z" fill="#C8553D" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      )}
      {legs && sit && (
        <g>
          <rect x={154} y={690} width={40} height={112} rx={16} fill={shade(pants, 0.85)} stroke={INK} strokeWidth={SW} />
          <rect x={206} y={690} width={40} height={112} rx={16} fill={shade(pants, 0.85)} stroke={INK} strokeWidth={SW} />
          <path d="M134,812 Q136,790 172,792 Q200,794 198,826 L136,826 Q130,822 134,812Z" fill="#F4F4F4" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M266,812 Q264,790 228,792 Q200,794 202,826 L264,826 Q270,822 266,812Z" fill="#F4F4F4" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M120,648 Q120,628 150,626 L250,626 Q280,628 280,648 L282,700 Q282,722 254,722 L214,722 Q200,722 200,706 Q200,722 186,722 L146,722 Q118,722 118,700 Z" fill={pants} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M140,700 Q168,690 194,700 M206,700 Q232,690 260,700" stroke={shade(pants, 1.35)} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      )}
      <Arm side={1} p={armR} prop={handR} jacket={jacket} skin={outfit === 'worker' ? '#F2C14E' : skin} />
      <rect x={180} y={404} width={40} height={50} fill={skinSh} stroke={INK} strokeWidth={SW} />
      <g transform={`rotate(${tilt} 200 300)`}>
        {!scarf && <ellipse cx={56} cy={272} rx={26} ry={34} fill={skin} stroke={INK} strokeWidth={SW} />}
        {!scarf && <ellipse cx={344} cy={272} rx={26} ry={34} fill={skin} stroke={INK} strokeWidth={SW} />}
        <ellipse cx={200} cy={258} rx={148} ry={160} fill={skin} stroke={INK} strokeWidth={SW} />
        <ellipse cx={262} cy={300} rx={70} ry={100} fill={skinSh} opacity={0.25} />
        {faceLight && <ellipse cx={200} cy={300} rx={150} ry={130} fill={faceLight} opacity={0.13} />}
        {beard && <path d="M64,300 Q80,440 200,446 Q320,440 336,300 Q300,360 256,350 Q200,330 144,350 Q100,360 64,300Z" fill={beard} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />}
        {scarf ? (
          <path d="M52,250 Q50,96 200,84 Q350,96 348,250 Q330,140 200,130 Q70,140 52,250Z" fill={shade(scarf, 0.85)} stroke={INK} strokeWidth={SW} />
        ) : (
          <HairFront hair={hair} c={hairColor} />
        )}
        {hair === 'bun' && !scarf && <circle cx={200} cy={74} r={44} fill={hairColor} stroke={INK} strokeWidth={SW} />}
        {outfit === 'temur' && (
          <g>
            <path d="M40,196 Q20,40 200,30 Q380,40 360,196 Q300,160 200,158 Q100,160 40,196Z" fill="#F4EBD8" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M52,150 Q200,90 350,150 M60,110 Q200,50 342,112" stroke="#D8CBAE" strokeWidth={8} fill="none" />
            <path d="M200,118 L200,10" stroke="#3A2A22" strokeWidth={6} />
            <path d="M200,20 Q236,-40 214,-80 Q196,-30 200,20Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} />
            <circle cx={200} cy={128} r={24} fill="#E0B040" stroke={INK} strokeWidth={5} />
            <circle cx={200} cy={128} r={11} fill="#C8302E" />
          </g>
        )}
        {outfit === 'worker' && (
          <g>
            <path d="M58,176 Q58,52 200,46 Q342,52 342,176 Z" fill="#FFC928" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M200,48 L200,170" stroke="#E0A800" strokeWidth={14} />
            <path d="M30,184 Q200,150 370,184 Q372,198 356,200 Q200,176 44,200 Q28,198 30,184Z" fill="#F2B800" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M110,90 Q150,70 190,66" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.5} />
          </g>
        )}
        {outfit === 'chef' && (
          <g>
            <rect x={96} y={120} width={208} height={70} fill="#fff" stroke={INK} strokeWidth={SW} />
            <circle cx={120} cy={90} r={56} fill="#fff" stroke={INK} strokeWidth={SW} /><circle cx={200} cy={62} r={66} fill="#fff" stroke={INK} strokeWidth={SW} /><circle cx={280} cy={90} r={56} fill="#fff" stroke={INK} strokeWidth={SW} />
            <rect x={100} y={118} width={200} height={40} fill="#fff" />
          </g>
        )}
        {doppi && (
          <g>
            <path d="M70,170 Q70,60 200,52 Q330,60 330,170 Z" fill="#1A1A1A" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            {[110, 160, 240, 290].map((x) => <path key={x} d={`M${x},150 q14,-30 28,0 q-14,-14 -28,0`} fill="none" stroke="#F4F1E6" strokeWidth={5} />)}
            <path d="M74,166 Q200,150 326,166" stroke="#F4F1E6" strokeWidth={5} fill="none" />
          </g>
        )}
        <ellipse cx={108} cy={330} rx={26} ry={14} fill="#F08A7A" opacity={0.35} />
        <ellipse cx={292} cy={330} rx={26} ry={14} fill="#F08A7A" opacity={0.35} />
        {[146, 254].map((cx) => (
          <g key={cx}>
            <ellipse cx={cx} cy={268} rx={46} ry={eyeRy} fill="#fff" stroke={INK} strokeWidth={SW} />
            {blink < 0.6 && (
              <g>
                <circle cx={cx + lx * 16} cy={272 + ly * 16} r={21 * pupil} fill={INK} />
                <circle cx={cx + lx * 16 + 7 * pupil} cy={272 + ly * 16 - 8 * pupil} r={7 * pupil} fill="#fff" />
              </g>
            )}
          </g>
        ))}
        {glasses && (
          <g fill="none" stroke={INK} strokeWidth={7}>
            <circle cx={146} cy={268} r={56} /><circle cx={254} cy={268} r={56} /><path d="M202,262 Q200,252 198,262" />
          </g>
        )}
        <path d={`M108,${206 + bLift + bAng} Q146,${190 + bLift} 184,${206 + bLift - bAng}`} fill="none" stroke={beard ?? hairColor} strokeWidth={13} strokeLinecap="round" />
        <path d={`M216,${206 + bLift - bAng} Q254,${190 + bLift} 292,${206 + bLift + bAng}`} fill="none" stroke={beard ?? hairColor} strokeWidth={13} strokeLinecap="round" />
        <path d="M194,300 Q206,318 192,326" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <MouthShape m={mouth} />
        {sweat && <path d="M318,170 Q334,196 330,214 Q318,230 306,214 Q302,196 318,170Z" fill="#9FD8FF" stroke={INK} strokeWidth={4} />}
      </g>
      {frontHands && ([[-1, armL], [1, armR]] as const).map(([sd, p]) => {
        const {ex, ey, hx, hy} = armPts(sd as -1 | 1, p);
        return (
          <g key={sd}>
            <path d={`M${ex},${ey} L${hx},${hy}`} fill="none" stroke={INK} strokeWidth={58 + SW * 2} strokeLinecap="round" />
            <path d={`M${ex},${ey} L${hx},${hy}`} fill="none" stroke={jacket} strokeWidth={58} strokeLinecap="round" />
            <ellipse cx={hx} cy={hy} rx={30} ry={36} fill={skin} stroke={INK} strokeWidth={SW} />
          </g>
        );
      })}
    </svg>
  );
};

export const PhoneProp: React.FC<{glow?: string; angle?: number; dark?: boolean}> = ({glow = '#7FB6FF', angle = 0, dark}) => (
  <g transform={`rotate(${angle}) translate(-34,-80)`}>
    <rect x={0} y={0} width={68} height={128} rx={12} fill="#15161C" stroke={INK} strokeWidth={5} />
    <rect x={6} y={8} width={56} height={110} rx={6} fill={dark ? '#0E1016' : glow} />
  </g>
);

// Tayyor odamlar (ko'cha, to'y, navbat uchun)
export const PEOPLE: Look[] = [
  {jacket: '#C8553D', hair: 'curly', hairColor: '#3B2A22'},
  {jacket: '#3E7CB1', hair: 'short', skin: '#E7B48C'},
  {jacket: '#6E4AA8', hair: 'long', hairColor: '#4A2C1E', skin: '#F4CBA6'},
  {jacket: '#2F6B3F', hair: 'bald', hairColor: '#5A4A44', beard: '#5A4A44', skin: '#D9A07A'},
  {jacket: '#E0A030', hair: 'short', hairColor: '#1E1A18', glasses: true},
  {jacket: '#B03A5B', scarf: '#E86A5A', skin: '#F2C6A2'},
  {jacket: '#455A64', hair: 'short', doppi: true, skin: '#DDA67E'},
  {jacket: '#8D6E63', hair: 'bun', hairColor: '#2B201C', skin: '#F0C09C'},
];
export const BOBO: Look = {jacket: '#2F3E5C', hair: 'bald', hairColor: '#CFCFCF', beard: '#EDEDED', doppi: true, skin: '#E2AE88'};
