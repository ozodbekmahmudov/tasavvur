# Vizual va tekshiruv qoidalari

## Kadr
- 1080x1920. Instagram yopadigan joylar: tepa 0-260 px, past 1540-1920 px, o'ng chet x>950 (y 1100-1700, ikonkalar). U yerga muhim matn/yuz qo'yma.
- Doimiy joylar: hisoblagich chap tepada (top 286), sarlavha/kartalar y 430-800, subtitr y 1390-1500.
- 0-kadr: katta sarlavha kartasi (mavzu savoli) — muqova sifatida ham o'qilsin.
- Kartalar odamni, qahramonni, asosiy obyektni YOPMASIN — kontakt varaqda tekshir.

## Harakat
- Kamera har sahnada sekin suriladi/yaqinlashadi; birinchi 3 s to'liq jonli.
- Hech bir kadr 1.5 s dan ortiq qotmasin (QA tekshiradi). Statik kartaga ham kichik tebranish (`Math.sin(f*0.1)`).
- Har ovoz iborasi bilan ekranda nimadir paydo bo'ladi yoki o'zgaradi (ovoz = rasm).
- Holat kursor bosishidan OLDIN o'zgarmaydi.

## Realistik detal (har bir narsa realistik va animatsiyali)
- Suv: bir nechta to'lqin qatori (uzoqda zich, yaqinda katta), ko'pik, quyosh/oy yo'li yaltirashi, obyekt atrofida to'lqin chizig'i.
- Baliq: dum tebranadi, suzgich, ko'z yaltiraydi; sakraganda parabola + chayqalish halqasi.
- Qush: qanot qoqadi, har xil faza.
- Kema/bino: zang izlari, bo'yoq po'stlog'i, illyuminator, panjara, mast arqonlari, tutun.
- Fizik to'g'rilik: narsa havoda osilmaydi, quyosh paneli/kema/poyezd haqiqiy shaklda, soyalar bir tomonga.

## Mahalliy vayb
- Tomoshabin mamlakatining haqiqiy joylari va narsalari: taniqli binolar, bozor, mahalla, oddiy mashinalar, mahalliy tildagi yozuvlar (namunada: Mo'ynoq, «TOSHKENT — MO'YNOQ» poyezdi, baliq zavodi).
- Har video — yangi dunyo; oldingi videoning sahnasini qayta ishlatma.

## Tovush
- Ovoz volume 1.5; SFX 0.14-0.30; bir harakatga bitta effekt.
- Boshida yengil riser, eng muhim lahzadan ~1.5 s oldin ikkinchi riser.
- Fon musiqasi shart emas (QA jimlikni tekshiradi: >1 s jimlik bo'lmasin; yakunda kerak bo'lsa sokin instrumental).

## QA (tools/qa-video.mjs, `npm run finish` o'zi chaqiradi)
- O'TDI bo'lmaguncha ko'rsatma. Xato turlari: qotgan kadr, uzun jimlik, o'lcham, level 4.1 emas.
- Kontakt varaqlari `out/qa/<nom>/sheet-*.jpg` (qizil = Instagram zonasi) — o'zing ko'rib chiq.
- Har doim `npm run finish` (tools/finish.sh) dan o'tkaz (aks holda telefonda video qotadi).
