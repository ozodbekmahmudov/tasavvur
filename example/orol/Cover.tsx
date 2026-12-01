// NAMUNA muqova: faqat sarlavha + sahna (to'lqinda suzayotgan kema).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {OSW, INK} from '../lib/common';
import {World15, Ship, Gulls, ySh} from './world';

export const Cover: React.FC = () => {
  const f = 40;
  const cam = {x: 1060, y: 1330, s: 1.25};
  return (
    <AbsoluteFill style={{background: '#0B1433'}}>
      <World15 f={f} cam={cam} L={0.9} tod={1.35} crest={0.5}>
        <Ship x={1450} y={1230} f={f} tod={1.35} flo={1} seed={7} tilt={0} flip s={0.9} />
        <Ship x={980} y={1560} f={f} tod={1.35} flo={1} seed={3} tilt={0} s={1.1} />
        <Gulls f={f} n={8} cx={1050} cy={900} spread={700} s={0.6} />
      </World15>
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: 'rotate(-2deg)', background: '#1F7FB8', border: `8px solid ${INK}`, borderRadius: 34, padding: '14px 46px 20px', fontFamily: OSW, fontWeight: 700, fontSize: 124, color: '#fff', boxShadow: '0 18px 0 rgba(0,0,0,0.55)', lineHeight: 1, textAlign: 'center'}}>OROL<br />QAYTSA?</div>
      </div>
    </AbsoluteFill>
  );
};
