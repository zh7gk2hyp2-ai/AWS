'use strict';
// معمل دهن العود — Living Calligraphy. The brand is written before you: a glowing gold nib traces the line
// right-to-left, ink blooms and settles into warm gold on cream, a swash flourish, a small tola seal.

const DUR = 15, CX = 960, CY = 540;
let GR;
function grain(){ if(GR) return GR; const s=200,c=cnv(s,s),g=c.getContext('2d'),im=g.createImageData(s,s),d=im.data,R=mulberry(4);
  for(let i=0;i<s*s;i++){const v=R()<.5?120:150; d[i*4]=d[i*4+1]=d[i*4+2]=v; d[i*4+3]=12;} g.putImageData(im,0,0); return GR=c; }

// write text with a right-to-left "pen" reveal: clip to x > edge(p), feather the edge, glow a nib on the baseline
function penWrite(text, x, y, size, font, col, p, baseY) {
  ctx.save(); ctx.textAlign = 'center'; ctx.font = `${size}px ${font}`;
  const m = ctx.measureText(text), w = m.width, left = x - w / 2, right = x + w / 2;
  const edge = lerp(right + 30, left - 30, eo(p));         // sweeps right→left
  // ink bleed shadow
  ctx.save(); ctx.beginPath(); ctx.rect(edge, y - size, right - edge + 30, size * 1.8); ctx.clip();
  ctx.fillStyle = 'rgba(70,40,12,.35)'; ctx.font = `${size}px ${font}`; ctx.fillText(text, x + 2, y + 3);
  // the gold letters
  ctx.shadowColor = 'rgba(242,205,130,.5)'; ctx.shadowBlur = 16; ctx.fillStyle = col; ctx.fillText(text, x, y);
  ctx.restore();
  // the nib: a bright bead on the baseline at the writing edge
  if (p > 0 && p < 1) { const nx = clamp(edge, left, right), ny = baseY ?? y;
    ctx.globalCompositeOperation = 'lighter';
    const rg = ctx.createRadialGradient(nx, ny, 0, nx, ny, 26); rg.addColorStop(0, 'rgba(255,240,190,.95)'); rg.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(nx, ny, 26, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff6e0'; ctx.beginPath(); ctx.arc(nx, ny, 3.2, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
  return { left, right, w };
}

// a drawn swash flourish under the title (a tapering gold stroke revealed along its length)
function swash(y, p) {
  if (p <= 0) return; const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60, x = lerp(CX + 300, CX - 300, u); const yy = y + Math.sin(u * Math.PI) * -26 + Math.sin(u * Math.PI * 3) * 8; pts.push([x, yy]); }
  const n = Math.floor(pts.length * eo(p));
  ctx.save(); ctx.strokeStyle = '#d2a24a'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(242,205,130,.5)'; ctx.shadowBlur = 10;
  for (let i = 1; i < n; i++) { const u = i / 60; ctx.lineWidth = 2 + 5 * Math.sin(u * Math.PI); ctx.beginPath(); ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); }
  // end bead
  if (n > 1 && p < 1) { ctx.fillStyle = '#fff6e0'; ctx.beginPath(); ctx.arc(pts[n - 1][0], pts[n - 1][1], 3, 0, TAU); ctx.fill(); }
  ctx.restore();
}

// a small tola seal that stamps in at the end
function seal(cx, cy, app) {
  if (app <= 0) return; const k = eo(app), s = .7 + .3 * back(clamp(app * 1.3), 2.2);
  ctx.save(); ctx.globalAlpha = k; ctx.translate(cx, cy); ctx.scale(s, s);
  const disc = new Path2D(); disc.arc(0, 0, 54, 0, TAU);
  ctx.fillStyle = '#c23c22'; ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 10; ctx.fill(disc); ctx.shadowBlur = 0;
  ctx.strokeStyle = '#efe3c7'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 46, 0, TAU); ctx.stroke();
  // a tiny tola glyph
  ctx.fillStyle = '#efe3c7'; const t = new Path2D(); t.moveTo(-9, -22); t.lineTo(-9, -14); t.quadraticCurveTo(-18, -4, -16, 10); t.quadraticCurveTo(-14, 26, 0, 26); t.quadraticCurveTo(14, 26, 16, 10); t.quadraticCurveTo(18, -4, 9, -14); t.lineTo(9, -22); t.closePath(); ctx.fill(t);
  ctx.fillStyle = '#d2a24a'; ctx.fillRect(-7, -30, 14, 10);
  ctx.restore();
}

function render(t) {
  t = clamp(t, 0, DUR - 1e-4); TX = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // warm cream parchment with a vignette toward sepia
  ctx.fillStyle = '#efe4cb'; ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(CX, CY * .9, H * .2, CX, CY, H); g.addColorStop(0, 'rgba(255,250,235,.6)'); g.addColorStop(1, 'rgba(150,110,60,.28)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // faint drifting gold dust
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R = mulberry(5);
  for (let i = 0; i < 60; i++) { const x = (R() * W + t * 14 * (R() + .3)) % W, y = (R() * H - t * 10) % H, yy = y < 0 ? y + H : y; ctx.fillStyle = `rgba(210,162,74,${(.1 + .1 * Math.sin(t * 2 + i)).toFixed(2)})`; ctx.beginPath(); ctx.arc(x, yy, 1 + R() * 1.4, 0, TAU); ctx.fill(); } ctx.restore();

  // 1) the title is written (1–6)
  penWrite('معمل دهن العود', CX, CY - 20, 120, 'Aref', '#b4823a', seg(t, 1, 6), CY - 48);
  // 2) swash under it (5.5–7.5)
  swash(CY + 70, seg(t, 5.5, 7.8));
  // 3) tagline writes on (7.5–11)
  penWrite('من الشجرة إلى التولة', CX, CY + 150, 48, 'Amiri', '#8a5a2a', seg(t, 7.5, 11), CY + 134);
  // 4) seal stamps (10.5–12)
  seal(CX, CY + 280, seg(t, 10.8, 12.2));

  // grain + fades
  ctx.save(); ctx.globalAlpha = .6; ctx.fillStyle = ctx.createPattern(grain(), 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H * .44, H * .42, W / 2, H / 2, H); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(70,45,18,.3)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const f = 1 - env(t, 0, DUR, .5, .9); if (f > 0) { ctx.fillStyle = `rgba(239,228,203,${f})`; ctx.fillRect(0, 0, W, H); }
  reg('brand', 'معمل دهن العود', ctx, CX - 400, CY - 90, CX + 400, CY + 10);
}

(async () => {
  await Promise.all(['120px Aref', '48px Amiri'].map(f => document.fonts.load(f, 'معمل دهن العود الشجرة التولة'))).catch(() => {});
  window.DUR = DUR; window.render = render;
  window.TEXTS = t => { render(t); return TX.map(o => ({ ...o })); };
  render(Q.get('t') ? +Q.get('t') : 9);
  window.READY = true;
})();
