#!/usr/bin/env python3
"""Ovoz uchun so'z vaqtlari -> public/words.json

Ishlatish:
  python3 tools/timing.py voice.mp3 script.txt

script.txt — ovoz matni teglarsiz, HAR SAHNA BITTA QATOR (sahnalar shu qatorlarga bog'lanadi).
Ovoz public/vo.mp3 ga nusxalanadi; public/lines.json va public/words-tts.json yoziladi, keyin
tools/align.py pauzalar bo'yicha (ffmpeg silencedetect + DP) har so'zning boshlanish vaqtini topadi.
Natijadagi qator vaqtlarini ovoz bilan solishtirib ko'ring; xato bo'lsa words.json ni qo'lda tuzating.
"""
import json, pathlib, shutil, subprocess, sys

voice, script = sys.argv[1], sys.argv[2]
pub = pathlib.Path('public'); pub.mkdir(exist_ok=True)
lines = [l.strip() for l in pathlib.Path(script).read_text(encoding='utf8').splitlines() if l.strip()]
(pub / 'lines.json').write_text(json.dumps(lines, ensure_ascii=False), encoding='utf8')
ws = [{'w': w, 's': 0, 'line': i} for i, l in enumerate(lines) for w in l.split()]
(pub / 'words-tts.json').write_text(json.dumps({'words': ws}, ensure_ascii=False), encoding='utf8')
if pathlib.Path(voice).resolve() != (pub / 'vo.mp3').resolve():
    shutil.copy(voice, pub / 'vo.mp3')
print(len(ws), "so'z,", len(lines), 'qator')
sys.exit(subprocess.call([sys.executable, str(pathlib.Path(__file__).parent / 'align.py'), str(pub / 'vo.mp3'), str(pub / 'words-tts.json'), str(pub / 'words.json')]))
