'use strict';
// معمل دهن العود — Islamic Geometric (الزخرفة). An 8-fold girih star pattern draws itself in gold on deep
// teal, rings radiate outward, a central medallion opens and the brand rests inside. Canvas 2D, deterministic.

const DUR = 16, CX = 960, CY = 540;
const GOLD = '#d2a24a', GOLDB = '#eccb84', DEEP = '#0c1a1c', CREAM = '#f1e6cc';

function strokeGlow(path, w, col, p) { // reveal a path by dash, with glow
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(242,205,130,.45)'; ctx.shadowBlur = 8;
  const len = 4000; ctx.setLineDash([len, len]); ctx.lineDashOffset = len * (1 - clamp(p));
  ctx.stroke(path); ctx.restore();
}

// an 8-point star (girih) as a Path2D centred at cx,cy
function star(cx, cy, r, inner, rot) { const p = new Path2D(); for (let k = 0; k < 16; k++) { const a = rot + k * Math.PI / 8, rr = k % 2 ? r * inner : r; k ? p.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : p.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } p.closePath(); return p; }
function polyRing(cx, cy, r, n, rot) { const p = new Path2D(); for (let k = 0; k <= n; k++) { const a = rot + k * TAU / n; k ? p.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : p.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } return p; }

function render(t) {
  t = clamp(t, 0, DUR - 1e-4); TX = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = DEEP; ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(CX, CY, 40, CX, CY, H); g.addColorStop(0, 'rgba(40,60,56,.5)'); g.addColorStop(1, 'rgba(4,10,10,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  const spin = t * .05;
  // outer radiating rings of small stars (draw ring by ring with stagger)
  for (let ring = 3; ring >= 1; ring--) {
    const rr = 150 + ring * 150, n = 8 + ring * 4, rp = seg(t, 1 + (3 - ring) * .9, 4 + (3 - ring) * .9);
    if (rp <= 0) continue;
    for (let i = 0; i < n; i++) { const a = spin + i * TAU / n, x = CX + Math.cos(a) * rr, y = CY + Math.sin(a) * rr;
      const sp = clamp(rp * n - i * .3);
      strokeGlow(star(x, y, 46 - ring * 6, .45, a), 2, GOLD, sp);
    }
    strokeGlow(polyRing(CX, CY, rr, n, spin), 1.4, rgba(GOLD, .5), rp);
  }
  // central interlaced star medallion
  strokeGlow(star(CX, CY, 230, .42, spin), 3, GOLDB, seg(t, 0.3, 2.5));
  strokeGlow(star(CX, CY, 230, .42, spin + Math.PI / 8), 2.4, GOLD, seg(t, 0.8, 3));
  strokeGlow(polyRing(CX, CY, 150, 8, spin), 2, GOLD, seg(t, 2, 4));
  strokeGlow(polyRing(CX, CY, 110, 16, -spin), 1.6, rgba(GOLD, .7), seg(t, 2.6, 4.6));

  // medallion fill + brand (opens 6–9)
  const op = eo(seg(t, 6, 8.5));
  if (op > 0) {
    ctx.save(); ctx.globalAlpha = op;
    const disc = star(CX, CY, 150 * op, .5, spin); ctx.fillStyle = 'rgba(12,26,28,.85)'; ctx.fill(disc);
    strokeGlow(star(CX, CY, 150, .5, spin), 2, GOLDB, op);
    ctx.restore();
    const a = eo(seg(t, 7.5, 10)); ctx.save(); ctx.textAlign = 'center'; ctx.globalAlpha = a; ctx.shadowColor = 'rgba(242,205,130,.5)'; ctx.shadowBlur = 20;
    ctx.fillStyle = CREAM; ctx.font = '70px Aref'; ctx.fillText('معمل', CX, CY - 8); ctx.fillText('دهن العود', CX, CY + 66);
    reg('brand', 'معمل دهن العود', ctx, CX - 260, CY - 60, CX + 260, CY + 90);
    ctx.restore(); ctx.shadowBlur = 0;
  }
  // tagline below the pattern
  const ta = eo(seg(t, 10, 12.5)); if (ta > 0) { ctx.save(); ctx.textAlign = 'center'; ctx.globalAlpha = ta; ctx.fillStyle = GOLD; ctx.font = '36px Amiri'; ctx.shadowColor = 'rgba(242,205,130,.4)'; ctx.shadowBlur = 10; ctx.fillText('من الشجرة إلى التولة', CX, CY + 330); ctx.restore(); ctx.shadowBlur = 0; }

  // gold dust
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R = mulberry(5);
  for (let i = 0; i < 50; i++) { const x = (R() * W + t * 8) % W, y = (R() * H - t * 6) % H, yy = y < 0 ? y + H : y; ctx.fillStyle = `rgba(210,162,74,${(.06 + .08 * Math.sin(t * 2 + i)).toFixed(2)})`; ctx.beginPath(); ctx.arc(x, yy, 1 + R(), 0, TAU); ctx.fill(); } ctx.restore();

  const v = ctx.createRadialGradient(CX, CY, H * .42, CX, CY, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const f = 1 - env(t, 0, DUR, .5, 1.0); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
}

(async () => {
  await Promise.all(['70px Aref', '36px Amiri'].map(f => document.fonts.load(f, 'معمل دهن العود الشجرة'))).catch(() => {});
  window.DUR = DUR; window.render = render;
  window.TEXTS = t => { render(t); return TX.map(o => ({ ...o })); };
  render(Q.get('t') ? +Q.get('t') : 10);
  window.READY = true;
})();
