// Tayyor sahna o'tishlari (2026-11-11). Qo'lda yozilgan o'tishlar har videoda har xil chiqardi: endi faqat shu yerdan.
// Asos: tomoshabinlarga yoqqan "blur" o'tish (~0.5 s). Eski sahna xiralashib ketadi, 1-2 kadr toza fon, yangisi xiradan chiqadi.
//
// Ishlatish:
//   <AbsoluteFill style={{background: BG}}>            // doimiy fon TransitionSeries ORTIDA tursin
//     <TransitionSeries>
//       <TransitionSeries.Sequence durationInFrames={60}><A /></TransitionSeries.Sequence>
//       <TransitionSeries.Transition {...pickT(0)} />   // yoki {...T.left()}
//       <TransitionSeries.Sequence durationInFrames={60}><B /></TransitionSeries.Sequence>
//     </TransitionSeries>
//   </AbsoluteFill>
//
// Eslatma: o'tish ikki sahnani ustma-ust qo'yadi, shuning uchun umumiy uzunlik o'tish kadrlari soniga qisqaradi.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {linearTiming} from '@remotion/transitions';
import type {TransitionPresentation, TransitionPresentationComponentProps, TransitionTiming} from '@remotion/transitions';

// Yo'nalish = yangi sahna qayoqqa qarab harakatlanadi. 'up': pastdan tepaga, 'left': o'ngdan chapga,
// 'in': kattalashib kiradi (zoom in), 'out': kichrayib kiradi (zoom out).
export type Dir = 'up' | 'down' | 'left' | 'right' | 'in' | 'out';
export type BlurPushProps = {dir: Dir; distance?: number; blur?: number};

const VEC: Record<Dir, [number, number]> = {up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0], in: [0, 0], out: [0, 0]};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

const BlurPush: React.FC<TransitionPresentationComponentProps<BlurPushProps>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
  const {dir, distance = 90, blur = 18} = passedProps;
  const entering = presentationDirection === 'entering';
  // Chiquvchi sahna dastlabki 40% da yo'qoladi, kiruvchi 45% dan boshlab ochiladi: orada toza fon ko'rinadi.
  const t = entering ? clamp01((presentationProgress - 0.45) / 0.55) : clamp01(presentationProgress / 0.4);
  const e = entering ? 1 - Math.pow(1 - t, 3) : t * t;
  const [vx, vy] = VEC[dir];
  const k = entering ? 1 - e : -0.6 * e;
  const scale =
    dir === 'in' ? (entering ? 0.88 + 0.12 * e : 1 + 0.14 * e)
    : dir === 'out' ? (entering ? 1.12 - 0.12 * e : 1 - 0.12 * e)
    : entering ? 1.04 - 0.04 * e : 1 - 0.08 * e;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${vx * distance * k}px, ${vy * distance * k}px) scale(${scale})`,
        filter: `blur(${(entering ? 1 - e : e) * blur}px)`,
        opacity: entering ? e : 1 - e,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const blurPush = (props: BlurPushProps): TransitionPresentation<BlurPushProps> => ({component: BlurPush, props});

const FR = 15; // 0.5 s (30 kadr/s)
export type Tr = {presentation: TransitionPresentation<BlurPushProps>; timing: TransitionTiming};
const make = (dir: Dir) => (frames: number = FR): Tr => ({presentation: blurPush({dir}), timing: linearTiming({durationInFrames: frames})});

// T.up(), T.left(12) ... : aniq yo'nalish kerak bo'lganda (mazmunga mos: "o'sish" = up, "keyingi qadam" = left, "ichiga qaraymiz" = in).
export const T: Record<Dir, (frames?: number) => Tr> = {up: make('up'), down: make('down'), left: make('left'), right: make('right'), in: make('in'), out: make('out')};

// pickT(i): ketma-ket sahnalarda yo'nalish hech qachon takrorlanmaydi.
const ORDER: Dir[] = ['up', 'left', 'in', 'down', 'right', 'out'];
export const pickT = (i: number, frames: number = FR): Tr => T[ORDER[((i % ORDER.length) + ORDER.length) % ORDER.length]](frames);
