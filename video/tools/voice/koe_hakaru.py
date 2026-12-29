#!/usr/bin/env python3
"""声だけの音から、話す密度と間を測る（KOH 2026-12-29）。数字は次の版と比べるための物で、合否は出さない。

使い方：python3 tools/voice/koe_hakaru.py 声.wav [--text 読み原稿.txt] [--out 結果.json] [--from 秒 --to 秒] [--model small]
  声.wav    BGMと効果音の入っていない、声だけの音（BGM入りだと、声の休みが見えない）
  --text    その音で読んだ原稿。付けると、文字の速さと、「、」「。」行の変わり目ごとの間も出る
            （faster-whisper が要る。pip install faster-whisper numpy）。--from/--to とは一緒に使わない

測り方（どの版も同じ条件で比べるため、変えたら結果に書く）
  ・20ミリ秒ごとの音量が、その声の大きい方から10%の値より30dB小さい所を「休み」とし、0.15秒以上つづいた物だけ数える（standard_check の S5 と同じ）
  ・頭と終わりの無音は、総尺に入れない
  ・文字数は、空白と句読点・記号を除いた数。漢字とかなの割合で変わるので、読み原稿どうしで比べる
  ・文の間は、聞き取った字と原稿を照らした場所の、いちばん長い休み。字幕の時刻は使わない
"""
import argparse, difflib, json, subprocess, sys, unicodedata
import numpy as np

SR, FR, DROP, MIN = 16000, 0.02, 30, 0.15


def load(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vn', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    if not r.stdout: sys.exit(f'音が読めない: {f}')
    return np.frombuffer(r.stdout, np.float32)


def rests(x):
    n = int(SR * FR); m = len(x) // n
    db = 20 * np.log10(np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1)) + 1e-9)
    th = np.sort(db)[int(m * .9)] - DROP; q = db < th; on = np.where(~q)[0]; a, b = on[0], on[-1] + 1
    out = []; k = a
    while k < b:
        e = k
        while e < b and q[e]: e += 1
        if (e - k) * FR >= MIN - 1e-6: out.append((round(float(k * FR), 2), round(float(e * FR), 2)))
        k = max(e, k + 1)
    return out, a * FR, b * FR, float(th)


keep = lambda c: unicodedata.category(c)[0] in 'LN'
norm = lambda s: unicodedata.normalize('NFKC', s)
END = '。！？!?'
ORDER = {'読点': 0, '文': 1, '行': 2, '段落': 3}


def marks(text):
    """原稿 → 字の並びと、区切り [(何字目のあとか, 種類)]。【】の見出しの行は読まないので外す"""
    ch, mk = [], []; blank = False
    for l in text.split('\n'):
        l = norm(l).strip()
        if not l: blank = True; continue
        if l[0] == '【' or l[0] == '#': continue
        if mk and len(ch): mk[-1] = (mk[-1][0], '段落' if blank else '行') if mk[-1][0] == len(ch) else mk[-1]
        if ch and (not mk or mk[-1][0] != len(ch)): mk.append((len(ch), '段落' if blank else '行'))
        blank = False
        for c in l:
            if keep(c): ch.append(c)
            elif ch and c in END + '、,':
                k = '文' if c in END else '読点'
                if mk and mk[-1][0] == len(ch): mk[-1] = (len(ch), '文') if k == '文' and mk[-1][1] == '読点' else mk[-1]
                else: mk.append((len(ch), k))
    return ch, [m for m in mk if m[0] < len(ch)]


def times(x, ch, model):
    from faster_whisper import WhisperModel
    seg, _ = WhisperModel(model, device='cpu', compute_type='int8').transcribe(x, language='ja', beam_size=1, word_timestamps=True, condition_on_previous_text=False)
    hc, hs = [], []
    for s in seg:
        for w in s.words:
            cs = [c for c in norm(w.word) if keep(c)]
            for i, c in enumerate(cs): hc.append(c); hs.append(w.start + (w.end - w.start) * (i + .5) / len(cs))
    T = [None] * len(ch)
    for a, b, n in difflib.SequenceMatcher(None, ch, hc, autojunk=False).get_matching_blocks():
        if n >= 2:
            for k in range(n): T[a + k] = hs[b + k]
    return T


def stat(v):
    v = sorted(v); p = lambda q: round(float(np.percentile(v, q)), 2)
    return dict(数=len(v), 中央=p(50), 下から4分の1=p(25), 上から4分の1=p(75), 最長=round(v[-1], 2)) if v else dict(数=0)


def main():
    p = argparse.ArgumentParser(); p.add_argument('wav'); p.add_argument('--text'); p.add_argument('--out'); p.add_argument('--model', default='small')
    p.add_argument('--from', dest='a', type=float, default=0); p.add_argument('--to', dest='b', type=float); o = p.parse_args()
    if o.text and (o.a or o.b): sys.exit('--text と --from/--to は一緒に使えない（原稿のどこからかが分からないため）')
    x = load(o.wav); x = x[int(o.a * SR):int(o.b * SR) if o.b else None]
    R, a, b, th = rests(x); a, b = float(a), float(b); L = [e - s for s, e in R]; tot = b - a; rest = sum(L); talk = tot - rest
    out = {'声': o.wav, '総尺_秒': round(tot, 1), '発声_秒': round(talk, 1), '発声の割合': round(talk / tot, 3), '休み_1分あたり': round(len(R) / tot * 60, 1),
           '休み': stat(L), '休みの分布': {k: int(sum(lo <= v < hi for v in L)) for k, lo, hi in (('0.15〜0.3', 0, .3), ('0.3〜0.5', .3, .5), ('0.5〜0.8', .5, .8), ('0.8〜1.5', .8, 1.5), ('1.5〜', 1.5, 1e9))},
           '1.5秒以上の休み': [f'{int((s + o.a) // 60)}:{(s + o.a) % 60:04.1f}から{e - s:.1f}秒' for s, e in R if e - s >= 1.5],
           '条件': f'しきい値 {th:.1f}dBFS（上位10%の音量−{DROP}dB）・{MIN}秒以上・{int(FR * 1000)}ミリ秒ごと'}
    if o.text:
        ch, mk = marks(open(o.text, encoding='utf8').read()); T = times(x, ch, o.model); hit = sum(t is not None for t in T)
        out['文字数'] = len(ch); out['文字_1分_発声'] = round(len(ch) / talk * 60); out['文字_1分_総尺'] = round(len(ch) / tot * 60)
        out['原稿との一致'] = round(hit / len(ch), 2); gap = {}; spots = []; un = 0
        for i, k in mk:
            l = next((T[j] for j in range(i - 1, max(-1, i - 5), -1) if T[j] is not None), None); r = next((T[j] for j in range(i, min(len(T), i + 4)) if T[j] is not None), None)
            if l is None or r is None or r <= l: un += 1; continue
            c = [(e - s, s) for s, e in R if e > l - .1 and s < r + .1]; g, s = max(c) if c else (0.0, (l + r) / 2)
            spots.append([round(s, 2), k, round(g, 2), ''.join(ch[max(0, i - 6):i]) + '｜' + ''.join(ch[i:i + 6])])
        # 1つの休みを2つの区切りが取り合ったら、強い方（行・段落・文）の物にする
        own = {}
        for q in spots:
            if q[2] and ORDER[q[1]] > ORDER.get(own.get(q[0], [0, ''])[1], -1): own[q[0]] = q
        for q in spots:
            if q[2] and own[q[0]] is not q: q[2] = 0.0
            gap.setdefault(q[1], []).append(q[2])
        out['区切りごとの間'] = {k: {**stat([v for v in gap[k] if v]), '休みなし': sum(v == 0 for v in gap[k])} for k in ('読点', '文', '行', '段落') if k in gap}
        ends = [v for k in ('文', '行', '段落') for v in gap.get(k, [])]; out['文の終わりの間（文・行・段落）'] = {**stat([v for v in ends if v]), '休みなし': sum(v == 0 for v in ends)}
        out['場所を決められなかった区切り'] = un; out['区切りの場所'] = spots
    else: out['文字の速さ・文の間'] = '未測定（--text が無い）'
    if o.out: json.dump(out, open(o.out, 'w'), ensure_ascii=False, indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != '区切りの場所'}, ensure_ascii=False, indent=1))


if __name__ == '__main__': main()
