'use strict';
// Audio-reactive visual. Reads frames.json (?data=) produced by analyze.py and drives everything from the sound:
// a radial spectrum, a core that pulses on the bass, rings that burst on every beat, and a hue that follows the tone.
// render(t) is deterministic — it indexes the per-frame analysis.

const CX = 960, CY = 540;
let DATA = null, BEATS = [], FPS = 30, DURv = 20;
const Q2 = new URLSearchParams(location.search);

function frame(t) { if (!DATA) return null; const i = clamp(Math.floor(t * FPS), 0, DATA.f.length - 1); return DATA.f[i]; }
function band(fr, b) { return fr ? fr[2 + b] : 0; }
function bass(fr) { return fr ? (fr[2] + fr[3] + fr[4]) / 3 : 0; }
function treble(fr) { return fr ? (fr[14] + fr[15] + fr[16] + fr[17]) / 4 : 0; }

// smooth a value by averaging a few neighbouring frames (stops flicker)
function sm(t, pick, k = 2) { let s = 0, n = 0; for (let d = -k; d <= k; d++) { const fr = frame(t + d / FPS); if (fr) { s += pick(fr); n++; } } return n ? s / n : 0; }

function render(t) {
  t = clamp(t, 0, DURv - 1e-4); TX = [];
  const fr = frame(t), rms = sm(t, f => f[0]), bs = sm(t, bass), tr = sm(t, treble, 1);
  const NB = DATA ? DATA.bands : 16;
  // hue: bass-heavy → warm ember; treble-heavy → cool gold/teal
  const warm = clamp(.5 + (bs - tr) * .8);
  const col = (a) => `rgba(${(230*warm+90*(1-warm))|0},${(150+40*tr)|0},${(60+120*(1-warm))|0},${a})`;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // background: deep, with a radial glow sized by energy
  ctx.fillStyle = '#060507'; ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(CX, CY, 20, CX, CY, H * (0.5 + rms * 0.8));
  g.addColorStop(0, col(.14 + .25 * rms)); g.addColorStop(.5, col(.05 + .1 * rms)); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // camera: a gentle scale pulse + tiny shake on the bass
  const z = 1 + .04 * bs, shx = (Math.sin(t * 90) * bs * 6), shy = (Math.cos(t * 83) * bs * 6);
  ctx.save(); ctx.translate(CX + shx, CY + shy); ctx.scale(z, z); ctx.translate(-CX, -CY);

  // radial spectrum: NB bands mirrored into a full ring of bars
  const R0 = 150, BARS = NB * 4;
  ctx.save(); ctx.translate(CX, CY); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 0; i < BARS; i++) {
    const bi = Math.abs(((i + BARS / 2) % NB)); // mirror
    const v = sm(t, f => f[2 + Math.min(NB - 1, bi)], 1);
    const a = i / BARS * TAU - Math.PI / 2 + t * .08;
    const len = 20 + v * 230, x1 = Math.cos(a) * R0, y1 = Math.sin(a) * R0, x2 = Math.cos(a) * (R0 + len), y2 = Math.sin(a) * (R0 + len);
    ctx.strokeStyle = col(.35 + .5 * v); ctx.lineWidth = 3 + 4 * v;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  ctx.restore();

  // core disc, pulses with the bass + a bright rim
  const cr = R0 * (.82 + .12 * bs);
  ctx.save(); ctx.translate(CX, CY);
  let cg = ctx.createRadialGradient(0, 0, 0, 0, 0, cr); cg.addColorStop(0, col(.5 + .4 * rms)); cg.addColorStop(.7, col(.12)); cg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, cr, 0, TAU); ctx.fill();
  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = col(.6 + .4 * bs); ctx.lineWidth = 2 + 4 * bs; ctx.beginPath(); ctx.arc(0, 0, cr, 0, TAU); ctx.stroke();
  ctx.restore();

  // beat rings: for each recent beat, an expanding fading ring
  ctx.save(); ctx.translate(CX, CY); ctx.globalCompositeOperation = 'lighter';
  for (const bt of BEATS) { const age = t - bt; if (age < 0 || age > 1.1) continue; const u = age / 1.1; const rr = R0 + u * 620; const a = (1 - u) * .5;
    ctx.strokeStyle = col(a); ctx.lineWidth = 3 * (1 - u) + 1; ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke(); }
  ctx.restore();
  ctx.restore();   // camera

  // drifting dust whose brightness follows energy
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R = mulberry(5);
  for (let i = 0; i < 80; i++) { const x = (R() * W + t * 12 * (R() + .3)) % W, y = (R() * H - t * 9) % H, yy = y < 0 ? y + H : y; ctx.fillStyle = col((.05 + .18 * rms) * (0.5 + 0.5 * Math.sin(t * 3 + i))); ctx.beginPath(); ctx.arc(x, yy, 1 + R() * 1.6, 0, TAU); ctx.fill(); } ctx.restore();

  // grain + vignette + fades
  const v = ctx.createRadialGradient(CX, CY, H * .42, CX, CY, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.62)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const f = 1 - env(t, 0, DURv, .4, .6); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
}

(async () => {
  const url = Q2.get('data') || 'frames.json';
  try { DATA = await (await fetch(url)).json(); FPS = DATA.fps; DURv = DATA.dur; BEATS = DATA.f.map((r, i) => r[1] ? i / FPS : -1).filter(x => x >= 0); } catch (e) { DATA = { f: [[0, 0]], fps: 30, bands: 16, dur: 5 }; }
  window.DUR = DURv; window.render = render; window.TEXTS = () => [];
  render(Q.get('t') ? +Q.get('t') : DURv / 2);
  window.READY = true;
})();
