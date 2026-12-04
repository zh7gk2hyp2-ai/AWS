#!/usr/bin/env python3
# analyze.py <audio.wav> <out.json> [fps]  — per-frame features for an audio-reactive visual.
# Emits {dur, fps, bands, f:[[rms, beat, b0..b15], ...]} with values normalised 0..1 over the clip.
import sys, json, numpy as np, soundfile as sf
wav, out = sys.argv[1], sys.argv[2]; FPS = int(sys.argv[3]) if len(sys.argv) > 3 else 30
x, sr = sf.read(wav)
if x.ndim > 1: x = x.mean(1)
x = x.astype(np.float32)
hop = sr / FPS; N = int(len(x) / hop); win = int(sr * 0.046)  # ~46ms window
w = np.hanning(win); NB = 16
edges = np.logspace(np.log10(40), np.log10(sr/2), NB + 1)   # log-spaced band edges
freqs = np.fft.rfftfreq(win, 1/sr)
bidx = [np.where((freqs >= edges[i]) & (freqs < edges[i+1]))[0] for i in range(NB)]
rms = np.zeros(N); bands = np.zeros((N, NB)); flux = np.zeros(N); prev = None
for i in range(N):
    s = int(i * hop); seg = x[s:s+win]
    if len(seg) < win: seg = np.pad(seg, (0, win-len(seg)))
    rms[i] = np.sqrt(np.mean(seg**2) + 1e-9)
    mag = np.abs(np.fft.rfft(seg * w))
    for b in range(NB): bands[i, b] = mag[bidx[b]].mean() if len(bidx[b]) else 0
    if prev is not None: flux[i] = np.sum(np.maximum(0, mag - prev))
    prev = mag
# normalise
def nrm(a): a = a - a.min(); m = a.max(); return a / m if m > 0 else a
rms = nrm(rms); bands = bands / (bands.max(axis=0, keepdims=True) + 1e-9)
# beat = local peak of flux above adaptive threshold
fn = nrm(flux); beat = np.zeros(N)
k = max(3, FPS // 6)
for i in range(1, N-1):
    lo = max(0, i-k); hi = min(N, i+k+1); loc = fn[lo:hi]
    if fn[i] >= loc.max() - 1e-6 and fn[i] > 0.18 and fn[i] > loc.mean()*1.3: beat[i] = 1
F = [[round(float(rms[i]),3), int(beat[i])] + [round(float(bands[i,b]),3) for b in range(NB)] for i in range(N)]
json.dump({'dur': len(x)/sr, 'fps': FPS, 'bands': NB, 'f': F}, open(out, 'w'))
print(f"{out}: {N} frames, {len(x)/sr:.1f}s, beats={int(beat.sum())}, meanRMS={rms.mean():.2f}")
