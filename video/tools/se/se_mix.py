"""se_mix.py <動きの表.json> <声だけ.wav> --out <効果音だけ.wav> --table <se.json> [--bgm BGMだけ.wav --mix 混ぜた物.wav] [--se 効果音のフォルダ]
字の出る時刻と、画に映る物の動きから、効果音を種類で自動で選び、大事な順に置く。人が1つずつ選ばない。
・字と動作を合わせて1分5か所まで、動作は1分2か所まで（KOH 2026-12-30「控えめ」）。足りなくても数合わせはしない。落とした物と理由を出す。
・音量は声が基準：字は10dB、動作は14dB小さい。画面の下に敷く環境音（風など）は入れない（KOH 2026-12-30）。
・--table は完成ゲート S4 に渡す表。--bgm を渡すと、「無音」の所で BGM も止めて混ぜる（BGM の大きさは渡す前に決めておく）。
動きの表：{"字": [[秒, 種類, 大事さ1〜3, メモ], …], "動作": [{"t": 秒, "kind": 種類, "w": 大事さ1〜3, "pan": -1〜1, "note": メモ}, …], "無音": [{"a": 秒, "b": 秒, "note": なぜ}, …]}
種類の一覧は library.json。動作の秒は、画のコードで物が動く式から取る（閉まる・置く・押すは、当たる瞬間の秒）。"""
import argparse, glob, json, os, subprocess, sys
import numpy as np
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, sosfiltfilt
SR = 48000; HERE = os.path.dirname(os.path.abspath(__file__)); LIB = json.load(open(HERE + '/library.json', encoding='utf-8'))
def rd(f, ch=2): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, ch).copy()
def wr(f, x): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', f], input=x.astype(np.float32).tobytes(), check=True)
def filt(x, s):
    for k, b in (('hp', 'highpass'), ('lp', 'lowpass')):
        if s.get(k): x = sosfiltfilt(butter(2, s[k], b, fs=SR, output='sos'), x, axis=0).astype(np.float32)
    return x
def loud(x, w=.3):  # いちばん大きい0.3秒のRMS
    w = int(w * SR); c = np.concatenate([[0], np.cumsum(np.pad((x ** 2).mean(1), (0, w)))]); return np.sqrt(((c[w:] - c[:-w]) / w).max())
def lufs(x):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode(); return float([l for l in p.split('\n') if 'I:' in l][-1].split()[1])
def choose(ev, dur):
    """大事な順（同じなら字が先、早い順）に置く。返り値は [(秒, 音, 元の行)] と、落とした物"""
    kind = {k: s for s in LIB['sounds'] for k in s['kinds']}; C = LIB['class']; m = dur / 60; cap = max(1, int(LIB['合計は1分'] * m)); keep, drop = [], []
    L = [(e[0], e[1], e[2], (e + [''])[3], 0) for e in ev.get('字', [])] + [(e['t'], e['kind'], e.get('w', 2), e.get('note', ''), e.get('pan', 0)) for e in ev.get('動作', [])]
    bad = sorted({k for _, k, *_ in L if k not in kind}); 
    if bad: sys.exit('目録に無い種類: ' + '、'.join(bad) + '（足す時は設計図に「欲しい音」と書く）')
    for t, k, w, note, pan in sorted(L, key=lambda e: (-e[2], kind[e[1]]['class'] == '動作', e[0])):
        s = kind[k]; act = s['class'] == '動作'; near = [q[0] for q in keep if abs(q[0] - t) < (C['動作']['gap'] if act and q[1]['class'] == '動作' else C['字']['gap'])]
        a = sorted([q[0] for q in keep if q[1]['class'] == '動作'] + [t]); n = LIB['動作は1分']; acts = len(a)
        why = '近すぎる' if near else '数が上限' if len(keep) >= cap else '動作が多い' if act and (any(a[i + n] - a[i] < 60 for i in range(len(a) - n)) or acts > max(1, LIB['動作は合計の割合'] * cap)) else ''
        (drop.append((t, k, note, why)) if why else keep.append((t, s, k, note, pan)))
    return sorted(keep, key=lambda q: q[0]), sorted(drop)
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('ev'); ap.add_argument('voice'); ap.add_argument('--out', required=True); ap.add_argument('--table', required=True); ap.add_argument('--bgm'); ap.add_argument('--mix'); ap.add_argument('--se'); ap.add_argument('--lufs', type=float, default=-14.2); q = ap.parse_args()
    D = next((d for d in [q.se, os.environ.get('ZENYA_SE'), '/mnt/project-files/assets_audio/se', os.path.expanduser('~/Movies/超知能/素材/se')] if d and os.path.isdir(d)), None) or sys.exit('効果音のフォルダが無い（--se で渡す）')
    ev = json.load(open(q.ev, encoding='utf-8')); v = np.repeat(rd(q.voice, 1), 2, 1); N = len(v); ref = 10 ** ((lufs(v) + .7) / 20); se = np.zeros_like(v); table = []
    keep, drop = choose(ev, N / SR)
    for t, s, k, note, pan in keep:
        f = sorted(glob.glob(os.path.join(D, 'sfx%02d_*' % s['no']))) or sys.exit('sfx%02d が %s に無い' % (s['no'], D)); x = rd(f[0]); less = LIB['class'][s['class']]['less']
        e = np.abs(x).max(1); on = int(np.argmax(e)) if s.get('align') == '山' else int(np.where(e > .02 * e.max())[0][0])   # 画の瞬間に合わせる所
        i = int(t * SR) - on; j = max(0, -i); i = max(0, i); y = x[j:j + N - i] * (ref * 10 ** (-less / 20) / loud(x)) * np.array([min(1, 1 - pan), min(1, 1 + pan)], np.float32); se[i:i + len(y)] += y; table.append([round(i / SR, 3), s['no']])
        print('  置いた %8.2f %s sfx%02d %s' % (t, k, s['no'], note))
    for d in drop: print('  落とした %6.2f %s %s（%s）' % d)
    wr(q.out, se); json.dump(table, open(q.table, 'w')); act = sum(z[1]['class'] == '動作' for z in keep); print('効果音 %dか所（字%d・動作%d）、1分あたり%.1f' % (len(keep), len(keep) - act, act, len(keep) / N * SR * 60))
    if not (q.bgm and q.mix): return
    b = rd(q.bgm)[:N]; b = np.vstack([b, np.zeros((N - len(b), 2), np.float32)]); g = np.ones(N, np.float32); t = np.arange(N) / SR; full = v + b
    for z in ev.get('無音', []): g *= np.clip(np.maximum((z['a'] - t) / .25, (t - z['b']) / .12), 0, 1).astype(np.float32)
    o = v + b * g[:, None] + se; o *= 10 ** ((q.lufs - lufs(full)) / 20); n = int(.004 * SR); o *= uniform_filter1d(np.minimum(1, .84 / np.maximum(maximum_filter1d(np.abs(o).max(1), 2 * n + 1), 1e-6)), n)[:, None]; wr(q.mix, np.clip(o, -.89, .89)); print('混ぜた', q.mix, '%.1fLUFS' % lufs(o))
if __name__ == '__main__': main()
