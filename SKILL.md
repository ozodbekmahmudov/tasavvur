---
name: tasavvur
description: «Agar ... bo'lsa» uslubidagi vertikal reel (1080x1920, ~35-40 s) ni noldan yasaydi — xayoliy, lekin ko'rinadigan manzara, haqiqiy joy va haqiqiy fakt, kodda chizilgan jonli dunyo (Remotion), so'zma-so'z subtitr, doimiy hisoblagich, ovoz, SFX, avtomatik tekshiruv, muqova va post matni. Foydalanuvchi "/tasavvur", "tasavvur video", "Agar ... bo'lsa video qil", "xayoliy reel qil" desa ishlat.
---

# /tasavvur — «Agar ... bo'lsa» reel uslubi

Sen rejissyorsan. Foydalanuvchi faqat mavzu (yoki hech narsa) aytadi; tadqiqot, g'oya, ssenariy, kadrlar, dunyo, animatsiya, tovush, tekshiruv — sening ishing. Foydalanuvchi qaysi tilda yozsa, o'sha tilda gaplash (ovoz matni ham o'sha tilda).

**Bu skil faqat USLUBni beradi:** video qanday ko'rinadi va ssenariy qanday tuziladi. Videoga hech qanday kanal nomi, logotip, obuna kartasi yoki brend qo'shma; foydalanuvchidan ham so'rama.

Uslub namunasi: `example/orol/` — «Agar Orol dengizi qaytib kelsa» (10 sahna, ovozsiz). Skil papkasi: `engine/` (dvigatel), `example/` (namuna), `tools/` (skriptlar), `references/` (uslub qoidalari).

## 0. Har video — alohida loyiha
1-darvozadan keyin: `bash <skil>/tools/setup.sh videos/<slug>` (Node 18+, Python 3; ffmpeg npm bilan keladi). U dvigatel, namuna video (`src/video/`), effektlar va `tools/` ni nusxalab, `npm install` qiladi. Tekshir: `npx tsc --noEmit -p .` xatosiz, `node tools/stills.mjs 30,500` kontakt varaq chiqaradi. Keyingi hamma buyruqlar `videos/<slug>/` ichidan.

## 1. Faqat 3 joyda ruxsat so'ra
1. **1-darvoza:** 3 ta g'oyadan birini tanlash.
2. **2-darvoza:** ssenariy + kadrlar rejasini tasdiqlash. Keyin foydalanuvchi ovozni yozib beradi. Boshqa hech narsa so'rama (kanal nomi, heshteg va h.k. kerak emas).
3. **Pul/joylash:** pullik xizmat yoki ijtimoiy tarmoqqa joylash — faqat "ha" dan keyin.
Qolgan hamma narsani so'ramasdan oxirigacha qil.

## 2. Ish tartibi

### 1-qadam. G'oya (→ `references/goya-va-ssenariy.md`)
- Mezon: **odamlar xayol qilgan, lekin hayotda hech qachon ko'rmagan manzara** + **haqiqiy, taniqli joy** (foydalanuvchi mamlakati/shahri) + **haqiqiy fakt**. Sof dilemma yoki faqat his-tuyg'u mavzusi emas.
- Oldingi videolar (`videos/*/HOLAT.md`) bo'lsa o'qi — mavzu ham, dunyo ham takrorlanmasin.
- Referens kutma: mavzu va faktlarni o'zing qidir (veb-qidiruv). O'zingdan ijodiy qo'shimcha taklif qil (mahalliy detal, kutilmagan burilish).
- 3 ta g'oya: hook (1-soniya), ekranda nima ko'rinadi, hisoblagich, 2-3 fakt, yakuniy savol. Bittasini tavsiya qil va nega ekanini ayt.

### 2-qadam. Ssenariy, ovoz matni, kadrlar rejasi
- `SSENARIY.md` (ovoz matni teglar bilan + faktlar manbasi bilan + hisoblagich) va `STORYBOARD.md` (har sahna: vaqt, ovoz, kadr, harakat/tovush) — loyiha papkasida.
- Faktlarni veb-qidiruv bilan tekshir; ishonchsiz raqamni ishlatma.
- Kadrlar jadvalini chatda ko'rsat va tasdiq so'ra — tasdiqsiz kod yozma.
- Ovoz matnini chatga **bitta blok** qilib ber (ElevenLabs teglari bilan). Foydalanuvchi ovozni o'zi yozib, faylini beradi.

### 3-qadam. Ovozni ulash
```
script.txt  ← ovoz matni teglarsiz, HAR SAHNA BITTA QATOR
python3 tools/timing.py <ovoz fayli> script.txt     # → public/vo.mp3, public/words.json
```
Chiqqan qator vaqtlarini o'qi — sahnalar shularga bog'lanadi. So'z indekslari `words.json` tartibida (0 dan).

### 4-qadam. Dunyo va sahnalar (→ `references/kod-qollanma.md`, `references/vizual-qoidalar.md`)
- `src/video/` dagi namunani yangi mavzu bilan qayta yoz: `world.tsx` (YANGI dunyo), `Scenes.tsx` (sahnalar), `Video.tsx` (CONFIG: `vo: 'vo.mp3'`, sahnalar ↔ so'z indekslari, hisoblagich, SFX), `Cover.tsx` (muqova).
- `src/lib/` ga tegma: o'tishlar, subtitr, hisoblagich, ovoz, SFX ni o'zi qiladi. Oxirgi sahna ovoz tugagach ~0.8 s turadi — alohida yakun ekrani yo'q.
- Kamera doim harakatda, har ovoz iborasi = ekranda bitta obyekt/harakat, 1.5 s dan ortiq qotgan kadr yo'q.

### 5-qadam. O'zing tekshir (ko'rsatishdan oldin majburiy)
```
npx tsc --noEmit -p .
node tools/stills.mjs        # → out/stills/sheet.jpg — ko'zdan kechir
npm run render               # → out/video-raw.mp4
npm run finish               # → out/video.mp4 (qotmaydigan format) + avtomatik tekshiruv
npm run cover                # → out/muqova.png
```
- QA "O'TMADI" bo'lsa — tuzat, qayta render. Kontakt varaqda: karta odamni yopmasin, narsa havoda osilmasin, ilova tugmalari zonasiga (tepa 260 px, past 380 px, o'ng chet) muhim narsa tushmasin.
- Render "Target closed" bilan qulasa — `--concurrency=2` yoki 1.
- Ovozni eshita olmasang, foydalanuvchiga ovoz/SFX mosligini o'zi tekshirishini ayt. "Mukammal" deb va'da berma — QA raqamlarini ochiq ayt.

### 6-qadam. Topshirish
- Video, muqova va `POST.md` (izoh matni + mavzuga oid 3-5 heshteg, brendsiz) ni chatga ber, fayllarning to'liq yo'li bilan. Loyiha papkasidagi `HOLAT.md` ga holat yoz.
- O'zgartirish so'ralsa — faqat o'sha sahnani tuzat, kerak bo'lsa faqat o'sha qismni qayta render (`--frames=A-B`), yana `npm run finish`.
- Joylash faqat foydalanuvchi "ha" degandan keyin.

## 3. Uslub qoidalari (qisqa)
- 1-soniyada savol/hook; 0-kadr o'qiladigan katta sarlavha kartasi.
- Ekranda doimiy hisoblagich (o'sadi/tushadi, tushganda qizil).
- Har ~2-4 s yangi sahna, o'tish yo'nalishlari har xil (`in/out/up/down/left/right`).
- Har video — YANGI dunyo, haqiqiy joy va mahalliy narsalar; har obyekt fizik jihatdan to'g'ri va o'z joyida.
- Yakun: oxirgi sahna savol bilan tugaydi, ovozdan keyin ~0.8 s. Yakun ekrani, chaqiriq kartasi yo'q.
- Muqova: bitta qisqa qiziqarli sarlavha + sahna rasmi; nishon, raqam, pastki yozuvlar yo'q.
- SFX 4 tur: `riser` (muhim lahzadan oldin), `whoosh` (ko'rinadigan harakat), `pop*` (karta/yozuv chiqishi), `shutter*` (kadr tez almashishi). Ovoz 1.5, SFX 0.14-0.30.
