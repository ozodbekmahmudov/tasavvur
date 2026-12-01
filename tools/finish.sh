#!/usr/bin/env bash
# Remotion render'idan keyin videoni QOTMAYDIGAN qilib chiqaradi.
# Sabab: level 5.0 va siyrak kalit kadr — telefon pleyerlari qotadi.
# Har doim: H.264 High, LEVEL 4.1, kalit kadr har 1 s, VBV cheklovi, faststart.
# Ishlatish: bash tools/finish.sh out/video-raw.mp4 out/video
#   → out/video.mp4 (asosiy) va out/video-telefon.mp4 (kichik), keyin avtomatik tekshiruv (QA)
set -euo pipefail
IN="$1"; BASE="$2"
FF=$(node -p "require('ffmpeg-static')")
FP=$(node -p "require('ffprobe-static').path")
COMMON=(-c:v libx264 -profile:v high -level 4.1 -pix_fmt yuv420p -g 30 -keyint_min 30 -sc_threshold 0 -bf 2 -r 30 -movflags +faststart)

"$FF" -y -v error -i "$IN" -preset slow -crf 18 -maxrate 12M -bufsize 24M "${COMMON[@]}" -c:a aac -b:a 192k -ar 48000 "$BASE.mp4.tmp.mp4"
mv -f "$BASE.mp4.tmp.mp4" "$BASE.mp4"
"$FF" -y -v error -i "$BASE.mp4" -preset slow -crf 23 -maxrate 6M -bufsize 12M "${COMMON[@]}" -c:a aac -b:a 128k -ar 48000 "$BASE-telefon.mp4"

for f in "$BASE.mp4" "$BASE-telefon.mp4"; do
  LV=$("$FP" -v error -select_streams v:0 -show_entries stream=level -of csv=p=0 "$f")
  DUR=$("$FP" -v error -show_entries format=duration -of csv=p=0 "$f")
  echo "$f: level=$LV davomiylik=${DUR}s"
  if [ "$LV" != "41" ]; then echo "XATO: level 4.1 emas ($LV)"; exit 1; fi
done
echo "OK: ikkala fayl qotmaydigan formatda"
node "$(dirname "$0")/qa-video.mjs" "$BASE.mp4"
