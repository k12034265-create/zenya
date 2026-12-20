# 声の中で「キーワードを読み始めた時刻」を測る（2026-12-18 演出の試作）。
# 使い方: python3 -I tools/cue/align.py <声のフォルダ>   （timeline.json と narration_all.wav がある所）
# 出力: <声のフォルダ>/chars.json … 行ごとに、台本の1文字ずつの時刻（秒・動画の頭から）
# しくみ: faster-whisper の単語の時刻を1文字ずつに割り、台本の文字と difflib で対応させる（数字の読みの違いは間を補間）
import json, sys, difflib, re, subprocess
import numpy as np
from faster_whisper import WhisperModel
d = sys.argv[1]
tl = json.load(open(d + '/timeline.json'))
m = WhisperModel(sys.argv[2] if len(sys.argv) > 2 else 'small', device='cpu', compute_type='int8')
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', d + '/narration_all.wav', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
audio = np.frombuffer(pcm, np.float32)
segs, _ = m.transcribe(audio, language='ja', word_timestamps=True, initial_prompt=' '.join(l['text'] for l in tl['lines']))
rc = []  # (文字, 時刻)
for s in segs:
    for w in s.words:
        cs = [c for c in w.word if not c.isspace()]
        for i, c in enumerate(cs):
            rc.append((c, w.start + (w.end - w.start) * i / max(1, len(cs))))
out = []
for ln in tl['lines']:
    a, b = ln['start'] - 0.3, ln['start'] + ln['dur'] + 0.3
    seg = [x for x in rc if a <= x[1] <= b]
    txt = ln['text']; rs = ''.join(c for c, _ in seg)
    times = [None] * len(txt)
    sm = difflib.SequenceMatcher(None, txt, rs, autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            times[blk.a + k] = seg[blk.b + k][1]
    # 対応の無い文字は前後から補間（頭と尻は行の始まりと終わり）
    known = [(-1, ln['start'])] + [(i, t) for i, t in enumerate(times) if t is not None] + [(len(txt), ln['start'] + ln['dur'])]
    for i in range(len(txt)):
        if times[i] is None:
            p = max(k for k in known if k[0] < i); q = min(k for k in known if k[0] > i)
            times[i] = p[1] + (q[1] - p[1]) * (i - p[0]) / (q[0] - p[0])
    # 時刻は増える一方に
    for i in range(1, len(times)): times[i] = max(times[i], times[i - 1])
    matched = sum(bk.size for bk in sm.get_matching_blocks()) / max(1, len(txt))
    out.append({'n': ln['n'], 'text': txt, 't': [round(x, 3) for x in times], 'match': round(matched, 2)})
json.dump(out, open(d + '/chars.json', 'w'), ensure_ascii=False)
for o in out: print(o['n'], '一致', o['match'], o['text'][:20])
