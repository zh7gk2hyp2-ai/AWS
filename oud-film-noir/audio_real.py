#!/usr/bin/env python3
"""معمل دهن العود — Noir score with REAL physically-modelled instruments (no sample download):
pipa (a plucked lute, oud-like) for the melody, harp for arpeggios, music_box for the gold chimes,
over a synth organ drone/pad. Writes out/mix_real.wav. Run from the library root (LIB on sys.path)."""
import os, sys
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import pluck as P
SR = 48000; DUR = 22.0; N = int(SR * DUR)
HERE = os.path.dirname(os.path.abspath(__file__)); rng = np.random.default_rng(5)
L = np.zeros(N); R = np.zeros(N)

def add(sig, at, pan=0.0, g=1.0):
    i = int(at * SR); e = min(N, i + len(sig))
    if i >= N or e <= 0: return
    s = sig[:e - i] * g
    L[i:e] += s * np.cos((pan + 1) * np.pi / 4); R[i:e] += s * np.sin((pan + 1) * np.pi / 4)

def organ(freq, dur, g=1.0):          # synth drone bed
    n = int(dur * SR); x = np.arange(n) / SR; y = np.zeros(n)
    for k, a in [(1,1.0),(2,0.5),(3,0.22),(5,0.08)]: y += a*np.sin(2*np.pi*freq*k*(1+(rng.random()-.5)*.003)*x)
    e = np.ones(n); ai=int(1.2*SR); ri=int(2.0*SR); e[:ai]=np.linspace(0,1,ai)**2; e[-ri:]*=np.linspace(1,0,ri)**1.4
    return y*e*(1+.03*np.sin(2*np.pi*4.5*x))*0.12*g
def pad(freq, dur, g=1.0):
    n=int(dur*SR); x=np.arange(n)/SR; y=sum(np.sin(2*np.pi*(freq+d)*x) for d in (-.08,0,.08,.16))
    e=np.ones(n); ai=int(2*SR); ri=int(2.5*SR); e[:ai]=np.linspace(0,1,ai)**2; e[-ri:]*=np.linspace(1,0,ri); return y*e*0.04*g
def noise_bed(dur, k=600, g=1.0):
    n=int(dur*SR); w=rng.standard_normal(n); kk=max(1,int(k))
    from numpy import convolve; w=convolve(w,np.ones(kk)/kk,'same'); low=convolve(w,np.ones(kk*6)/(kk*6),'same'); return (w-low)*g

pipa = lambda p,d,v=.8: P.pluck('pipa', p, d, vel=v)       # oud-like lute (real model)
harp = lambda p,d,v=.7: P.pluck('harp', p, d, vel=v)
box  = lambda p,d,v=.8: P.pluck('music_box', p, d, vel=v)   # bell-like chime

# drone bed
add(organ(73.4, 22, 1.0), 0.0, -0.1); add(organ(110, 20, .7), 1.0, 0.1)
add(pad(293.7, 22), 0.0, 0.0, .8); add(noise_bed(22, 500, .05), 0.0, 0.0, 1.0)

# opening pipa phrase (words drift 0–5)
for nm,tt in [('A3',.6),('C4',1.2),('D4',1.9),('F4',2.7),('E3',3.6),('D4',4.3)]: add(pipa(nm,1.6), tt, (rng.random()-.5)*.4, .9)
# rising as the tola forms (5–10) — harp
for nm,tt in [('D4',5.4),('F4',6.1),('A4',6.9),('D5',7.8),('A4',8.7),('F4',9.5)]: add(harp(nm,1.8), tt, (rng.random()-.5)*.4, .8)
# the reveal (10–14): music-box bloom + held pipa
add(box('D5',4), 11.0, 0.0, 1.0); add(box('A5',3.5), 11.6, -.2, .7); add(pipa('D4',3.5), 12.2, .1, .8)
# brand (15–22): warm resolve
for nm,tt in [('D3',15.0),('A3',15.8),('D4',16.8)]: add(pipa(nm,2.6), tt, (rng.random()-.5)*.3, .85)
add(box('D5',6), 15.4, 0.0, 1.0); add(box('F5',5), 16.0, .2, .6); add(pad(440,8), 14.5, 0.0, 1.0)

mix = np.stack([L, R], 1); mix = np.tanh(mix*1.15)*0.92
rms = np.sqrt(np.mean(mix**2)+1e-9); mix *= (10**(-18/20))/rms
pk = np.max(np.abs(mix)); mix *= (0.89/pk) if pk>0.89 else 1.0
os.makedirs(os.path.join(HERE,'out'), exist_ok=True)
sf.write(os.path.join(HERE,'out','mix_real.wav'), mix.astype(np.float32), SR)
print('wrote out/mix_real.wav', mix.shape, 'peak', float(np.max(np.abs(mix))))
