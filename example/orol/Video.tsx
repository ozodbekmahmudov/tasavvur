// NAMUNA: «Agar Orol dengizi qaytib kelsa». Yangi videoda shu fayl, Scenes.tsx va yangi dunyo fayli almashtiriladi.
import React from 'react';
import words from '../../public/words.json';
import {Reel, ReelConfig, reelTotal} from '../lib/Reel';
import {S01Night, S02Flood, S03Salt, S04Factory, S05Beach, S06Port1960, S07Cotton, S08Retreat, S09Dam, S10Ask} from './Scenes';

export const CONFIG: ReelConfig = {
  words: words as any,
  vo: undefined, // namunada ovoz yo'q; yangi videoda: '<NN>/vo.mp3'
  // [sahna, shu sahna boshlanadigan so'z indeksi (words.json), o'tish yo'nalishi]
  shots: [
    [S01Night, 0, null], [S02Flood, 7, 'out'], [S03Salt, 16, 'down'], [S04Factory, 21, 'right'], [S05Beach, 27, 'left'],
    [S06Port1960, 33, 'in'], [S07Cotton, 46, 'up'], [S08Retreat, 51, 'out'], [S09Dam, 58, 'right'], [S10Ask, 72, 'in'],
  ],
  // hisoblagich: [soniya, qiymat] kalitlari
  counter: {
    label: 'OROL MAYDONI', unit: 'km²',
    keys: [[0, 7000], [3.6, 7000], [7.6, 44000], [11.6, 60000], [13.6, 68000], [19.9, 68000], [22.1, 40000], [24.6, 7000], [29.6, 7000], [30.4, 68000]],
    red: [19.9, 29.6], badge: {from: 25, to: 29.6, text: '↑ KICHIK OROL'},
  },
  sfx: [['whoosh', 7, 0.3], ['pop1', 16, 0.22], ['pop2', 21, 0.22], ['pop3', 27, 0.22], ['shutter1', 33, 0.3], ['pop1', 37, 0.22], ['whoosh', 46, 0.25], ['pop2', 53, 0.25], ['shutter', 60, 0.3], ['pop3', 69, 0.22], ['whoosh', 72, 0.25]],
  riserBefore: 58,
};
export const VIDEO_TOTAL = reelTotal(CONFIG);
export const Video: React.FC = () => <Reel c={CONFIG} />;
