'use strict';
// معمل دهن العود — Modern Luxe Noir. A dark perfume film: gold dust and oud smoke in near-black,
// a tola drawn in warm gold light, a slow reveal to the brand. Canvas 2D, deterministic render(t).

const DUR = 22;
const BG = '#070504', GOLD = '#d2a24a', GOLDB = '#f1cd84', AMBER = '#caa05a', CREAM = '#efe3c7', OIL = '#2a1206';
const CX = 960, CY = 540;
let GR;   // grain texture

// gold dust: slow-drifting motes with parallax and twinkle
const DUST = [];
(function () { const R = mulberry(41); for (let i = 0; i < 150; i++) DUST.push({ x: R() * W, y: R() * H, z: .3 + R() * .9, r: .6 + R() * 2.4, ph: R() * TAU, sp: .08 + R() * .22, dx: (R() - .5) * .3 }); })();

function grain() { if (GR) return GR; const s = 256, c = cnv(s, s), g = c.getContext('2d'), im = g.createImageData(s, s), d = im.data, R = mulberry(9);
  for (let i = 0; i < s * s; i++) { const v = R() < .5 ? 118 : 138; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 26; } g.putImageData(im, 0, 0); return GR = c; }

function bg(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  // warm key glow upper-right, growing
  const gw = .25 + .5 * ss(seg(t, 0, 6));
  let rg = ctx.createRadialGradient(W * .72, H * .3, 40, W * .72, H * .3, H * 1.3);
  rg.addColorStop(0, `rgba(150,105,48,${.5 * gw})`); rg.addColorStop(.4, `rgba(80,52,22,${.22 * gw})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  // deep floor reflection tint
  rg = ctx.createLinearGradient(0, H * .62, 0, H); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(40,24,8,.3)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
}

function smoke(t) {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 5; i++) { const ph = i * 1.7, y = H * .9 - ((t * 18 + i * 180) % (H * 1.2)), x = CX + Math.sin(t * .4 + ph) * 220 + (i - 2) * 120;
    const a = .05 * ss(seg(t, 2, 7)) * (1 - Math.abs((y - CY) / (H * .7)));
    if (a <= 0) continue; const rg = ctx.createRadialGradient(x, y, 0, x, y, 260); rg.addColorStop(0, `rgba(170,120,60,${a})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(x, y, 200, 260, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}

function dust(t, focus) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const p of DUST) {
    const y = (p.y - t * p.sp * 40) % (H + 40); const yy = y < 0 ? y + H + 40 : y;
    const x = p.x + Math.sin(t * .5 + p.ph) * 18 * p.z + p.dx * t * 20;
    const tw = .4 + .6 * (0.5 + 0.5 * Math.sin(t * 2 + p.ph * 3));
    let a = .5 * p.z * tw;
    if (focus) { const d = Math.hypot(x - CX, yy - CY); a *= clamp(1.2 - d / 500) + .3; }   // gather near the tola
    ctx.fillStyle = `rgba(${242},${205},${132},${a.toFixed(3)})`;
    ctx.beginPath(); ctx.arc(((x % W) + W) % W, yy, p.r * p.z, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// an elegant tola, drawn in warm gold line with a glow; `form` 0→1 draws it on, `lit` warms it
function tola(t, form, lit) {
  const s = 1;
  const outline = new Path2D();
  const bw = 150, ny = CY - 150;
  outline.moveTo(CX - 26, ny);
  outline.lineTo(CX - 26, ny + 40);
  outline.bezierCurveTo(CX - bw * .5, ny + 96, CX - bw * .52, ny + 160, CX - bw * .5, ny + 220);
  outline.bezierCurveTo(CX - bw * .5, CY + 190, CX, CY + 210, CX, CY + 210);
  outline.bezierCurveTo(CX, CY + 210, CX + bw * .5, CY + 190, CX + bw * .5, ny + 220);
  outline.bezierCurveTo(CX + bw * .52, ny + 160, CX + bw * .5, ny + 96, CX + 26, ny + 40);
  outline.lineTo(CX + 26, ny); outline.closePath();

  ctx.save();
  // draw-on: reveal bottom-up
  if (form < 1) { ctx.beginPath(); ctx.rect(0, CY + 220 - (CY + 220 - (ny - 120)) * eo(form), W, H); ctx.clip(); }
  // inner oil fill, warming when lit
  ctx.save(); ctx.clip(outline);
  let og = ctx.createLinearGradient(0, ny, 0, CY + 210); og.addColorStop(0, `rgba(60,28,12,${.5})`); og.addColorStop(1, mixHex(OIL, '#7a3a14', .2 + .6 * lit));
  ctx.fillStyle = og; ctx.fillRect(CX - bw, ny - 60, bw * 2, CY + 300);
  // oil pool
  const oil = new Path2D(); oil.moveTo(CX - bw * .44, CY + 60); oil.bezierCurveTo(CX, CY + 80, CX, CY + 80, CX + bw * .44, CY + 60); oil.bezierCurveTo(CX + bw * .5, CY + 170, CX, CY + 195, CX, CY + 195); oil.bezierCurveTo(CX, CY + 195, CX - bw * .5, CY + 170, CX - bw * .44, CY + 60); oil.closePath();
  ctx.fillStyle = mixHex('#1a0a04', '#9a4a16', .15 + .5 * lit); ctx.fill(oil);
  // specular streak
  ctx.globalAlpha = .5 + .4 * lit; ctx.strokeStyle = `rgba(255,236,190,${.5})`; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(CX - 40, ny + 90); ctx.quadraticCurveTo(CX - 54, CY, CX - 38, CY + 120); ctx.stroke();
  ctx.restore();
  // gold outline with glow
  ctx.shadowColor = `rgba(242,205,130,${.5 + .5 * lit})`; ctx.shadowBlur = 16 + 26 * lit;
  ctx.strokeStyle = mixHex(GOLD, GOLDB, lit); ctx.lineWidth = 3.2; ctx.lineJoin = 'round'; ctx.stroke(outline);
  ctx.shadowBlur = 0;
  // neck + stopper
  ctx.strokeStyle = mixHex(GOLD, GOLDB, lit); ctx.lineWidth = 3;
  ctx.strokeRect(CX - 26, ny - 40, 52, 40);
  const cap = new Path2D(); cap.moveTo(CX - 34, ny - 38); cap.lineTo(CX - 28, ny - 92); cap.quadraticCurveTo(CX, ny - 110, CX + 28, ny - 92); cap.lineTo(CX + 34, ny - 38); cap.closePath();
  ctx.shadowColor = `rgba(242,205,130,${.6})`; ctx.shadowBlur = 14 + 20 * lit;
  ctx.fillStyle = `rgba(210,162,74,${.18 + .3 * lit})`; ctx.fill(cap); ctx.stroke(cap);
  ctx.beginPath(); ctx.arc(CX, ny - 110, 9, 0, TAU); ctx.fillStyle = mixHex(GOLD, GOLDB, lit); ctx.fill(); ctx.shadowBlur = 0;
  ctx.restore();

  // reflection on the floor
  ctx.save(); ctx.globalAlpha = .18 * form; ctx.translate(0, 2 * (CY + 210)); ctx.scale(1, -1);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.stroke(outline); ctx.restore();
}

// a warm light band sweeping across at the reveal
function sweep(t, a0, a1) { const p = seg(t, a0, a1); if (p <= 0 || p >= 1) return;
  const x = lerp(-400, W + 400, eio(p)); ctx.save(); ctx.globalCompositeOperation = 'screen';
  const g = ctx.createLinearGradient(x - 300, 0, x + 300, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(240,205,130,.14)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }

// drifting ingredient words in the opening
const WORDS = [['عُود', .4], ['عَنبر', 1.4], ['مِسك', 2.4], ['وَرد', 3.4]];
function words(t) { ctx.save(); ctx.textAlign = 'center'; ctx.font = '52px Aref';
  for (const [w, t0] of WORDS) { const a = env(t, t0, t0 + 2.4, .5, .8); if (a <= 0) continue; const i = WORDS.findIndex(x => x[0] === w);
    const x = CX + (i - 1.5) * 300 + Math.sin(t + i) * 10, y = CY - 40 - (t - t0) * 26;
    ctx.globalAlpha = a; ctx.shadowColor = 'rgba(242,205,130,.6)'; ctx.shadowBlur = 18; ctx.fillStyle = GOLD; ctx.fillText(w, x, y); }
  ctx.restore(); ctx.shadowBlur = 0; }

function brand(t) { const a = eo(seg(t, 15, 18)); if (a <= 0) return; const rise = (1 - a) * 24;
  ctx.save(); ctx.textAlign = 'center';
  ctx.globalAlpha = a; ctx.shadowColor = 'rgba(242,205,130,.5)'; ctx.shadowBlur = 24;
  ctx.fillStyle = CREAM; ctx.font = '104px Aref'; ctx.fillText('معمل دهن العود', CX, CY + 110 + rise);
  reg('brand', 'معمل دهن العود', ctx, CX - 400, CY + 50, CX + 400, CY + 150);
  ctx.shadowBlur = 10; const a2 = eo(seg(t, 16.4, 19));
  ctx.globalAlpha = a2; ctx.fillStyle = GOLD; ctx.font = '40px Amiri'; ctx.fillText('دهن عود · عنبر · مسك · ورد', CX, CY + 176 + (1 - a2) * 16);
  // hairline rule
  ctx.globalAlpha = a2 * .7; ctx.strokeStyle = rgba(GOLD, .6); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(CX - 180, CY + 196); ctx.lineTo(CX + 180, CY + 196); ctx.stroke();
  ctx.restore(); ctx.shadowBlur = 0; }

function render(t) {
  t = clamp(t, 0, DUR - 1e-4); TX = [];
  // slow push-in
  const z = 1 + .05 * eio(seg(t, 0, DUR));
  bg(t);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(CX, CY); ctx.scale(z, z); ctx.translate(-CX, -CY);
  smoke(t);
  const form = ss(seg(t, 4, 9.5)), lit = ss(seg(t, 10, 14));
  if (t < 5) words(t);
  if (t >= 4) tola(t, form, lit);
  dust(t, t > 4);
  sweep(t, 10.5, 13.5);
  ctx.restore();
  brand(t);
  // grain + vignette
  ctx.save(); ctx.globalAlpha = .5; ctx.fillStyle = ctx.createPattern(grain(), 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
  const v = ctx.createRadialGradient(W * .5, H * .46, H * .35, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.62)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  // fade in/out
  const f = 1 - env(t, 0, DUR, .6, 1.0); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
}

(async () => {
  await Promise.all(['104px Aref', '52px Aref', '40px Amiri'].map(f => document.fonts.load(f, 'معمل دهن العود عنبر مسك'))).catch(() => {});
  window.DUR = DUR; window.render = render;
  window.TEXTS = t => { render(t); return TX.map(o => ({ ...o })); };
  render(Q.get('t') ? +Q.get('t') : 17);
  window.READY = true;
})();
