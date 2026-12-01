# Kod qo'llanmasi (Remotion 4.0.534, 1080x1920, 30 fps)

## Loyiha tuzilmasi (`tools/setup.sh` yaratadi)
```
src/lib/Reel.tsx        dvigatel: sahnalar + o'tishlar + subtitr + hisoblagich + ovoz + SFX (TEGMA)
src/lib/common.tsx      OSW shrift, ranglar (INK RED GOLD GREEN), SP turi, ease/out/popS/lin/blinkAt/bob, Char
src/lib/Hero.tsx        odam qahramon (SVG): Look + poza propslari
src/lib/transitions.tsx o'tishlar: T.in/out/up/down/left/right (blur + siljish)
src/video/world.tsx     dunyo (namunada: Mo'ynoq/Orol) — har video uchun YANGI dunyo yoziladi
src/video/Scenes.tsx    sahnalar
src/video/Video.tsx     CONFIG (ovoz, sahnalar, hisoblagich, SFX)
src/video/Cover.tsx     muqova
public/vo.mp3, words.json, lines.json   ovoz va so'z vaqtlari (tools/timing.py)
public/sfx/*.wav        riser, whoosh, pop/pop1/pop2/pop3, shutter/shutter1
tools/                  timing.py, align.py, stills.mjs, finish.sh, qa-video.mjs
```

## Video.tsx (CONFIG)
```tsx
import words from '../../public/words.json';
export const CONFIG: ReelConfig = {
  words: words as any, vo: 'vo.mp3',
  // [sahna, shu sahna boshlanadigan so'z indeksi (words.json), o'tish]; oxirgi sahna video oxirigacha turadi
  shots: [[S01, 0, null], [S02, 7, 'out'], [S03, 16, 'down'], ...],
  counter: {label: 'OROL MAYDONI', unit: 'km²', keys: [[soniya, qiymat], ...], red: [boshi, oxiri], badge: {from, to, text}},
  sfx: [['whoosh', so'z, 0.3], ['pop1', so'z, 0.22], ...],
  riserBefore: <eng muhim lahza so'zi>,
  tail: 0.8, // ovozdan keyin oxirgi sahna necha soniya turadi
};
```
`Root.tsx` da ikkita kompozitsiya bor: `Video` va `Cover` — o'zgartirish shart emas.

## Sahna komponenti
```tsx
export const S02Flood: React.FC<SP> = ({w, dur}) => {
  const f = useCurrentFrame();            // sahna ichidagi kadr (0 dan)
  // w(k) = k-so'z shu sahnada qaysi kadrda aytiladi; dur = sahna uzunligi
  const cam = lerpC({x: 1080, y: 1180, s: 0.98}, {x: 1150, y: 1230, s: 1.08}, ease(f, 0, dur));
  return <AbsoluteFill><World15 f={f} cam={cam} L={...} tod={...}>{/* obyektlar */}</World15>{/* HTML kartalar, Char */}</AbsoluteFill>;
};
```
- Hamma animatsiya faqat `f` ga bog'liq (`ease`, `popS`, `Math.sin(f*k)`). CSS animation, `Math.random()` taqiqlangan — tasodif uchun `random('kalit')` (remotion).
- Kartalar: `Card` (Scenes.tsx namunasida). Paydo bo'lish `popS(f, w(k), 10)` — aytilgan so'z bilan bir vaqtda.

## Namuna dunyo API (example/orol/world.tsx)
- Koordinata: ufq `HZ=900`; pastga qarab yaqinlashadi. `scAt(y)` — shu chuqurlikdagi masshtab. Kamera `{x, y, s}` — kadr markazi va zoom. `toScr(x, y, cam)` — dunyo nuqtasining ekrandagi joyi (HTML qahramonni dunyoga qo'yish uchun).
- `World15({f, cam, L, tod, crest, smoke, lamp, noCoast, children})` — osmon (tod: 0 tun, 1 tong, 2 kun), cho'l (yoriq, sho'r, saksovul), dengiz (L = suv sathi 0..1.5, `ySh(L)` qirg'oq; to'lqin qatorlari, quyosh yo'li, ko'pik, `crest` katta to'lqin), uzoq qirg'oq (Mo'ynoq jari, mayoq, yodgorlik, baliq zavodi).
- Obyektlar: `Ship` (zanglagan/yangi `fresh`, `flo` 0 qumda → 1 suvda tebranadi, aks bilan), `Boat`, `Fish`, `JumpFish` (sakrash + chayqalish), `Gull/Gulls` (qanot qoqadi), `Reeds`, `Camel` (yuradi), `Umbrella`, `Train` + `Track`, `Crane`, `Smoke`.
- Odamlar: `Char` (HTML) — `toScr` bilan dunyo nuqtasiga qo'yiladi; `walk={f*0.5}` yurish, `armR={{up, fore}}` qo'l, `sit` o'tirish, `mouth`, `brow`, `blink={blinkAt(f)}`.

## Yangi dunyo yozish qoidalari
- Bitta SVG, `translate(540,960) scale(s) translate(-x,-y)` kamera; orqa → old tartibda chiz (y bo'yicha saralash).
- Har obyekt: gradient + soya + yorug'lik/qora chiziqlar + kichik detallar (eshik, deraza, zang, yozuv) + doimiy kichik harakat (tebranish, tutun, qush, suv).
- Yer bilan aloqa: soya ellipsi; suvdagi narsa — to'lqin qatlami va aks; odam oyog'i yerda.
- Kun vaqti `tod` ranglari bitta `tri()` funksiyadan — butun sahna bir xil yorug'likda.

## Render
- `--concurrency=2 --timeout=240000` (3+ da brauzer qulashi mumkin).
- Faqat bir qismni qayta render: `--frames=A-B`, keyin ffmpeg `overlay` bilan joylash.
