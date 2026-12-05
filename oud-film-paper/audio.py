#!/usr/bin/env python3
"""معمل دهن العود — Papercut score (self-contained numpy/soundfile). A warm, sparse modern-oriental bed:
a low drone, a plucked oud-like motif, an airy pad, a soft chime at the reveal, breath of smoke.
Writes out/mix.wav (48 kHz stereo, 22 s). Muxed with a plain ffmpeg call (works on ffmpeg 6.x)."""
import numpy as np, soundfile as sf, os
SR = 48000; DUR = 20.0; N = int(SR * DUR)
HERE = os.path.dirname(os.path.abspath(__file__)); rng = np.random.default_rng(5)
L = np.zeros(N); R = np.zeros(N); t = np.arange(N) / SR

def add(sig, at, pan=0.0, g=1.0):
    i = int(at * SR); e = min(N, i + len(sig))
    if i >= N or e <= 0: return
    s = sig[:e - i] * g
    L[i:e] += s * np.cos((pan + 1) * np.pi / 4); R[i:e] += s * np.sin((pan + 1) * np.pi / 4)

# an oud-like pluck: a short attack + fast-decaying harmonic stack with a little pitch drop
def oud(freq, dur, g=1.0):
    n = int(dur * SR); x = np.arange(n) / SR
    y = np.zeros(n); pd = freq * (1 + 0.012 * np.exp(-x * 30))
    ph = 2 * np.pi * np.cumsum(pd) / SR
    for k, a in [(1,1.0),(2,0.5),(3,0.32),(4,0.18),(5,0.1),(6,0.05)]:
        y += a * np.sin(k * ph) * np.exp(-x * (2.4 + k * 0.5))
    # pluck noise transient
    y[:int(0.01*SR)] += rng.standard_normal(int(0.01*SR)) * 0.3
    return y * np.minimum(1, x / 0.004) * 0.34 * g

def drone(freq, dur, g=1.0):
    n = int(dur * SR); x = np.arange(n) / SR; y = np.zeros(n)
    for k, a in [(1,1.0),(2,0.5),(3,0.22),(5,0.08)]:
        y += a * np.sin(2*np.pi*freq*k*(1+(rng.random()-.5)*0.003)*x)
    e = np.ones(n); ai = int(1.2*SR); ri = int(2.0*SR)
    e[:ai] = np.linspace(0,1,ai)**2; e[-ri:] *= np.linspace(1,0,ri)**1.4
    return y * e * (1 + 0.03*np.sin(2*np.pi*4.5*x)) * 0.12 * g

def pad(freq, dur, g=1.0):
    n = int(dur*SR); x = np.arange(n)/SR; y = np.zeros(n)
    for d in [-0.08,0,0.08,0.16]:
        y += np.sin(2*np.pi*(freq+d)*x)
    e = np.ones(n); ai=int(2*SR); ri=int(2.5*SR); e[:ai]=np.linspace(0,1,ai)**2; e[-ri:]*=np.linspace(1,0,ri)
    return y*e*0.04*g

def chime(freq, dur, g=1.0):
    n=int(dur*SR); x=np.arange(n)/SR; y=np.zeros(n)
    for r,a,dc in [(1,1,1.0),(2.01,0.6,1.4),(3.0,0.4,1.8),(4.8,0.2,2.3)]:
        y += a*np.sin(2*np.pi*freq*r*x)*np.exp(-x*dc)
    return y*0.3*g

def noise_bed(dur, k=600, g=1.0):
    n=int(dur*SR); w=rng.standard_normal(n); kk=max(1,int(k));
    from numpy import convolve; w=convolve(w,np.ones(kk)/kk,'same')
    low=convolve(w,np.ones(kk*6)/(kk*6),'same'); return (w-low)*g

# notes (a warm oriental/maqam-ish set around D)
F = {'D2':73.4,'A2':110,'D3':146.8,'E3':164.8,'F3':174.6,'G3':196,'A3':220,'Bb3':233.1,'C4':261.6,'D4':293.7,'F4':349.2,'A4':440,'D5':587.3}

# bed: low drone D2+A2 across the film
add(drone(F['D2'], 22, 1.0), 0.0, -0.1, 1.0)
add(drone(F['A2'], 20, 0.7), 1.0, 0.1, 1.0)
add(pad(F['D4'], 22, 1.0), 0.0, 0.0, 0.8)
# smoke/air bed
add(noise_bed(22, 500, 0.05), 0.0, 0.0, 1.0)

# opening motif — a slow oud phrase as the words drift (0–5)
phrase = [('A3',0.6),('C4',1.2),('D4',1.9),('F4',2.7),('E3',3.6),('D4',4.3)]
for nm,tt in phrase: add(oud(F[nm], 1.6), tt, (rng.random()-.5)*0.4, 0.8)
# a second, rising phrase as the tola forms (5–10)
for nm,tt in [('D4',5.4),('F4',6.1),('A4',6.9),('D5',7.8),('A4',8.7),('F4',9.5)]:
    add(oud(F[nm], 1.8), tt, (rng.random()-.5)*0.4, 0.85)
# the reveal sweep (10–14): a soft chime bloom + held oud
add(chime(F['D5'], 3, 1.0), 7.0, 0.0, 1.0)
add(chime(F['A4'], 3.5, 0.7), 7.6, -0.2, 0.7)
add(oud(F['D4'], 3.5), 8.0, 0.1, 0.7)
# brand (15–22): warm resolve — a final low oud + a bright chime, pad swells
for nm,tt in [('D3',14.6),('A3',15.2),('D4',16.2)]: add(oud(F[nm], 2.6), tt, (rng.random()-.5)*0.3, 0.8)
add(chime(F['D5'], 6, 1.0), 14.8, 0.0, 1.0)
add(chime(F['F4'], 5, 0.6), 15.4, 0.2, 0.6)
add(pad(F['A4'], 8, 1.0), 14.0, 0.0, 1.0)

mix = np.stack([L, R], 1)
mix = np.tanh(mix * 1.15) * 0.92
rms = np.sqrt(np.mean(mix**2)+1e-9); mix *= (10**(-18/20))/rms
pk = np.max(np.abs(mix));  mix *= (0.89/pk) if pk>0.89 else 1.0
os.makedirs(os.path.join(HERE,'out'), exist_ok=True)
sf.write(os.path.join(HERE,'out','mix.wav'), mix.astype(np.float32), SR)
print('wrote out/mix.wav', mix.shape, 'peak', float(np.max(np.abs(mix))))
