# 大自然の映像の音：自作の合成音（素材は使っていない）。低い持続音・和音のパッド・風・小さな鐘
# python3 make_audio.py out.wav
import sys, wave
import numpy as np
SR = 48000; DUR = 20.0; N = int(SR * DUR); t = np.arange(N) / SR
CUT1, CUT2 = 6.5, 13.2
rng = np.random.default_rng(7)
def ss(e0, e1, x): u = np.clip((x - e0) / (e1 - e0), 0, 1); return u * u * (3 - 2 * u)
def env(t0, t1, a, r): return ss(t0, t0 + a, t) * (1 - ss(t1 - r, t1, t))
def midi(m): return 440.0 * 2 ** ((m - 69) / 12)
def smooth_noise(rate, seed):  # ゆっくり動く乱数の曲線（0〜1）
    r = np.random.default_rng(seed); k = int(DUR * rate) + 3; v = r.random(k); x = t * rate; i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f)
    return v[i] * (1 - f) + v[i + 1] * f
def pad(notes, e, cutoff, gain=1.0, det=0.004):
    L = np.zeros(N); R = np.zeros(N)
    for ni, m in enumerate(notes):
        f0 = midi(m)
        for vi, d in enumerate((-det, 0.0, det)):
            f = f0 * (1 + d * (1 + 0.3 * ni)); ph = rng.random() * 6.283; s = np.zeros(N)
            drift = 1 + 0.0015 * np.sin(2 * np.pi * (0.11 + 0.05 * vi) * t + ni)
            base = 2 * np.pi * f * np.cumsum(drift) / SR + ph
            for k in range(1, 15):
                fk = f * k
                if fk > 9000: break
                a = (1.0 / k) / (1 + (fk / cutoff) ** 4)
                if np.max(a) < 1e-4: continue
                s += a * np.sin(k * base)
            pan = 0.5 + 0.38 * np.sin(ni * 2.1 + vi * 1.7)
            L += s * np.cos(pan * np.pi / 2); R += s * np.sin(pan * np.pi / 2)
    g = gain / (3 * max(1, len(notes)) ** 0.6)
    return np.stack([L * e * g, R * e * g])
def band_noise(lo, hi, seed):
    r = np.random.default_rng(seed); out = []
    for c in range(2):
        X = np.fft.rfft(r.standard_normal(N)); f = np.fft.rfftfreq(N, 1 / SR)
        w = ss(lo * 0.6, lo, f) * (1 - ss(hi, hi * 1.7, f)); x = np.fft.irfft(X * w, N); out.append(x / (np.std(x) + 1e-9))
    return np.stack(out)
def bell(m, t0, gain, pan=0.5):
    f = midi(m); n0 = int(t0 * SR); tt = np.arange(N - n0) / SR; s = np.zeros(N - n0)
    for ratio, a, dec in ((1, 1, 1.6), (2.0, 0.35, 1.1), (2.76, 0.22, 0.7), (5.4, 0.08, 0.35)):
        s += a * np.sin(2 * np.pi * f * ratio * tt) * np.exp(-tt / dec)
    s *= (1 - np.exp(-tt / 0.004)) * gain; o = np.zeros((2, N)); o[0, n0:] = s * np.cos(pan * np.pi / 2); o[1, n0:] = s * np.sin(pan * np.pi / 2); return o
def boom(t0, gain):
    n0 = int(t0 * SR); tt = np.arange(N - n0) / SR; f = 36 + 26 * np.exp(-tt / 0.18)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 1.1) * (1 - np.exp(-tt / 0.01)) * gain; o = np.zeros((2, N)); o[:, n0:] = s; return o

dry = np.zeros((2, N)); wet = np.zeros((2, N))
# 低い持続音（全編のささえ）
sub = np.sin(2 * np.pi * midi(26) * t) * 0.22 + np.sin(2 * np.pi * midi(38) * t + 0.3) * 0.34 * (0.8 + 0.2 * np.sin(2 * np.pi * 0.07 * t))
dry += sub * (ss(0, 2.5, t) * (1 - ss(18.2, 20, t)))[None, :] * 0.24
# 場面1：夜。5度だけの澄んだ和音（暗く静かに）
a1 = pad([50, 57, 64, 69], env(0.0, CUT1 + 1.2, 2.5, 2.2), 420 + 260 * smooth_noise(0.25, 1), 0.85)
# 場面2：夜明け。和音がひらき、日がのぼるにつれて明るくなる
cut2 = 380 + 2600 * ss(CUT1, CUT2, t) ** 1.6
a2 = pad([43, 50, 55, 59, 62, 69], env(CUT1 - 0.9, CUT2 + 1.0, 2.2, 1.8), cut2, 1.0)
# 場面3：朝。明るい主和音で解決
cut3 = 2400 + 1400 * ss(CUT2, CUT2 + 3, t)
a3 = pad([38, 50, 57, 62, 66, 69, 74, 78], env(CUT2 - 0.45, DUR, 0.9, 2.6), cut3, 1.25)
wet += a1 + a2 + a3; dry += (a1 + a2 + a3) * 0.35
# 風：夜はかすか、雲海の飛行で強まり、朝はやわらぐ
wl = band_noise(180, 900, 11); wh = band_noise(1200, 5200, 12)
wamp = 0.020 + 0.016 * smooth_noise(0.35, 3) + 0.060 * env(CUT1 - 0.8, CUT2 + 0.6, 1.6, 1.6) * (0.6 + 0.4 * smooth_noise(0.6, 4)) + 0.022 * env(CUT2, DUR, 1.0, 3.0)
dry += wl * wamp[None, :] * 1.0 + wh * (wamp * (0.25 + 0.3 * smooth_noise(0.5, 5)))[None, :] * 0.45
# 場面の変わり目：風が寄せて、低い響きで切り替わる
for c, g in ((CUT1, 0.5), (CUT2, 0.75)):
    sw = np.clip((t - (c - 1.3)) / 1.3, 0, 1) ** 3 * (t < c) + np.exp(-np.clip(t - c, 0, None) / 0.5) * (t >= c) * 0.5
    dry += wh * sw[None, :] * 0.055 * g + wl * sw[None, :] * 0.05 * g
    b = boom(c, 0.42 * g); dry += b; wet += b * 0.3
# 小さな鐘：夜に遠く2つ、朝にのぼる3音
for m, t0, g, p in ((81, 1.4, 0.05, 0.3), (88, 3.6, 0.04, 0.7), (86, 5.0, 0.03, 0.45), (78, CUT2 + 0.05, 0.075, 0.35), (81, CUT2 + 1.25, 0.065, 0.6), (86, CUT2 + 2.45, 0.06, 0.45), (90, CUT2 + 3.9, 0.045, 0.6)):
    wet += bell(m, t0, g, p)
# 残響（自作の減衰ノイズで広い空間に）
irn = int(SR * 3.2); it = np.arange(irn) / SR; rev = np.zeros((2, N))
for c in range(2):
    ir = np.random.default_rng(20 + c).standard_normal(irn) * np.exp(-it / 0.85) * ss(0, 0.02, it); ir /= np.sqrt(np.sum(ir ** 2))
    M = 1 << int(np.ceil(np.log2(N + irn))); rev[c] = np.fft.irfft(np.fft.rfft(wet[c], M) * np.fft.rfft(ir, M), M)[:N]
mix = dry + wet * 0.35 + rev * 0.9
# 低すぎる成分を切り、全体の出入りをなめらかに
X = np.fft.rfft(mix, axis=1); f = np.fft.rfftfreq(N, 1 / SR); mix = np.fft.irfft(X * ss(18, 32, f)[None, :], N, axis=1)
mix *= (ss(0, 0.6, t) * (1 - ss(18.4, 19.95, t)))[None, :]
mix = mix / np.max(np.abs(mix)) * 0.89
pcm = (mix.T * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', sys.argv[1], 'peak', float(np.max(np.abs(mix))))
