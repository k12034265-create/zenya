#!/usr/bin/env python3
"""色の濃さのチェック：動画や画像が、薄く白っぽくなっていないかを測る。

使い方: python3 tools/iro_check.py 本編.mp4 [何秒おきか（既定 5）]
        python3 tools/iro_check.py コマ1.jpg コマ2.png …
- 白っぽい面積：明るくて（OKLab の L が .88 より上）、色が薄い（C が .06 未満）所の割合
- 色の濃さ：OKLab の C の平均。「ありがとうの回」は .104、白っぽい面積は 12%
目安は、濃さ .08 以上・白っぽい面積 15% 以下。借りた映像や、わざと灰色にした場面は外して見る。
目安から外れても止めない（数字は見直す場面を探すためのもの）。
"""
import subprocess, sys
import numpy as np
from PIL import Image

W, H = 480, 270
A = np.array([[.4122214708, .2119034982, .0883024619], [.5363325363, .6806995451, .2817188376], [.0514459929, .1073969566, .6299787005]])
B = np.array([[.2104542553, 1.9779984951, .0259040371], [.793617785, -2.428592205, .7827717662], [-.0040720468, .4505937099, -.808675766]])
MIN_C, MAX_W = .08, 15


def measure(rgb):
    a = rgb / 255.
    lin = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
    o = np.cbrt(lin @ A) @ B
    L, C = o[..., 0], np.hypot(o[..., 1], o[..., 2])
    return 100 * ((L > .88) & (C < .06)).mean(), C.mean()


def frames(path, step):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'fps=1/{step},scale={W}:{H},format=rgb24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    i = 0
    while len(b := p.stdout.read(W * H * 3)) == W * H * 3:
        t = (i + .5) * step
        yield f'{int(t // 60)}:{t % 60:04.1f}', np.frombuffer(b, np.uint8).reshape(H, W, 3)
        i += 1
    if p.wait() != 0:
        sys.exit(f'読めない動画: {path}')


def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    if args[0].lower().endswith(('.mp4', '.mov', '.webm')):
        src = frames(args[0], float(args[1]) if len(args) > 1 else 5)
    else:
        src = ((f, np.asarray(Image.open(f).convert('RGB').resize((W, H)))) for f in args)
    rows = [(name, *measure(im)) for name, im in src]
    if not rows:
        sys.exit('コマが取れない（動画が短い時は、秒を小さくする）')
    for name, w, c in rows:
        if c < MIN_C or w > MAX_W:
            print(f'見直す候補 {name}  白っぽい {w:4.1f}%  濃さ {c:.3f}')
    w, c = np.mean([r[1] for r in rows]), np.mean([r[2] for r in rows])
    print(f'全体 {len(rows)}コマ  白っぽい {w:.1f}%（目安 {MAX_W}%以下）  濃さ {c:.3f}（目安 {MIN_C}以上）')


main()
