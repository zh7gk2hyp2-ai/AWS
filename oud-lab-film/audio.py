#!/usr/bin/env python3
"""معمل دهن العود — score + foley for the gilded film. Self-contained (numpy + soundfile).
A small medieval band in D dorian: a soft organ/vielle drone, a plucked harp, bells for the gold,
a frame-drum pulse; foley is the painted world's own — wind, water, the flame. Writes out/mix.wav (48 kHz stereo, 45 s).
Then muxed onto the silent video with a plain ffmpeg call (works on ffmpeg 6.x, no loudnorm two-pass)."""
import numpy as np, soundfile as sf, os
SR = 48000; DUR = 45.0; N = int(SR * DUR)
HERE = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)
t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)

def add(buf, sig, at, pan=0.0, gain=1.0):
    i = int(at * SR); n = len(sig); e = min(N, i + n)
    if i >= N or e <= 0: return
    s = sig[:e - i] * gain
    globals()['L'][i:e] += s * (0.5 - 0.5 * pan) ** 0.5 if False else s * np.cos((pan + 1) * np.pi / 4)
    globals()['R'][i:e] += s * np.sin((pan + 1) * np.pi / 4)

# D dorian around D3..D5
NOTE = {'D3':146.83,'E3':164.81,'F3':174.61,'G3':196.0,'A3':220.0,'B3':246.94,'C4':261.63,
        'D4':293.66,'E4':329.63,'F4':349.23,'G4':392.0,'A4':440.0,'C5':523.25,'D5':587.33,'F5':698.46,'A5':880.0}

def env_exp(n, a=0.01, d=0.3, s=0.0):
    e = np.ones(n); ai = int(a * SR); di = int(d * SR)
    if ai: e[:ai] = np.linspace(0, 1, ai)
    tail = np.exp(-np.linspace(0, 1, max(1, n - ai)) * (5 / max(0.05, d)))
    e[ai:] = s + (1 - s) * tail[:n - ai]
    return e

def organ(freq, dur, a=0.4, rel=0.6):
    n = int(dur * SR); x = np.arange(n) / SR
    y = np.zeros(n)
    for k, g in [(1,1.0),(2,0.5),(3,0.28),(4,0.16),(5,0.08)]:
        det = 1 + (rng.random() - 0.5) * 0.004
        y += g * np.sin(2 * np.pi * freq * k * det * x)
    e = np.ones(n); ai = int(a * SR); ri = int(rel * SR)
    if ai: e[:ai] = np.linspace(0, 1, ai) ** 2
    if ri: e[-ri:] *= np.linspace(1, 0, ri) ** 1.5
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * x)
    return y * e * vib * 0.16

def pluck(freq, dur, bright=1.0):
    n = int(dur * SR); x = np.arange(n) / SR
    y = np.zeros(n)
    for k, g in [(1,1.0),(2,0.6*bright),(3,0.4*bright),(4,0.22*bright),(5,0.12*bright),(6,0.06*bright)]:
        y += g * np.sin(2 * np.pi * freq * k * x) * np.exp(-x * (2.2 + k * 0.7))
    return y * env_exp(n, 0.003, dur * 0.9) * 0.3

def bell(freq, dur, g=1.0):
    n = int(dur * SR); x = np.arange(n) / SR
    parts = [(1,1.0,0.9),(2.76,0.6,1.3),(5.4,0.4,1.7),(8.9,0.22,2.2),(1.5,0.3,1.1)]
    y = np.zeros(n)
    for r, a, dec in parts:
        y += a * np.sin(2 * np.pi * freq * r * x) * np.exp(-x * dec)
    return y * 0.4 * g

def drum(dur=0.5, f=70):
    n = int(dur * SR); x = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * np.exp(-x * 6) * x) * np.exp(-x * 7)
    y += rng.standard_normal(n) * np.exp(-x * 40) * 0.5
    return y * 0.5

def noise_bed(dur, lo, hi, g=1.0):
    n = int(dur * SR); w = rng.standard_normal(n)
    # crude band-pass via cumulative smoothing
    from numpy import convolve
    k = max(1, int(SR / hi)); w = convolve(w, np.ones(k) / k, 'same')
    k2 = max(1, int(SR / lo)); lowp = convolve(w, np.ones(k2) / k2, 'same')
    return (w - lowp) * g

# ---------------- drone bed (D + A), swelling with the film
def drone(f0, f1, start, dur, g=1.0):
    seg = organ(f0, dur, a=1.2, rel=1.2) + 0.7 * organ(f1, dur, a=1.4, rel=1.2)
    add(L.__class__ and None or 0, 0, 0)  # noop
    return seg, start, g

# build drone across the whole film, in two phases, resolving to D major at the end
base = organ(NOTE['D3'], 30, a=3, rel=2) + 0.6 * organ(NOTE['A3'], 30, a=4, rel=3)
add(0, base, 0.0, -0.15, 0.5)
add(0, base[: int(16*SR)], 29.5, 0.1, 0.5)
# Picardy third at the close: add F#? dorian->major: add A + D + F# feel via bright organ
close = organ(NOTE['D4'], 7, a=1.5, rel=3) + 0.6*organ(NOTE['A4'],7,a=2,rel=3) + 0.4*organ(NOTE['F5'],7,a=2.5,rel=3)
add(0, close, 41.0, 0.0, 0.6)

# ---------------- harp arpeggios (enter at the tree, flow through)
def arp(notes, start, step, dur=0.9, pan=0.0, g=1.0):
    for i, nm in enumerate(notes):
        add(0, pluck(NOTE[nm], dur), start + i * step, pan + (i%3-1)*0.15, g)
# tree section 5-11
arp(['D4','F4','A4','D5','A4','F4'], 6.0, 0.5, 1.0, -0.1, 0.8)
arp(['A3','C4','E4','A4'], 9.2, 0.45, 1.0, 0.15, 0.7)
# soak 17-23 (gentle, watery)
arp(['D4','E4','F4','A4','G4','F4','E4','D4'], 17.5, 0.55, 1.1, 0.0, 0.7)
# distill 23-29 (rising)
arp(['D4','F4','A4','C5','D5'], 24.0, 0.6, 1.0, 0.1, 0.75)
# hero build 35-41
arp(['D4','A4','D5','F5','A5'], 35.5, 0.5, 1.4, -0.1, 0.9)
arp(['A4','D5','F5','A5','D5'], 38.0, 0.45, 1.4, 0.15, 0.9)

# ---------------- bells for the gold
add(0, bell(NOTE['D5'], 4, 0.5), 0.6, -0.2, 0.6)        # far bell, opening
add(0, bell(NOTE['A5'], 3.5, 1.0), 13.6, 0.0, 1.0)      # THE TOUCH
add(0, bell(NOTE['F5'], 3, 0.8), 14.4, 0.2, 0.8)
add(0, bell(NOTE['D5'], 3, 0.7), 27.2, 0.1, 0.8)        # the drop
add(0, bell(NOTE['A4'], 2.5, 0.5), 31.0, -0.3, 0.5)     # ageing glints
add(0, bell(NOTE['D5'], 2.5, 0.5), 32.8, 0.3, 0.5)
add(0, bell(NOTE['A5'], 5, 1.0), 37.6, 0.0, 1.0)        # the tola fills — fullest
add(0, bell(NOTE['D5'], 4, 0.8), 38.4, -0.2, 0.8)
add(0, bell(NOTE['F5'], 5, 1.0), 43.0, 0.1, 1.0)        # final bloom
add(0, bell(NOTE['A5'], 5, 0.9), 43.3, -0.1, 0.9)

# ---------------- frame drum pulse (sparse, grounding)
for tt in [6.0, 7.5, 9.0, 24.0, 25.5, 27.0, 35.5, 37.0, 38.5]:
    add(0, drum(0.5, 68), tt, 0.0, 0.5)

# ---------------- foley: wind bed, water, flame
add(0, noise_bed(DUR, 120, 500, 0.05), 0.0, 0.0, 1.0)              # low wind throughout
add(0, noise_bed(6.5, 300, 2500, 0.08), 17.2, 0.2, 1.0)           # water (soak)
# flame crackle (alembic 23-29): random filtered bursts
flame = np.zeros(int(6.5*SR))
for _ in range(90):
    p = int(rng.random()*len(flame)); b = noise_bed(0.04, 500, 4000, 0.5)
    e = min(len(flame), p+len(b)); flame[p:e] += b[:e-p]
add(0, flame, 23.0, -0.1, 0.9)

# ---------------- master: soft compress + normalize to ~-14 LUFS-ish, true-peak guard
mix = np.stack([L, R], 1)
# gentle tanh glue
mix = np.tanh(mix * 1.2) * 0.9
# normalize by RMS to a target, then peak-limit
rms = np.sqrt(np.mean(mix**2) + 1e-9)
mix *= (10**(-18/20)) / rms          # ~ -18 dBFS RMS ≈ -14 LUFS-ish for this material
pk = np.max(np.abs(mix))
if pk > 0.89: mix *= 0.89 / pk
mix = mix.astype(np.float32)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix, SR)
print('wrote out/mix.wav', mix.shape, 'peak', float(np.max(np.abs(mix))))
