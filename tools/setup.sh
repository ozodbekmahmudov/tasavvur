#!/usr/bin/env bash
# Yangi video loyihasi:  bash tools/setup.sh <loyiha_papkasi>
# Kerak: node >= 18, python3, bash. ffmpeg npm (ffmpeg-static) bilan keladi.
set -e
KIT="$(cd "$(dirname "$0")/.." && pwd)"; P="${1:?loyiha papkasi}"
mkdir -p "$P/src/lib" "$P/src/video" "$P/public/sfx" "$P/tools" "$P/out"
cp "$KIT"/engine/package.json "$KIT"/engine/tsconfig.json "$KIT"/engine/.gitignore "$P/"
cp "$KIT"/engine/src/index.ts "$KIT"/engine/src/Root.tsx "$P/src/"
cp "$KIT"/engine/src/lib/*.tsx "$P/src/lib/"
cp "$KIT"/engine/sfx/*.wav "$P/public/sfx/"
# boshlang'ich nuqta: namuna video — yangi mavzu uchun world.tsx, Scenes.tsx, Video.tsx, Cover.tsx qayta yoziladi
cp "$KIT"/example/orol/*.tsx "$P/src/video/"
cp "$KIT"/example/orol/words.json "$KIT"/example/orol/lines.json "$P/public/"
cp "$KIT"/tools/*.py "$KIT"/tools/*.mjs "$KIT"/tools/*.sh "$P/tools/"
( cd "$P" && npm install --no-audit --no-fund --loglevel=error )
echo "tayyor: $P   (tekshirish: cd $P && npx tsc --noEmit -p . && node tools/stills.mjs 30,500)"
