'use strict';
// معمل دهن العود — Gold Flow Field. A generative particle film: ~1900 motes flow along a curl field in
// golden streams, then are drawn to the outline of a tola, hold the shape glowing, and the brand fades in.
// render(t) is deterministic via a small sim cache (reset+resim on a backward/far jump; else step forward).

const DUR = 18, CX = 960, CY = 540, NP = 1900, DT = 1 / 30;

// ---- target: points sampled on a tola silhouette (outline + sparse fill)
const TARGET = (() => {
  const pts = [], bw = 150, bh = 300, ny = CY - 150;
  const o = new Path2D();
  o.moveTo(CX - 26, ny); o.lineTo(CX - 26, ny + 40);
  o.bezierCurveTo(CX - bw * .5, ny + 96, CX - bw * .52, ny + 160, CX - bw * .5, ny + 220);
  o.bezierCurveTo(CX - bw * .5, CY + 190, CX, CY + 210, CX, CY + 210);
  o.bezierCurveTo(CX, CY + 210, CX + bw * .5, CY + 190, CX + bw * .5, ny + 220);
  o.bezierCurveTo(CX + bw * .52, ny + 160, CX + bw * .5, ny + 96, CX + 26, ny + 40);
  o.lineTo(CX + 26, ny); o.closePath();
  // stroke-sample via a hidden canvas + isPointInStroke/Path
  const c = cnv(W, H), g = c.getContext('2d'); const R = mulberry(7);
  // fill points
  for (let i = 0; i < NP * 0.72; i++) { let x, y, tries = 0; do { x = CX - bw; y = ny - 60; x = CX - bw * .6 + R() * bw * 1.2; y = ny + R() * (CY + 210 - ny); tries++; } while (!g.isPointInPath(o, x, y) && tries < 40); pts.push([x, y]); }
  // outline points
  g.lineWidth = 6; for (let i = 0; i < NP; i++) { const a = R() * TAU, rr = 320; const x = CX + Math.cos(a) * rr, y = CY + 30 + Math.sin(a) * rr; }
  // cap + stopper target points
  for (let i = 0; i < NP * 0.1; i++) { pts.push([CX + (R() - .5) * 60, ny - 40 - R() * 70]); }
  while (pts.length < NP) { const a = R() * TAU; pts.push([CX + Math.cos(a) * (bw * .5), ny + R() * (CY + 210 - ny)]); }
  return pts.slice(0, NP);
})();

// ---- particle state (sim cache)
let P = null, lastT = -1;
function reset() {
  const R = mulberry(23); P = [];
  for (let i = 0; i < NP; i++) P.push({ x: R() * W, y: R() * H, px: 0, py: 0, hue: .85 + R() * .3, sz: .7 + R() * 1.7, ti: i, j: R() });
  for (const p of P) { p.px = p.x; p.py = p.y; }
  lastT = 0;
}
function field(x, y, t) { // curl-ish angle from value noise
  const n = fbm(x * .0016 + t * .05, y * .0016 - t * .03, 3);
  return n * TAU * 2.2 + Math.sin(y * .003 + t) * .6;
}
function step(t) {
  const gather = clamp((t - 5.5) / 3.5);          // 0 free flow → 1 pull to target
  for (const p of P) {
    p.px = p.x; p.py = p.y;
    const a = field(p.x, p.y, t), sp = 2.4 * (1 - .5 * gather);
    let vx = Math.cos(a) * sp, vy = Math.sin(a) * sp;
    if (gather > 0) { const T = TARGET[p.ti]; vx = lerp(vx, (T[0] - p.x) * .14, gather); vy = lerp(vy, (T[1] - p.y) * .14, gather); }
    p.x += vx; p.y += vy;
    if (gather < .3) { // wrap in free-flow
      if (p.x < -20) p.x += W + 40; if (p.x > W + 20) p.x -= W + 40; if (p.y < -20) p.y += H + 40; if (p.y > H + 20) p.y -= H + 40;
      p.px = p.x - vx; p.py = p.y - vy;
    }
  }
}
function sim(t) {
  if (!P || t < lastT - 1e-6 || t > lastT + 0.5) reset();
  let guard = 0; while (lastT < t - 1e-6 && guard++ < 2000) { lastT = Math.min(t, lastT + DT); step(lastT); }
}

function render(t) {
  t = clamp(t, 0, DUR - 1e-4); TX = [];
  sim(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // deep warm-black with a soft amber core
  ctx.fillStyle = '#070503'; ctx.fillRect(0, 0, W, H);
  let rg = ctx.createRadialGradient(CX, CY + 20, 40, CX, CY, H); rg.addColorStop(0, `rgba(90,60,26,${.22 + .3 * ss(seg(t, 6, 12))})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  // particles as glowing streaks (prev→cur), additive
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const glow = ss(seg(t, 8.5, 12));
  for (const p of P) {
    const br = .5 + .5 * Math.sin(t * 2 + p.j * TAU);
    const g1 = 170 + 70 * p.hue, g2 = 120 + 70 * p.hue;
    ctx.strokeStyle = `rgba(${Math.min(255,(230*p.hue)|0)+20},${(170*p.hue)|0+30},${(70*p.hue)|0},${(.5*br).toFixed(3)})`;
    ctx.lineWidth = p.sz * (1 + glow); ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
    if (glow > 0) { ctx.fillStyle = `rgba(255,230,160,${(.25*glow*br).toFixed(3)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.sz * 1.6, 0, TAU); ctx.fill(); }
  }
  ctx.globalCompositeOperation = 'source-over';
  // when gathered, a soft gold bloom behind the tola
  if (glow > 0) { rg = ctx.createRadialGradient(CX, CY + 30, 20, CX, CY + 30, 340); rg.addColorStop(0, `rgba(240,200,120,${.14 * glow})`); rg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  // brand
  const a = eo(seg(t, 12.5, 15)); if (a > 0) {
    ctx.save(); ctx.textAlign = 'center'; ctx.globalAlpha = a; ctx.shadowColor = 'rgba(242,205,130,.6)'; ctx.shadowBlur = 26;
    ctx.fillStyle = '#efe3c7'; ctx.font = '96px Aref'; ctx.fillText('معمل دهن العود', CX, CY + 410);
    reg('brand', 'معمل دهن العود', ctx, CX - 400, CY + 350, CX + 400, CY + 440);
    const a2 = eo(seg(t, 13.6, 16)); ctx.globalAlpha = a2; ctx.shadowBlur = 10; ctx.fillStyle = '#d2a24a'; ctx.font = '38px Amiri'; ctx.fillText('دهن عود · عنبر · مسك', CX, CY + 466);
    ctx.restore(); ctx.shadowBlur = 0;
  }
  // grain + vignette + fades
  const v = ctx.createRadialGradient(W / 2, H * .46, H * .4, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const f = 1 - env(t, 0, DUR, .5, .9); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
}

(async () => {
  await Promise.all(['96px Aref', '38px Amiri'].map(f => document.fonts.load(f, 'معمل دهن العود عنبر مسك'))).catch(() => {});
  window.DUR = DUR; window.render = render;
  window.TEXTS = t => { render(t); return TX.map(o => ({ ...o })); };
  render(Q.get('t') ? +Q.get('t') : 14);
  window.READY = true;
})();
