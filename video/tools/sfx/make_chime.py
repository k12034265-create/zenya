#!/usr/bin/env python3
"""合図の小さな効果音を数式だけで作る（録音・素材サイトを使わない自作なので権利の確認が要らない）。
  piron.wav … 「ピロン」：短い2音（上がる）。数字・物の登場に。
  piin.wav  … 「ピーン」：澄んだ1音で少し長く響く。結論・章の頭に。
使い方: python3 make_chime.py <出力フォルダ>
"""
import sys, wave, numpy as np
SR = 48000
def bell(f, dur, decay):
    t = np.arange(int(SR * dur)) / SR
    # 鈴に近い倍音（整数倍からずらす）
    s = np.sin(2*np.pi*f*t) + 0.35*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*decay*2.2) + 0.12*np.sin(2*np.pi*f*5.40*t)*np.exp(-t*decay*4)
    env = np.minimum(t / 0.004, 1) * np.exp(-t * decay)
    return s * env
def save(path, x):
    x = x / np.abs(x).max() * 0.5
    st = np.stack([x, x], 1)
    w = wave.open(path, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()
out = sys.argv[1] if len(sys.argv) > 1 else '.'
# ピロン：E6 → A6
a = bell(1318.5, 0.9, 7.0); b = bell(1760.0, 1.1, 5.5)
p = np.zeros(int(SR * 1.3)); p[:len(a)] += a * 0.8; o = int(SR * 0.085); p[o:o + len(b)] += b
save(f'{out}/piron.wav', p)
# ピーン：A6 の1音、長めの余韻
save(f'{out}/piin.wav', bell(1760.0, 2.2, 2.4))
print('ok', out)
