# tasavvur
Ovoz kiradi — tayyor vertikal «Agar ... bo'lsa» reel chiqadi (1080x1920, ~35 s). Xayoliy, lekin ko'rinadigan manzara +
haqiqiy joy + haqiqiy fakt; kodda chizilgan jonli dunyo (Remotion, GPU shart emas), so'zma-so'z subtitr, doimiy hisoblagich, SFX.

- `engine/` dvigatel: sahnalar ketma-ketligi, o'tishlar, subtitr, hisoblagich, ovoz va SFX (`src/lib/Reel.tsx`), yordamchilar va shrift
  (`common.tsx`), odam qahramon (`Hero.tsx`), o'tishlar (`transitions.tsx`), effekt tovushlari (`sfx/`).
- `example/orol/` tayyor namuna «Agar Orol dengizi qaytib kelsa» (world.tsx dunyo + Scenes.tsx 10 sahna + Video.tsx sozlama + Cover.tsx muqova, ovozsiz).
- `references/` uslub: g'oya va ssenariy tuzilishi, kod qo'llanmasi, vizual qoidalar.
- `tools/` setup.sh (yangi loyiha), timing.py (so'z vaqtlari), stills.mjs (kontakt varaq), finish.sh (kodlash + tekshiruv).
- `SKILL.md` Claude Code uchun ish tartibi (`/tasavvur`).

Tez boshlash: `bash tools/setup.sh ~/videos/my-reel && cd ~/videos/my-reel && python3 tools/timing.py voice.mp3 script.txt`
keyin `npm run render && npm run finish`.

Litsenziya: MIT (`LICENSE` fayli). Bemalol ishlating, o'zgartiring va tarqating.
