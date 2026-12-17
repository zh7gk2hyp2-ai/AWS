'use strict';
// معمل دهن العود — Papercut (ورق مقصوص). Layered cut-paper shadow-box: warm hills, an oud tree, a tola,
// each layer a flat shape with a soft drop shadow. Pieces slide into place, then the brand on a paper band.

const DUR = 20, CX = 960, CY = 540;
// warm cut-paper palette
const KRAFT = '#e7dbc1', SAGE = '#9fae86', TERRA = '#c66a3e', OLIVE = '#5f6d3c', DEEP = '#3c4a2c',
  GOLD = '#d8a94b', GOLDD = '#b2863200'.slice(0,7), CREAM = '#f3ead3', PVERM = '#c7452b', PVERMD = '#8f2c18',
  BROWN = '#7a4a28', BROWND = '#543115', PINK = '#2c1d10';
let GR;
function grain(){ if(GR) return GR; const s=200,c=cnv(s,s),g=c.getContext('2d'),im=g.createImageData(s,s),d=im.data,R=mulberry(3);
  for(let i=0;i<s*s;i++){const v=R()<.5?120:150; d[i*4]=d[i*4+1]=d[i*4+2]=v; d[i*4+3]=14;} g.putImageData(im,0,0); return GR=c; }

// a cut-paper shape: soft drop shadow (offset, blurred) then the flat fill, then a thin cut edge
function paper(path, fill, off = 12, edge = true) {
  ctx.save();
  ctx.shadowColor = 'rgba(40,25,10,0.28)'; ctx.shadowBlur = 16; ctx.shadowOffsetX = off * .5; ctx.shadowOffsetY = off;
  ctx.fillStyle = fill; ctx.fill(path);
  ctx.restore();
  if (edge) { ctx.strokeStyle = rgba(PINK, .12); ctx.lineWidth = 1.2; ctx.stroke(path); }
}
// a hill band (one cut-paper ridge)
function hill(y, amp, fill, off, seed) {
  const R = mulberry(seed), p = new Path2D(); p.moveTo(-40, H + 40);
  p.lineTo(-40, y);
  for (let x = -40; x <= W + 40; x += 90) p.lineTo(x, y + Math.sin(x * .004 + R() * 2) * amp - R() * amp * .4);
  p.lineTo(W + 40, y); p.lineTo(W + 40, H + 40); p.closePath();
  paper(p, fill, off, false);
}

function sunDisc(cx, cy, r, app) {
  const k = eo(app); ctx.save(); ctx.globalAlpha = k;
  const disc = new Path2D(); disc.arc(cx, cy, r, 0, TAU);
  paper(disc, GOLD, 10, false);
  // concentric cut rings
  ctx.globalAlpha = k * .5; for (let i = 1; i <= 3; i++) { ctx.strokeStyle = rgba(CREAM, .5); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, r - i * 22, 0, TAU); ctx.stroke(); }
  ctx.restore();
}

function oudTree(x, y, app) {
  const k = eo(app), slide = (1 - k) * 80; ctx.save(); ctx.globalAlpha = k; ctx.translate(0, slide);
  // trunk (cut paper)
  const trunk = new Path2D(); trunk.moveTo(x - 26, y); trunk.quadraticCurveTo(x - 14, y - 180, x - 18, y - 320);
  trunk.lineTo(x + 18, y - 320); trunk.quadraticCurveTo(x + 14, y - 180, x + 26, y); trunk.closePath();
  paper(trunk, BROWN, 10);
  // branches
  for (const s of [-1, 1]) { const br = new Path2D(); br.moveTo(x + s * 10, y - 240); br.quadraticCurveTo(x + s * 90, y - 280, x + s * 150, y - 360); br.lineTo(x + s * 150, y - 342); br.quadraticCurveTo(x + s * 86, y - 262, x + s * 12, y - 224); br.closePath(); paper(br, BROWND, 8, false); }
  // foliage: overlapping cut-paper circles, warm greens
  const blobs = [[x - 130, y - 380, 100, SAGE], [x + 150, y - 400, 110, OLIVE], [x, y - 470, 130, DEEP], [x - 30, y - 360, 90, SAGE], [x + 70, y - 450, 95, OLIVE]];
  for (const [bx, by, br, col] of blobs) { const c = new Path2D(); c.arc(bx, by, br, 0, TAU); paper(c, col, 9); }
  // gold fruit dots
  for (const [bx, by] of [[x - 120, y - 360], [x + 150, y - 390], [x + 10, y - 450], [x - 20, y - 340], [x + 80, y - 430]]) {
    const f = new Path2D(); f.arc(bx, by, 14, 0, TAU); paper(f, GOLD, 5, false); }
  ctx.restore();
}

function tola(x, y, app, label) {
  const k = eo(app), rise = (1 - k) * 120; ctx.save(); ctx.globalAlpha = k; ctx.translate(0, rise);
  const bw = 160, bh = 300, ny = y - bh * .5;
  const body = new Path2D(); body.moveTo(x - 30, ny); body.lineTo(x - 30, ny + 40);
  body.quadraticCurveTo(x - bw * .5, ny + 100, x - bw * .5, ny + 170);
  body.quadraticCurveTo(x - bw * .5, y + bh * .5, x, y + bh * .5);
  body.quadraticCurveTo(x + bw * .5, y + bh * .5, x + bw * .5, ny + 170);
  body.quadraticCurveTo(x + bw * .5, ny + 100, x + 30, ny + 40); body.lineTo(x + 30, ny); body.closePath();
  paper(body, PVERM, 14);
  // darker cut inner (oil)
  const oil = new Path2D(); oil.moveTo(x - bw * .42, y + 30); oil.quadraticCurveTo(x, y + 50, x + bw * .42, y + 30);
  oil.quadraticCurveTo(x + bw * .46, y + bh * .46, x, y + bh * .46); oil.quadraticCurveTo(x - bw * .46, y + bh * .46, x - bw * .42, y + 30); oil.closePath();
  ctx.save(); ctx.clip(body); paper(oil, PVERMD, 0, false); ctx.restore();
  // paper label with brand
  const lab = new Path2D(); lab.rect(x - 86, y - 10, 172, 120);
  paper(lab, CREAM, 6);
  if (label && k > .6) { ctx.globalAlpha = (k - .6) / .4; ctx.textAlign = 'center'; ctx.fillStyle = BROWN; ctx.font = '38px Aref'; ctx.fillText('دهن', x, y + 40); ctx.fillText('العود', x, y + 90); }
  // neck + gold cap
  const neck = new Path2D(); neck.rect(x - 30, ny - 44, 60, 46); paper(neck, PVERM, 8);
  const cap = new Path2D(); cap.moveTo(x - 40, ny - 40); cap.lineTo(x - 32, ny - 100); cap.quadraticCurveTo(x, ny - 120, x + 32, ny - 100); cap.lineTo(x + 40, ny - 40); cap.closePath();
  paper(cap, GOLD, 8);
  const bead = new Path2D(); bead.arc(x, ny - 120, 12, 0, TAU); paper(bead, GOLD, 4, false);
  ctx.restore();
}

function band(t) { const a = eo(seg(t, 14.5, 17)); if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 20);
  const w = 820, h = 150, x = CX - w / 2, y = CY + 210;
  const p = new Path2D(); p.moveTo(x, y); p.lineTo(x + w, y); p.quadraticCurveTo(x + w + 24, y + h / 2, x + w, y + h); p.lineTo(x, y + h); p.quadraticCurveTo(x - 24, y + h / 2, x, y); p.closePath();
  paper(p, CREAM, 10);
  const rev = eo(seg(t, 15, 17)); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w * rev, h); ctx.clip();
  ctx.textAlign = 'center'; ctx.fillStyle = BROWN; ctx.font = '82px Aref'; ctx.fillText('معمل دهن العود', CX, y + 78);
  ctx.fillStyle = TERRA; ctx.font = '36px Amiri'; ctx.fillText('من الشجرة إلى التولة', CX, y + 128);
  reg('brand', 'معمل دهن العود', ctx, x, y, x + w, y + h);
  ctx.restore(); ctx.restore(); }

function render(t) {
  t = clamp(t, 0, DUR - 1e-4); TX = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // kraft ground + subtle warm gradient
  ctx.fillStyle = KRAFT; ctx.fillRect(0, 0, W, H);
  let g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,245,220,.5)'); g.addColorStop(1, 'rgba(120,90,50,.12)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // slow parallax push
  const z = 1 + .04 * eio(seg(t, 0, DUR)); ctx.save(); ctx.translate(CX, CY); ctx.scale(z, z); ctx.translate(-CX, -CY);
  // staggered layer reveals (back to front)
  sunDisc(CX + 180, CY - 240, 150, seg(t, 0.4, 2.2));
  hill(CY + 40, 70, SAGE, 10, 1) ; if (seg(t,0.8,2.2)<1){ ctx.save(); ctx.globalAlpha=1-eo(seg(t,.8,2.2)); ctx.fillStyle=KRAFT; ctx.fillRect(0,CY-20,W,H); ctx.restore(); }
  hill(CY + 150, 90, TERRA, 14, 7);
  oudTree(CX - 40, CY + 330, seg(t, 2.0, 4.0));
  hill(CY + 330, 70, OLIVE, 16, 13);
  hill(CY + 470, 60, DEEP, 20, 21);
  tola(CX + 40, CY + 170, seg(t, 4.5, 7.0), true);
  ctx.restore();
  band(t);
  // paper grain + soft vignette
  ctx.save(); ctx.globalAlpha = .6; ctx.fillStyle = ctx.createPattern(grain(), 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H * .44, H * .4, W / 2, H / 2, H); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(60,40,15,.22)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const f = 1 - env(t, 0, DUR, .5, .8); if (f > 0) { ctx.fillStyle = `rgba(231,219,193,${f})`; ctx.fillRect(0, 0, W, H); }
}

(async () => {
  await Promise.all(['82px Aref', '38px Aref', '36px Amiri'].map(f => document.fonts.load(f, 'معمل دهن العود الشجرة'))).catch(() => {});
  window.DUR = DUR; window.render = render;
  window.TEXTS = t => { render(t); return TX.map(o => ({ ...o })); };
  render(Q.get('t') ? +Q.get('t') : 16);
  window.READY = true;
})();
