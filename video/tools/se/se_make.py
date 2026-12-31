"""se_make.py <元のMP3のフォルダ …> --out <効果音のフォルダ>
目録（library.json）に from のある音を、元のMP3から切り出して sfxNN_元の名前.mp3 にする。頭の無音・低い雑音・刺さる高音を落とすだけで、元のMP3は変えない。
同じ名前がすでにあれば書かない（--force で書き直す）。sfx01〜09 には触らない。"""
import argparse, glob, json, os, subprocess, sys
import numpy as np
from se_mix import LIB, SR, rd, filt
ap = argparse.ArgumentParser(); ap.add_argument('src', nargs='+'); ap.add_argument('--out', required=True); ap.add_argument('--force', action='store_true'); q = ap.parse_args()
miss = []
for s in LIB['sounds']:
    if 'from' not in s: continue
    f = next((p for d in q.src for p in [os.path.join(d, s['from'] + '.mp3')] if os.path.exists(p)), None); o = os.path.join(q.out, 'sfx%02d_%s.mp3' % (s['no'], s['from']))
    if os.path.exists(o) and not q.force: print('もうある', os.path.basename(o)); continue
    if not f: miss.append(s['from']); continue
    x = rd(f); a, b = s.get('cut', [0, len(x) / SR]); x = filt(x[int(a * SR):int(b * SR)], s)
    e = np.abs(x).max(1); x = x[max(0, np.where(e > .02 * e.max())[0][0] - 48):]; n = min(len(x) // 4, int(.03 * SR)); x[-n:] *= np.linspace(1, 0, n)[:, None]; x *= .5 / np.abs(x).max()
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '192k', o], input=x.astype(np.float32).tobytes(), check=True)
    print('作った %s %.2f秒' % (os.path.basename(o), len(x) / SR))
if miss: sys.exit('元のMP3が無い: ' + '、'.join(miss))
