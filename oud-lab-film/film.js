'use strict';
// معمل دهن العود — Gilded Illumination. First validated frame: a holy card of the oud tola,
// vermilion glass and a gold stopper on an ultramarine ground, inside a gold foliate frame.
// Gold is at rest (no glint pass yet): it reads warm and matte, its leaf squares and seams visible.

const CX = 960, CY = 540;
const DUR_F = 6;

// ---- a gold foliate frame that is the camera's own border
function drawFrame(g) {
  const m = 70, r = 26;
  const outer = P2(q => { q.moveTo(m + r, m);
    q.lineTo(W - m - r, m); q.arcTo(W - m, m, W - m, m + r, r);
    q.lineTo(W - m, H - m - r); q.arcTo(W - m, H - m, W - m - r, H - m, r);
    q.lineTo(m + r, H - m); q.arcTo(m, H - m, m, H - m - r, r);
    q.lineTo(m, m + r); q.arcTo(m, m, m + r, m, r); q.closePath();
    const im = m + 46;
    q.moveTo(im, im); q.lineTo(im, H - im); q.lineTo(W - im, H - im); q.lineTo(W - im, im); q.closePath();
  });
  gold(g, outer, [m - 4, m - 4, W - 2 * m + 8, H - 2 * m + 8], { rule: 'evenodd', rimW: 6, lw: 2.4 });
  // punched dots along the inner edge of the band
  g.fillStyle = 'rgba(70,40,6,.6)';
  const im = m + 46, step = 34;
  for (let x = m + 22; x < W - m; x += step) { for (const y of [m + 22, H - m - 22]) { g.beginPath(); g.arc(x, y, 2.3, 0, TAU); g.fill(); } }
  for (let y = m + 22; y < H - m; y += step) { for (const x of [m + 22, W - m - 22]) { g.beginPath(); g.arc(x, y, 2.3, 0, TAU); g.fill(); } }
  // corner vermilion quatrefoil bosses
  for (const [cx, cy] of [[m + 23, m + 23], [W - m - 23, m + 23], [m + 23, H - m - 23], [W - m - 23, H - m - 23]]) {
    const q = P2(p => { for (let k = 0; k < 4; k++) { const a = k * TAU / 4; p.moveTo(cx, cy); p.arc(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11, 9, 0, TAU); } });
    shape(g, q, VERM, INK, 1.6); rimShade(g, q, VERM_D, 3);
    g.fillStyle = 'rgba(255,252,240,.9)'; g.beginPath(); g.arc(cx, cy, 3.2, 0, TAU); g.fill();
  }
}

// ---- a gold roundel (halo) behind the hero, with a star-punched rim
function drawRoundel(g, cx, cy, R) {
  const disc = P2(q => q.arc(cx, cy, R, 0, TAU));
  gold(g, disc, [cx - R, cy - R, 2 * R, 2 * R], { rimW: 7, lw: 2.6 });
  // punched star-dots ring
  g.fillStyle = 'rgba(70,40,6,.55)';
  const n = 44; for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = R - 20; g.beginPath(); g.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2.6, 0, TAU); g.fill(); }
  // an inner ultramarine ring the tola sits on
  const ring = P2(q => { q.arc(cx, cy, R - 42, 0, TAU); });
  g.save(); g.clip(ring); g.fillStyle = ULTRA; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  g.globalAlpha = .2; g.fillStyle = g.createPattern(GRAINC, 'repeat'); g.fillRect(cx - R, cy - R, 2 * R, 2 * R); g.globalAlpha = 1; g.restore();
  ink(g, ring, 2.4, INK);
  // a ring of white-lead pearls just inside
  pearls(g, cx, cy, R - 42 - 14, 40, 3.2, .85);
}

// ---- the tola: a vermilion phial with a gold stopper
function drawTola(g, cx, cy, s) {
  // body: shoulders and a rounded base
  const bw = 120 * s, bh = 230 * s, ny = cy - bh * .5;
  const body = P2(q => {
    q.moveTo(cx - 22 * s, ny);
    q.lineTo(cx - 22 * s, ny + 26 * s);
    q.quadraticCurveTo(cx - bw * .5, ny + 70 * s, cx - bw * .5, ny + 120 * s);
    q.quadraticCurveTo(cx - bw * .5, cy + bh * .5, cx, cy + bh * .5);
    q.quadraticCurveTo(cx + bw * .5, cy + bh * .5, cx + bw * .5, ny + 120 * s);
    q.quadraticCurveTo(cx + bw * .5, ny + 70 * s, cx + 22 * s, ny + 26 * s);
    q.lineTo(cx + 22 * s, ny); q.closePath();
  });
  shape(g, body, VERM, INK, 2.2);
  rimShade(g, body, VERM_D, 7 * s);
  // a darker pool of oil at the base
  const oil = P2(q => { q.moveTo(cx - bw * .46, cy + bh * .2); q.quadraticCurveTo(cx, cy + bh * .32, cx + bw * .46, cy + bh * .2);
    q.quadraticCurveTo(cx + bw * .5, cy + bh * .5, cx, cy + bh * .5); q.quadraticCurveTo(cx - bw * .5, cy + bh * .5, cx - bw * .46, cy + bh * .2); q.closePath(); });
  g.save(); g.clip(body); shape(g, oil, VERM_D, null); g.restore();
  // white-lead highlight down the lit side
  hiLine(g, [[cx - bw * .32, ny + 80 * s], [cx - bw * .4, ny + 150 * s], [cx - bw * .28, cy + bh * .34]], 2.2, .7);
  pearls(g, cx, ny + 54 * s, 26 * s, 6, 2.6, .8, Math.PI * 1.1, Math.PI * 1.9);
  // neck
  const neck = P2(q => { q.rect(cx - 22 * s, ny - 34 * s, 44 * s, 36 * s); });
  shape(g, neck, VERM, INK, 2); rimShade(g, neck, VERM_D, 5 * s);
  // gold stopper (leaf)
  const capBox = [cx - 30 * s, ny - 86 * s, 60 * s, 56 * s];
  const cap = P2(q => { q.moveTo(cx - 30 * s, ny - 30 * s); q.lineTo(cx - 24 * s, ny - 74 * s);
    q.quadraticCurveTo(cx, ny - 92 * s, cx + 24 * s, ny - 74 * s); q.lineTo(cx + 30 * s, ny - 30 * s); q.closePath(); });
  gold(g, cap, capBox, { rimW: 5, lw: 2.2 });
  triad(g, cx, ny - 62 * s, 3.4, .9);
  // a little gold finial bead
  const bead = P2(q => q.arc(cx, ny - 92 * s, 9 * s, 0, TAU));
  gold(g, bead, [cx - 9 * s, ny - 101 * s, 18 * s, 18 * s], { rimW: 3, lw: 1.8 });
}

function render(t) {
  TX = []; GP = []; MK = null; DIM = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // ground: deep ultramarine with granular pigment
  ctx.fillStyle = ULTRA; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = .16; ctx.fillStyle = ctx.createPattern(GRAINC, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  // a slow darkening toward the edges so the gold reads
  const v = ctx.createRadialGradient(W * .5, H * .46, H * .3, W / 2, H / 2, H * 1.0);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,14,46,.5)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);

  // camera: a very slow breath in
  const z = 1 + .015 * Math.sin(t * .6);
  const cam = { x: CX, y: CY, z, r: 0 }; setZoom(cam.z);
  const M = camMatrix(cam); ctx.setTransform(M);

  drawRoundel(ctx, CX, CY, 300);
  const s = 1 + .01 * Math.sin(t * .6 + 1);
  drawTola(ctx, CX, CY + 18, s);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  setZoom(1);
  drawFrame(ctx);
}

(async () => {
  GOLDC = makeGold(); GOLDF = makeGoldFine(512, 3, 1); GOLDFF = makeGoldFine(1024, 9, 1.6); SPKC = makeSpk(); GRAINC = makeGrain();
  window.DUR = DUR_F; window.render = render;
  window.TEXTS = t => { render(t); return TX.map(o => ({ ...o })); };
  render(Q.get('t') ? +Q.get('t') : 2);
  window.READY = true;
})();
