// umumiy yordamchilar: vaqt, harakat, fonlar, xarita, katta telefon, qahramon joylash.
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Oswald';
import {Hero, HeroProps} from './Hero';

export const {fontFamily: OSW} = loadFont('normal', {weights: ['500', '700'], subsets: ['latin', 'latin-ext']});
export const INK = '#2A1A12';
export const RED = '#FF4D3D';
export const GOLD = '#FFC94D';
export const GREEN = '#3DDC84';

// Sahna propslari: w(i) — ssenariydagi i-so'z boshlanadigan kadr (sahna boshiga nisbatan), dur — sahna uzunligi.
export type SP = {w: (i: number) => number; dur: number};

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...CL, easing: Easing.inOut(Easing.cubic)});
export const out = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...CL, easing: Easing.out(Easing.cubic)});
export const popS = (f: number, a: number, d = 12) => interpolate(f, [a, a + d], [0, 1], {...CL, easing: Easing.out(Easing.back(2.2))});
export const lin = (f: number, a: number, b: number, v0: number, v1: number) => interpolate(f, [a, b], [v0, v1], CL);
export const blinkAt = (f: number, period = 84, off = 20) => {
  const k = (f + off) % period;
  return k < 2 ? k / 2 : k < 5 ? 1 : k < 7 ? (7 - k) / 2 : 0;
};
export const bob = (f: number, amp = 6, speed = 0.09) => Math.sin(f * speed) * amp;

// Qahramonni oyog'i (x, y) nuqtada turadigan qilib joylash. h — to'liq bo'yi (px).
export const Char: React.FC<HeroProps & {x: number; y: number; h: number; flip?: boolean; rot?: number; z?: number}> = ({x, y, h, flip, rot = 0, z, ...p}) => {
  const w = (h * 400) / 860;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, transform: `scaleX(${flip ? -1 : 1}) rotate(${rot}deg)`, transformOrigin: '50% 100%', zIndex: z}}>
      <Hero {...p} />
    </div>
  );
};
