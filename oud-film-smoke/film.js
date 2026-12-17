'use strict';
// معمل دهن العود — Incense (البخور). A brass censer glows with embers; oud smoke rises in warm turbulent
// plumes through a shaft of light; gold sparks float up; the brand settles in the haze. Canvas 2D, deterministic.

const DUR = 17, CX = 960, FLOOR = 900;
// smoke puffs: each rises from the censer with noise sway, growing and fading
const PUFFS = [];
(function () { const R = mulberry(31); for (let i = 0; i < 230; i++) PUFFS.push({ seed: R() * 1000, x0: (R() - .5) * 70, life: 3 + R() * 3.5, t0: -R() * 6, r0: 14 + R() * 26, sway: .6 + R() * 1.2, hue: R() }); })();
const SPARKS = [];
(function () { const R = mulberry(7); for (let i = 0; i < 60; i++) SPARKS.push({ x0: (R() - .5) * 90, sp: 40 + R() * 70, t0: -R() * 5, sway: R() * TAU, r: .8 + R() * 1.6 }); })();

function render(t) {
  t = clamp(t, 0, DUR - 1e-4); TX = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0a0705'; ctx.fillRect(0, 0, W, H);
  // warm glow from the censer
  let g = ctx.createRadialGradient(CX, FLOOR - 20, 20, CX, FLOOR - 20, 700); g.addColorStop(0, 'rgba(150,80,30,.5)'); g.addColorStop(.4, 'rgba(90,48,18,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // a soft shaft of light from upper right
  ctx.save(); ctx.globalCompositeOperation = 'screen'; g = ctx.createLinearGradient(CX + 260, 0, CX - 60, FLOOR); g.addColorStop(0, 'rgba(230,180,110,.07)'); g.addColorStop(1, 'rgba(230,180,110,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(CX + 120, 0); ctx.lineTo(CX + 420, 0); ctx.lineTo(CX + 120, FLOOR); ctx.lineTo(CX - 60, FLOOR); ctx.closePath(); ctx.fill(); ctx.restore();

  // smoke plumes (behind text), additive-ish via soft warm puffs
  ctx.save();
  for (const p of PUFFS) {
    const age = ((t - p.t0) % (p.life + 2)); if (age < 0 || age > p.life) continue;
    const u = age / p.life;                       // 0 at censer → 1 fading at top
    const rise = u * (FLOOR - 160);
    const sx = CX + p.x0 + Math.sin(age * p.sway + p.seed) * (30 + u * 150) + (fbm(p.seed, age * .3, 3) - .5) * 120;
    const y = FLOOR - 40 - rise;
    const r = p.r0 * (1 + u * 3.2);
    const a = Math.sin(u * Math.PI) * .12 * (1 - .4 * p.hue);
    const grd = ctx.createRadialGradient(sx, y, 0, sx, y, r);
    grd.addColorStop(0, `rgba(${180 + 40 * p.hue},${140},${90},${a})`); grd.addColorStop(1, 'rgba(60,40,24,0)');
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(sx, y, r, 0, TAU); ctx.fill();
  }
  ctx.restore();

  // the censer (مبخرة): a brass bowl with a pierced lid, embers glowing
  ctx.save(); ctx.translate(CX, FLOOR);
  // bowl
  const bowl = new Path2D(); bowl.moveTo(-120, -10); bowl.quadraticCurveTo(-130, 70, -70, 96); bowl.quadraticCurveTo(0, 116, 70, 96); bowl.quadraticCurveTo(130, 70, 120, -10); bowl.closePath();
  ctx.fillStyle = '#6a4a1e'; ctx.fill(bowl);
  let bg = ctx.createLinearGradient(-120, 0, 120, 0); bg.addColorStop(0, '#3a2810'); bg.addColorStop(.5, '#caa24a'); bg.addColorStop(1, '#3a2810');
  ctx.fillStyle = bg; ctx.globalAlpha = .7; ctx.fill(bowl); ctx.globalAlpha = 1;
  ctx.strokeStyle = '#d8b25a'; ctx.lineWidth = 3; ctx.stroke(bowl);
  // rim
  ctx.fillStyle = '#e0bd6a'; ctx.beginPath(); ctx.ellipse(0, -10, 122, 20, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#4a3214'; ctx.beginPath(); ctx.ellipse(0, -10, 100, 14, 0, 0, TAU); ctx.fill();
  // embers (pulsing)
  ctx.globalCompositeOperation = 'lighter'; const R = mulberry(3);
  for (let i = 0; i < 16; i++) { const a = R() * TAU, rr = R() * 80, ex = Math.cos(a) * rr, ey = -12 + Math.sin(a) * 10; const gl = .4 + .6 * (0.5 + 0.5 * Math.sin(t * 4 + i)); const rg = ctx.createRadialGradient(ex, ey, 0, ex, ey, 20); rg.addColorStop(0, `rgba(255,${120 + 80 * gl},40,${.8 * gl})`); rg.addColorStop(1, 'rgba(200,60,10,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(ex, ey, 20, 0, TAU); ctx.fill(); }
  ctx.restore();

  // gold sparks rising
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const s of SPARKS) { const age = ((t - s.t0) % 6); if (age < 0) continue; const y = FLOOR - 30 - age * s.sp; if (y < 40) continue; const x = CX + s.x0 + Math.sin(age * 1.5 + s.sway) * 40; const a = clamp(1 - age / 5) * (.5 + .5 * Math.sin(t * 6 + s.sway)); ctx.fillStyle = `rgba(255,210,130,${a.toFixed(2)})`; ctx.beginPath(); ctx.arc(x, y, s.r, 0, TAU); ctx.fill(); }
  ctx.restore();

  // brand in the haze (upper third)
  const a = eo(seg(t, 8, 11)); if (a > 0) {
    ctx.save(); ctx.textAlign = 'center'; ctx.globalAlpha = a; ctx.shadowColor = 'rgba(242,205,130,.5)'; ctx.shadowBlur = 24;
    ctx.fillStyle = '#efe3c7'; ctx.font = '96px Aref'; ctx.fillText('معمل دهن العود', CX, 300);
    reg('brand', 'معمل دهن العود', ctx, CX - 400, 250, CX + 400, 330);
    const a2 = eo(seg(t, 9.4, 12)); ctx.globalAlpha = a2; ctx.shadowBlur = 10; ctx.fillStyle = '#d2a24a'; ctx.font = '38px Amiri'; ctx.fillText('بخور ودهن العود الأصيل', CX, 356);
    ctx.restore(); ctx.shadowBlur = 0;
  }
  // vignette + fades
  const v = ctx.createRadialGradient(CX, H * .5, H * .4, CX, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const f = 1 - env(t, 0, DUR, .5, 1.0); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
}

(async () => {
  await Promise.all(['96px Aref', '38px Amiri'].map(f => document.fonts.load(f, 'معمل دهن العود بخور'))).catch(() => {});
  window.DUR = DUR; window.render = render;
  window.TEXTS = t => { render(t); return TX.map(o => ({ ...o })); };
  render(Q.get('t') ? +Q.get('t') : 11);
  window.READY = true;
})();
