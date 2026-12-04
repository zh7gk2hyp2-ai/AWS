'use strict';
// Directed photo-film. Eight cinematic stills, edited to the oud track: Ken-Burns on every shot, cuts snapped to
// the beat grid, crossfades, a warm grade, film grain, vignette, and a light-leak on each cut. render(t) is
// deterministic — it reads frames.json (beats) and the loaded images.

const ORDER = [1, 3, 4, 7, 2, 5, 6, 8];   // journey arc: establish → town → lantern → oud → walker → caravan → night → dawn
const KEN = [[1.0, 1.12, 0, 0], [1.12, 1.0, .03, 0], [1.0, 1.1, -.03, .02], [1.08, 1.0, 0, -.02], [1.0, 1.14, .02, 0], [1.1, 1.0, 0, 0], [1.0, 1.12, -.02, .02], [1.12, 1.0, .02, -.01]];
const XF = 0.7;
let IMG = [], DATA = null, FPS = 30, DURv = 40, CUTS = [];
const Q2 = new URLSearchParams(location.search);

function grain() { if (grain._c) return grain._c; const s = 220, c = cnv(s, s), g = c.getContext('2d'), im = g.createImageData(s, s), d = im.data, R = mulberry(4); for (let i = 0; i < s * s; i++) { const v = R() < .5 ? 118 : 150; d[i*4]=d[i*4+1]=d[i*4+2]=v; d[i*4+3]=16; } g.putImageData(im, 0, 0); return grain._c = c; }

// draw one image covering the frame with a Ken-Burns transform at local progress u (0..1)
function drawShot(idx, u, alpha) {
  const im = IMG[idx]; if (!im || !im.complete || !im.naturalWidth) return;
  const k = KEN[idx % KEN.length], z = lerp(k[0], k[1], eio(u)), px = k[2] * u * W, py = k[3] * u * H;
  const iw = im.naturalWidth, ih = im.naturalHeight, scale = Math.max(W / iw, H / ih) * z;
  const w = iw * scale, h = ih * scale, x = (W - w) / 2 + px, y = (H - h) / 2 + py;
  ctx.globalAlpha = alpha; ctx.drawImage(im, x, y, w, h); ctx.globalAlpha = 1;
}

function render(t) {
  t = clamp(t, 0, DURv - 1e-4); TX = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  // which shot
  let si = 0; for (let i = 0; i < CUTS.length - 1; i++) if (t >= CUTS[i]) si = i;
  const s0 = CUTS[si], s1 = CUTS[si + 1], dur = s1 - s0, u = clamp((t - s0) / dur);
  drawShot(ORDER[si] - 1, u, 1);
  // crossfade into next shot in the last XF seconds
  if (si < CUTS.length - 2 && t > s1 - XF) { const a = eo(seg(t, s1 - XF, s1)); drawShot(ORDER[si + 1] - 1, (t - s1) / (CUTS[si + 2] - s1 || dur) + 0, a); }

  // ---- grade: warm filmic look
  ctx.save();
  // lift/warm via overlay gradient
  let g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,210,150,.10)'); g.addColorStop(.5, 'rgba(255,170,90,.04)'); g.addColorStop(1, 'rgba(20,10,40,.14)');
  ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255,238,210,.06)'; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  // light-leak flash right after each cut (first 0.35s of a shot)
  const la = clamp(1 - (t - s0) / 0.35);
  if (la > 0 && si > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const lg = ctx.createRadialGradient(W * .8, H * .2, 0, W * .8, H * .2, W); lg.addColorStop(0, `rgba(255,200,130,${.22 * la})`); lg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  // grain + vignette + letterbox + fades
  ctx.save(); ctx.globalAlpha = .5; ctx.fillStyle = ctx.createPattern(grain(), 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
  const v = ctx.createRadialGradient(W/2, H/2, H*.5, W/2, H/2, H*1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 54); ctx.fillRect(0, H - 54, W, 54);   // cinematic bars
  const f = 1 - env(t, 0, DURv, .6, .9); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
}

(async () => {
  try { DATA = await (await fetch('frames.json')).json(); FPS = DATA.fps; DURv = DATA.dur; } catch (e) {}
  // 8 shot boundaries over the track, each snapped to the nearest beat
  const beats = DATA ? DATA.f.map((r, i) => r[1] ? i / FPS : -1).filter(x => x > 0) : [];
  const n = ORDER.length; CUTS = [0];
  for (let i = 1; i < n; i++) { const target = DURv * i / n; let best = target, bd = 9; for (const b of beats) { const d = Math.abs(b - target); if (d < bd && b > CUTS[i-1] + 2) { bd = d; best = b; } } CUTS.push(best); }
  CUTS.push(DURv);
  IMG = ORDER.map(() => null);
  await Promise.all(ORDER.map((s, i) => new Promise(res => { const im = new Image(); im.onload = im.onerror = () => res(); im.src = `img/shot${s}.png`; IMG[i] = im; })));
  window.DUR = DURv; window.render = render; window.TEXTS = () => [];
  render(Q.get('t') ? +Q.get('t') : 6);
  window.READY = true;
})();
