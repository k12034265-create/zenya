#!/usr/bin/env python3
"""文字の札の小ずれチェック：字が入った小さな物が、コマごとに小数ピクセルで「行って戻る」ちらつきを探す。

使い方: python3 jitter_text.py 動画.mp4 [--all] [--win 秒:間隔]   例: --win 2:6（6秒ごとに2秒だけ見る。既定）
- 画面を 128x128 のマスに分け、文字のようにコントラストが高いマスだけ、前後のコマとの位置ずれを
  位相相関で 1/100 ピクセルまで測る
- 向きが逆の小さなずれ（0.3〜3px）が同じマスで3回以上あれば「疑い」。時刻とマスの位置を出す
- jitter_check.py（面の揺れ）では見えない、文字のちらつきを拾う。書き出しのあとに必ずかける
- 終了コードは疑いがあれば1
"""
import subprocess, sys
import numpy as np

W, H, T = 1280, 720, 128
win = np.outer(np.hanning(T), np.hanning(T))

def pc(a, b):
    A = np.fft.fft2((a - a.mean()) * win); B = np.fft.fft2((b - b.mean()) * win)
    R = A * np.conj(B); R /= np.abs(R) + 1e-9; r = np.fft.ifft2(R).real
    iy, ix = np.unravel_index(r.argmax(), r.shape); pk = r[iy, ix]
    sub = lambda m, c, p: 0.5 * (m - p) / (m - 2 * c + p + 1e-9)
    sx = ix + sub(r[iy, (ix - 1) % T], pk, r[iy, (ix + 1) % T]); sy = iy + sub(r[(iy - 1) % T, ix], pk, r[(iy + 1) % T, ix])
    if sx > T / 2: sx -= T
    if sy > T / 2: sy -= T
    return sx, sy, pk

def read(path, t0, dur):
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-ss', str(t0), '-t', str(dur), '-i', path, '-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    out = []
    while True:
        b = p.stdout.read(W * H)
        if len(b) < W * H: break
        out.append(np.frombuffer(b, np.uint8).reshape(H, W).astype(np.float32))
    return out

def scan(fr, t0):
    cnt = {}
    for i in range(1, len(fr) - 1):
        for ty in range(0, H - T + 1, 96):
            for tx in range(0, W - T + 1, 128):
                a, b, c = (fr[j][ty:ty + T, tx:tx + T] for j in (i - 1, i, i + 1))
                if b.std() < 15: continue
                x1, y1, p1 = pc(a, b); x2, y2, p2 = pc(b, c)
                if p1 < 0.2 or p2 < 0.2: continue
                m1 = np.hypot(x1, y1); m2 = np.hypot(x2, y2)
                if 0.3 < m1 < 3 and 0.3 < m2 < 3 and x1 * x2 + y1 * y2 < -0.5 * m1 * m2:
                    cnt.setdefault((tx, ty), []).append(round(t0 + i / 30, 2))
    return cnt

def main():
    path = sys.argv[1]; allv = '--all' in sys.argv
    w, g = 2.0, 6.0
    if '--win' in sys.argv:
        w, g = [float(x) for x in sys.argv[sys.argv.index('--win') + 1].split(':')]
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]))
    t = 0.0; bad = []
    while t < dur - 0.5:
        L = dur - t if allv else min(w, dur - t)
        fr = read(path, t, L)
        for k, v in scan(fr, t).items():
            if len(v) >= 3: bad.append((v[0], v[-1], k, len(v)))
        t += (L if allv else g)
    bad.sort()
    print(f'文字のちらつきの疑い {len(bad)} か所')
    for a, b, k, n in bad: print(f'{int(a//60)}:{a%60:05.2f}〜{b%60:05.2f}  マス x{k[0]} y{k[1]}  逆向きのずれ {n}回')
    sys.exit(1 if bad else 0)

if __name__ == '__main__': main()
