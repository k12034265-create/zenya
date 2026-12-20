# 声の中で「キーワードを読み始めた時刻」を測る（2026-12-18 演出の試作）。
# 使い方: python3 -I tools/cue/align.py <声のフォルダ> [whisperのモデル名]   （timeline.json と narration_all.wav と NNN.wav がある所）
# 出力: <声のフォルダ>/chars.json … 行ごとに、台本の1文字ずつの時刻（秒・動画の頭から）
# しくみ: faster-whisper の単語の時刻を1文字ずつに割り、台本の文字と difflib で対応させる（数字の読みの違いは間を補間）
#
# 行ごとのキャッシュ（2026-12-20 KOH「声の行単位キャッシュ、行の長さの変化による字幕・画のずれを自動で防ぐ」）:
#   行の声（NNN.wav）と文が前と同じなら、その行の「行の頭からの」時刻を <声のフォルダ>/.cue_cache/ から使い回し、
#   今の timeline の行の頭に足し直す（前の行が伸び縮みしても、後ろの行の時刻は自動でずれて合う）。
#   変わった行だけ whisper にかける（全部で半分を超えるときは今までどおり全体を1回で）。
import json, sys, difflib, subprocess, hashlib, os
import numpy as np

d = sys.argv[1]
model_name = sys.argv[2] if len(sys.argv) > 2 else 'small'
tl = json.load(open(d + '/timeline.json'))
lines = tl['lines']
cache_dir = d + '/.cue_cache'
os.makedirs(cache_dir, exist_ok=True)


def line_key(i, ln):
    h = hashlib.sha1()
    wav = '%s/%03d.wav' % (d, i + 1)
    h.update(open(wav, 'rb').read() if os.path.exists(wav) else b'nowav')
    h.update(ln['text'].encode('utf-8'))
    h.update(model_name.encode())
    return h.hexdigest()[:16]


keys = [line_key(i, ln) for i, ln in enumerate(lines)]
cached = {}
for i, k in enumerate(keys):
    f = '%s/%s.json' % (cache_dir, k)
    if os.path.exists(f):
        cached[i] = json.load(open(f))
need = [i for i in range(len(lines)) if i not in cached]

rc_all = None  # 全体を1回で回したときの (文字, 時刻)
rc_line = {}   # 行ごとに回したときの (文字, 時刻)
if need:
    from faster_whisper import WhisperModel
    m = WhisperModel(model_name, device='cpu', compute_type='int8')
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', d + '/narration_all.wav', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
    audio = np.frombuffer(pcm, np.float32)

    def words_to_chars(segs, off):
        rc = []
        for s in segs:
            for w in s.words:
                cs = [c for c in w.word if not c.isspace()]
                for j, c in enumerate(cs):
                    rc.append((c, off + w.start + (w.end - w.start) * j / max(1, len(cs))))
        return rc

    if len(need) > len(lines) / 2:
        segs, _ = m.transcribe(audio, language='ja', word_timestamps=True, initial_prompt=' '.join(l['text'] for l in lines))
        rc_all = words_to_chars(segs, 0.0)
    else:
        for i in need:
            ln = lines[i]
            a = max(0.0, ln['start'] - 0.3)
            b = ln['start'] + ln['dur'] + 0.3
            seg_audio = audio[int(a * 16000):int(b * 16000)]
            segs, _ = m.transcribe(seg_audio, language='ja', word_timestamps=True, initial_prompt=ln['text'])
            rc_line[i] = words_to_chars(segs, a)

out = []
for i, ln in enumerate(lines):
    txt = ln['text']
    if i in cached:
        times = [ln['start'] + r for r in cached[i]['rel']]
        matched = cached[i]['match']
        src = 'キャッシュ'
    else:
        a, b = ln['start'] - 0.3, ln['start'] + ln['dur'] + 0.3
        rc = rc_all if rc_all is not None else rc_line[i]
        seg = [x for x in rc if a <= x[1] <= b]
        rs = ''.join(c for c, _ in seg)
        times = [None] * len(txt)
        sm = difflib.SequenceMatcher(None, txt, rs, autojunk=False)
        for blk in sm.get_matching_blocks():
            for k in range(blk.size):
                times[blk.a + k] = seg[blk.b + k][1]
        # 対応の無い文字は前後から補間（頭と尻は行の始まりと終わり）
        known = [(-1, ln['start'])] + [(j, t) for j, t in enumerate(times) if t is not None] + [(len(txt), ln['start'] + ln['dur'])]
        for j in range(len(txt)):
            if times[j] is None:
                p = max(k for k in known if k[0] < j); q = min(k for k in known if k[0] > j)
                times[j] = p[1] + (q[1] - p[1]) * (j - p[0]) / (q[0] - p[0])
        # 時刻は増える一方に
        for j in range(1, len(times)): times[j] = max(times[j], times[j - 1])
        matched = round(sum(bk.size for bk in sm.get_matching_blocks()) / max(1, len(txt)), 2)
        json.dump({'rel': [round(t - ln['start'], 3) for t in times], 'match': matched, 'text': txt},
                  open('%s/%s.json' % (cache_dir, keys[i]), 'w'), ensure_ascii=False)
        src = '測った'
    out.append({'n': ln.get('n', i + 1), 'text': txt, 't': [round(x, 3) for x in times], 'match': matched})
    print(ln.get('n', i + 1), '一致', matched, src, txt[:20])
json.dump(out, open(d + '/chars.json', 'w'), ensure_ascii=False)
print('chars.json: %d行（キャッシュ %d・測った %d）' % (len(out), len(cached), len(need)))
