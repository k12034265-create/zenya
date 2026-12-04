#!/usr/bin/env python3
"""動きのセルフチェック：画面の一部が「行って戻る」小刻みな揺れ（ピクピク・ちらつき）を探す。

使い方: python3 jitter_check.py 動画.mp4 [出力フォルダ]
- 全フレームを 320x180 の白黒に縮めて読む
- 画面を 8x6 のマスに分け、マスごとに「t-1→t」「t→t+1」の変化と「t-1→t+1」の変化を比べる
  ふつうの動き（カメラ移動・フェード）は t-1→t+1 の変化も大きい。
  揺れ・ちらつきは t で動いて t+1 で戻るので、t-1→t+1 の変化だけが小さい。
- 戻り率が高い（行って戻る）フレームが 0.3秒以上続く区間を「揺れの疑い」として出す
- 疑いの区間ごとに、前後4コマを並べた画像と、差分を強調した画像を保存する
"""
import subprocess, sys, os
import numpy as np

W, H = 320, 180
GX, GY = 8, 6

def frames(path):
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    n = W * H
    while True:
        b = p.stdout.read(n)
        if len(b) < n:
            break
        yield np.frombuffer(b, np.uint8).astype(np.float32)

def main():
    src = sys.argv[1]
    out = sys.argv[2] if len(sys.argv) > 2 else 'jitter_out'
    os.makedirs(out, exist_ok=True)
    fps = 30.0
    mask = np.ones((H, W), bool)
    mask[int(H * 0.80):, :] = False  # 字幕は毎回変わるので外す
    gh, gw = H // GY, W // GX
    mcell = mask.reshape(GY, gh, GX, gw).mean(axis=(1, 3))
    def cells(d):
        d = np.where(mask, d, 0)
        return d.reshape(GY, gh, GX, gw).sum(axis=(1, 3)) / (mask.reshape(GY, gh, GX, gw).sum(axis=(1, 3)) + 1e-6)
    score = []; keep = {}
    buf = []
    for t, f in enumerate(frames(src)):
        f = f.reshape(H, W); buf.append(f)
        if len(buf) > 3: buf.pop(0)
        if len(buf) == 3:
            a, b, c = buf
            s1 = cells(np.abs(b - a)); s2 = cells(np.abs(c - b)); s3 = cells(np.abs(c - a))
            moving = s1 + s2
            back = 1 - s3 / (moving + 1e-6)
            sc = np.where((moving >= 1.2) & (mcell >= 0.5), back * np.minimum(moving / 4.0, 1.0), 0)
            # カメラが動いている・場面が変わる時は画面全体が動く。揺れは一部だけなので、動いているマスが多い時は数えない
            if ((moving >= 1.2) & (mcell >= 0.5)).mean() > 0.35:
                sc = sc * 0
            score.append(sc)
            keep[t - 1] = b.astype(np.uint8)
            if len(keep) > 0 and (t - 1) % 2 == 1: keep.pop(t - 1)  # 偶数フレームだけ控える
        else:
            score.append(np.zeros((GY, GX), np.float32)) if t == 0 else None
    score.append(np.zeros((GY, GX), np.float32))
    score = np.stack(score); n = len(score)
    F = keep
    per = score.reshape(n, -1).max(axis=1)
    flag = per > 0.45
    # 0.3秒以上の塊を区間にする（瞬間的なカット・フェードは除く）
    runs = []
    t = 0
    while t < n:
        if flag[t]:
            u = t
            while u < n and (flag[u] or (u + 1 < n and flag[u + 1])):
                u += 1
            if (u - t) >= int(0.3 * fps) and flag[t:u].mean() > 0.4:
                runs.append((t, u))
            t = u
        t += 1
    lines = []
    for i, (a, b) in enumerate(runs):
        cell = np.unravel_index(score[a:b].sum(axis=0).argmax(), (GY, GX))
        ta, tb = a / fps, b / fps
        lines.append(f'{int(ta//60)}:{ta%60:05.2f}〜{int(tb//60)}:{tb%60:05.2f}  揺れの強さ {per[a:b].mean():.2f}  場所 横{cell[1]+1}/{GX} 縦{cell[0]+1}/{GY}')
        mid = (a + b) // 2
        ks = sorted(k for k in F if a <= k <= b)[:4] or [min(F, key=lambda k: abs(k - mid))]
        strip = np.concatenate([F[k] for k in ks], axis=1).astype(np.float32)
        diff = np.concatenate([np.clip(np.abs(F[ks[j + 1]].astype(np.float32) - F[ks[j]]) * 6, 0, 255) for j in range(len(ks) - 1)] or [strip * 0], axis=1)
        diff = np.pad(diff, ((0, 0), (0, strip.shape[1] - diff.shape[1])))
        img = np.concatenate([strip, diff], axis=0).astype(np.uint8)
        fn = os.path.join(out, f'jitter_{i+1:02d}_{int(ta)}s.pgm')
        with open(fn, 'wb') as f:
            f.write(f'P5 {img.shape[1]} {img.shape[0]} 255\n'.encode()); f.write(img.tobytes())
    rep = os.path.join(out, 'report.txt')
    with open(rep, 'w') as f:
        f.write(f'{src}\n全 {n} フレーム（{n/fps:.1f}秒）\n揺れの疑い {len(runs)} か所\n' + '\n'.join(lines) + '\n')
    print(open(rep).read())

if __name__ == '__main__':
    main()
