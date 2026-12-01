# So'z vaqtlarini PAUZALAR bo'yicha topadi (tools/timing.py chaqiradi).
# Ishlatish: python align.py <vo.wav> <words-tts.json> <out words.json> [noise_dB=-36] [min_pauza=0.12]
# Usul: ffmpeg silencedetect → nutq bo'laklari; ssenariy so'zlarini shu bo'laklarga dinamik dasturlash bilan bo'ladi
# (bo'lak uzunligi ≈ harflar soniga mos, chegaralar tinish belgisida bo'lsa afzal), bo'lak ichida harfga qarab taqsimlaydi.
import json, pathlib, re, subprocess, sys

FF = subprocess.run(['node', '-p', "require('ffmpeg-static')"], capture_output=True, text=True, shell=(sys.platform == 'win32')).stdout.strip() or 'ffmpeg'
wav, wjson, out = sys.argv[1:4]
noise = sys.argv[4] if len(sys.argv) > 4 else '-36'
mind = sys.argv[5] if len(sys.argv) > 5 else '0.12'
src = json.loads(pathlib.Path(wjson).read_text(encoding='utf8'))['words']
lines_txt = json.loads((pathlib.Path(wjson).parent / 'lines.json').read_text(encoding='utf8'))

# tinish belgisi: qaysi so'zdan keyin pauza bo'lishi tabiiy
punct = []
for ln in lines_txt:
    for w in ln.split():
        punct.append(1 if re.search(r'[.,:?!]$', w) else 0)
assert len(punct) == len(src), (len(punct), len(src))

err = subprocess.run([FF, '-i', wav, '-af', f'silencedetect=noise={noise}dB:d={mind}', '-f', 'null', '-'], capture_output=True, text=True).stderr
dur = float(re.search(r'Duration: (\d+):(\d+):([\d.]+)', err).groups()[2]) + 60 * float(re.search(r'Duration: (\d+):(\d+)', err).groups()[1])
ss = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', err)]
se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
segs, t = [], 0.0
for a, b in zip(ss, se):
    if a - t > 0.05:
        segs.append((t, a))
    t = b
if dur - t > 0.15:
    segs.append((t, dur))
K, N = len(segs), len(src)
L = [max(1, len(w['w'])) + 1 for w in src]
pre = [0]
for x in L:
    pre.append(pre[-1] + x)
rate = sum(b - a for a, b in segs) / pre[-1]
INF = 1e18
# dp[k][n]: birinchi k bo'lakka birinchi n so'z
dp = [[INF] * (N + 1) for _ in range(K + 1)]
bk = [[0] * (N + 1) for _ in range(K + 1)]
dp[0][0] = 0
for k in range(1, K + 1):
    d = segs[k - 1][1] - segs[k - 1][0]
    for n in range(1, N + 1):
        best, arg = INF, 0
        for m in range(k - 1, n):
            if dp[k - 1][m] >= INF:
                continue
            c = (d - rate * (pre[n] - pre[m])) ** 2
            if n < N and not punct[n - 1]:
                c += 0.35  # tinish belgisiz joyda kesish jarimasi
            v = dp[k - 1][m] + c
            if v < best:
                best, arg = v, m
        dp[k][n], bk[k][n] = best, arg
cuts, n = [], N
for k in range(K, 0, -1):
    m = bk[k][n]
    cuts.append((m, n))
    n = m
cuts.reverse()
words = []
for (m, n), (a, b) in zip(cuts, segs):
    tot = pre[n] - pre[m]
    t = a
    for i in range(m, n):
        e = t + (b - a) * L[i] / tot
        words.append({'w': src[i]['w'], 's': round(t, 3), 'e': round(e, 3), 'line': src[i]['line']})
        t = e
lines = []
for ln in sorted({w['line'] for w in words}):
    ws = [w for w in words if w['line'] == ln]
    lines.append({'i': ln, 's': ws[0]['s'], 'e': ws[-1]['e'], 'text': ' '.join(w['w'] for w in ws)})
total = round(words[-1]['e'] + 0.15, 3)
pathlib.Path(out).write_text(json.dumps({'words': words, 'lines': lines, 'total': total}, ensure_ascii=False, indent=1), encoding='utf8')
print(f'{K} bo\'lak, {N} so\'z, uzunlik {total} s')
for (m, n), (a, b) in zip(cuts, segs):
    print(f'  {a:6.2f}-{b:6.2f}  ' + ' '.join(w['w'] for w in src[m:n]))
