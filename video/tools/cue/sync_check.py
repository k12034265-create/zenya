# 意味と画面の同期を測る（2026-12-18 演出の試作）。
# 使い方: python3 -I tools/cue/sync_check.py <声のフォルダ> <動画.mp4> <出力.md>
#   <声のフォルダ>/cues.json: [{"n":行番号,"w":"キーワード","what":"動くはずの物"}]（chars.json と同じ所）
# 各キーワードの時刻 t で、画面の変化量（前のコマとの差の平均）を「直前0.6秒」と「直後0.6秒」で比べる。
# 直後/直前 が 1.3 未満なら「言葉に合わせて画が動いていない（またはずっと動きっぱなし）」として △ にする。
import json, sys, subprocess
import numpy as np
d, mp4, out = sys.argv[1:4]
ch = json.load(open(d + '/chars.json')); cues = json.load(open(d + '/cues.json'))
W, H, FPS = 192, 108, 30
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-vf', f'scale={W}:{H},format=gray', '-r', str(FPS), '-f', 'rawvideo', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
# 字幕の帯（下 22%）は除く：字幕の切り替えを「動き」と数えない
fr = fr[:, : int(H * 0.78), :]
diff = np.concatenate([[0], np.abs(fr[1:] - fr[:-1]).mean(axis=(1, 2))])
def tof(n, w):
    l = ch[n - 1]; i = l['text'].find(w)
    return None if i < 0 else l['t'][i]
rows = []; bad = 0
for c in cues:
    t = tof(c['n'], c['w'])
    if t is None: rows.append(f"| {c['n']} | {c['w']} | 見つからない | | | × |"); bad += 1; continue
    i = int(round(t * FPS)); a = diff[max(0, i - 18):i].mean() + 0.05; b = diff[i:i + 18].mean() + 0.05
    r = b / a; ok = r >= 1.3
    bad += 0 if ok else 1
    rows.append(f"| {c['n']} | {c['w']} | {t:.2f}秒 | {c.get('what','')} | {r:.2f} | {'○' if ok else '△'} |")
hdr = ['# 意味と画面の同期（キーワードの直後に画が動き出したか）', f'動画: {mp4.split("/")[-1]}', '', '| 行 | キーワード | 時刻 | 動くはずの物 | 変化の比（直後/直前） | 判定 |', '|---|---|---|---|---|---|']
summ = f'同期: {len(cues)-bad}/{len(cues)} が○（比1.3以上）'
open(out, 'w').write('\n'.join(hdr + rows + ['', summ]) + '\n')
print(summ)
