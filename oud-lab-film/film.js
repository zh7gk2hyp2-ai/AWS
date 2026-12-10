'use strict';
// معمل دهن العود — Gilded Illumination. One painted world, eight shots, 45 s.
// Gold is a material: it lies dark and warm until a light inside the picture crosses it. Light reaches only gold
// (through a screen-space mask). From the wound in the tree to a single tola that holds the whole journey's light.

const DUR = 45;
const CX = 960, CY = 540;

// ---- offscreens: FR (world), MC (gold mask), LT (light field)
let FR, FRg, LT, LTg;
function ensure() {
  if (FR) return;
  FR = cnv(W, H); FRg = FR.getContext('2d', { willReadFrequently: true });
  MCc = cnv(W, H); MCg = MCc.getContext('2d', { willReadFrequently: true });
  LT = cnv(W, H); LTg = LT.getContext('2d');
}
let MCc, MCg;

// ---- light only on gold: lights are warm radial pools in WORLD coords; masked to gold silhouettes
function composite(M, lights) {
  if (!lights || !lights.length) return;
  LTg.setTransform(1, 0, 0, 1, 0, 0); LTg.clearRect(0, 0, W, H);
  LTg.globalCompositeOperation = 'lighter';
  for (const L of lights) {
    const p = new DOMPoint(L.x, L.y).matrixTransform(M), r = L.r * M.a; // world→screen
    if (L.ring) {        // an annulus of light (the touch)
      const g = LTg.createRadialGradient(p.x, p.y, Math.max(0, (L.rad - L.w) * M.a), p.x, p.y, (L.rad + L.w) * M.a);
      g.addColorStop(0, 'rgba(255,240,180,0)'); g.addColorStop(.5, `rgba(255,236,170,${L.a})`); g.addColorStop(1, 'rgba(255,236,170,0)');
      LTg.fillStyle = g; LTg.fillRect(0, 0, W, H);
    } else {
      const g = LTg.createRadialGradient(p.x, p.y, 0, p.x, p.y, Math.max(2, r));
      g.addColorStop(0, `rgba(255,240,186,${L.a})`); g.addColorStop(.45, `rgba(244,204,116,${L.a * .55})`); g.addColorStop(1, 'rgba(220,170,80,0)');
      LTg.fillStyle = g; LTg.fillRect(0, 0, W, H);
    }
  }
  LTg.globalCompositeOperation = 'destination-in'; LTg.drawImage(MCc, 0, 0);   // keep light only where gold
  LTg.globalCompositeOperation = 'source-over';
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1; ctx.drawImage(LT, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
}

// ================================================================ world pieces
function groundGrain(g, x, y, w, h) { g.save(); g.globalAlpha = .18; g.fillStyle = g.createPattern(GRAINC, 'repeat'); g.fillRect(x, y, w, h); g.restore(); }

// a cluster of leaning spires (ultramarine rock with a gold-rimmed crest)
function mountains(g, baseY, seed) {
  const R = mulberry(seed);
  for (let range = 0; range < 2; range++) {
    const yy = baseY + range * 60, pale = range * .4;
    for (let k = 0; k < 5; k++) {
      const bx = 180 + k * 400 + (R() - .5) * 120, w = 220 + R() * 120, h = 300 + R() * 220 - range * 70, lean = (R() - .5) * .22;
      const pts = spirePts(bx, yy, w, h, lean, R);
      const path = polyPath(pts, true);
      shape(g, path, mixHex(ULTRA, '#51618f', pale + .1), INK, 2 + pale);
      rimShade(g, path, ULTRA_D, 8);
      // a thin gold line along the crest
      const crest = pts.slice(Math.floor(pts.length * .35), Math.floor(pts.length * .6));
      if (crest.length > 1) goldStroke(g, polyPath(crest), 4, { ink: 0 });
      // white-lead snow dots
      for (let d = 0; d < 4; d++) triad(g, bx + (R() - .5) * w, yy - h * (.7 + R() * .2), 2.2, .7);
    }
  }
}

// the oud (agarwood) tree: a dark trunk with a wound that weeps gold
function oudTree(g, x, y, lit) {
  // roots / base shadow
  const base = P2(q => { q.ellipse(x, y, 150, 30, 0, 0, TAU); });
  shape(g, base, ULTRA_D, null);
  // trunk
  const trunk = tubePath([[x, y], [x - 6, y - 150], [x + 14, y - 300], [x - 4, y - 430], [x + 8, y - 520]], [120, 94, 70, 48, 30]);
  shape(g, trunk, WOOD, INK, 2.4); rimShade(g, trunk, WOOD_D, 10);
  hiLine(g, [[x - 36, y - 60], [x - 40, y - 240], [x - 26, y - 420]], 2.2, .5);
  // bark striations
  g.save(); g.clip(trunk); g.strokeStyle = rgba(WOOD_D, .5); g.lineWidth = 2;
  for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(x + i * 16, y - 20); g.quadraticCurveTo(x + i * 10, y - 260, x + i * 8, y - 500); g.stroke(); } g.restore();
  // branches
  for (const [a, L] of [[-0.9, 180], [0.8, 200], [-0.5, 150]]) {
    const bx = x + (a < 0 ? -8 : 10), by = y - 380 + (a === 0.8 ? -60 : 0);
    const br = tubePath([[bx, by], [bx + Math.cos(a) * L * .5, by - 60], [bx + Math.cos(a) * L, by - 150]], [26, 16, 7]);
    shape(g, br, WOOD, INK, 2); rimShade(g, br, WOOD_D, 5);
  }
  // crown: flat mineral-green foliage clusters with gold fruit (dark until lit)
  for (const [fx, fy, r] of [[x - 150, y - 470, 80], [x + 20, y - 540, 95], [x + 160, y - 500, 78], [x - 40, y - 420, 70]]) {
    const leafc = P2(q => { for (let k = 0; k < 9; k++) { const an = k / 9 * TAU, rr = r * (.8 + .2 * Math.sin(k * 3)); k ? q.lineTo(fx + Math.cos(an) * rr, fy + Math.sin(an) * rr) : q.moveTo(fx + Math.cos(an) * rr, fy + Math.sin(an) * rr); } q.closePath(); });
    shape(g, leafc, VERD, INK, 2); rimShade(g, leafc, VERD_D, 6);
    for (let d = 0; d < 3; d++) triad(g, fx + (d - 1) * 24, fy - 10 + d * 8, 2, .75);
    // small gold fruit
    const fr = P2(q => q.arc(fx + 10, fy + 20, 13, 0, TAU));
    gold(g, fr, [fx - 4, fy + 6, 28, 28], { rimW: 3, lw: 1.8, dim: lit ? 0 : 1 });
  }
  // the WOUND: a dark gash on the trunk, resin welling — gold
  const wound = P2(q => { q.moveTo(x - 40, y - 230); q.quadraticCurveTo(x - 10, y - 250, x + 30, y - 220);
    q.quadraticCurveTo(x + 44, y - 180, x + 20, y - 140); q.quadraticCurveTo(x - 20, y - 150, x - 40, y - 230); q.closePath(); });
  shape(g, wound, '#1a0f07', INK, 2);
  const resin = P2(q => { q.moveTo(x - 24, y - 220); q.quadraticCurveTo(x, y - 236, x + 20, y - 214);
    q.quadraticCurveTo(x + 28, y - 180, x + 8, y - 150); q.quadraticCurveTo(x + 2, y - 120, x - 4, y - 150);
    q.quadraticCurveTo(x - 30, y - 180, x - 24, y - 220); q.closePath(); });
  gold(g, resin, [x - 30, y - 236, 60, 120], { rimW: 4, lw: 2, dim: lit ? 0 : 1 });
  return { wx: x + 2, wy: y - 185 };   // wound centre, for the touch
}

// an alembic (قرع وإنبيق): gold cucurbit over a vermilion flame, a drop at the spout
function alembic(g, x, y, drop) {
  // brazier flame
  const flame = P2(q => { q.moveTo(x - 70, y + 120); q.quadraticCurveTo(x - 30, y + 40, x - 10, y + 90);
    q.quadraticCurveTo(x, y + 20, x + 14, y + 86); q.quadraticCurveTo(x + 34, y + 40, x + 70, y + 120); q.closePath(); });
  shape(g, flame, VERM, VERM_D, 2); rimShade(g, flame, VERM_D, 6);
  const inner = P2(q => { q.moveTo(x - 34, y + 118); q.quadraticCurveTo(x - 6, y + 64, x + 6, y + 100); q.quadraticCurveTo(x + 24, y + 70, x + 34, y + 118); q.closePath(); });
  shape(g, inner, OCHRE, null);
  // gourd body (gold)
  const body = P2(q => { q.ellipse(x, y, 110, 120, 0, 0, TAU); });
  gold(g, body, [x - 110, y - 120, 220, 240], { rimW: 6, lw: 2.4 });
  // a neck and a curved spout
  const neck = tubePath([[x, y - 110], [x + 6, y - 170], [x + 40, y - 190]], [40, 30, 24]);
  gold(g, neck, [x - 10, y - 200, 90, 100], { rimW: 4, lw: 2.2 });
  const spout = tubePath([[x + 56, y - 182], [x + 150, y - 150], [x + 180, y - 60], [x + 176, y + 10]], [22, 18, 15, 12]);
  gold(g, spout, [x + 40, y - 200, 160, 230], { rimW: 3, lw: 2 });
  // the drop forming at the spout tip (gold, grows with `drop`)
  if (drop > 0) { const dr = P2(q => q.ellipse(x + 176, y + 20 + drop * 20, 7 * drop, 11 * drop, 0, 0, TAU)); gold(g, dr, [x + 160, y + 4, 34, 50], { rimW: 2, lw: 1.5 }); }
  // white-lead rim lights on the gourd
  pearls(g, x, y, 86, 9, 2.6, .7, Math.PI * 1.08, Math.PI * 1.75);
}

// a row of tolas resting in the dark (the ageing cellar)
function tolaRow(g, y) {
  for (let i = 0; i < 5; i++) { const x = 360 + i * 300; smallTola(g, x, y, .8 + (i === 2 ? .15 : 0)); }
}
function smallTola(g, x, y, s) {
  const body = P2(q => { q.moveTo(x - 20 * s, y - 70 * s); q.lineTo(x - 20 * s, y - 50 * s);
    q.quadraticCurveTo(x - 46 * s, y, x - 34 * s, y + 46 * s); q.quadraticCurveTo(x, y + 70 * s, x + 34 * s, y + 46 * s);
    q.quadraticCurveTo(x + 46 * s, y, x + 20 * s, y - 50 * s); q.lineTo(x + 20 * s, y - 70 * s); q.closePath(); });
  shape(g, body, VERM, INK, 2); rimShade(g, body, VERM_D, 5 * s);
  const cap = P2(q => q.rect(x - 16 * s, y - 92 * s, 32 * s, 24 * s));
  gold(g, cap, [x - 18 * s, y - 94 * s, 36 * s, 28 * s], { rimW: 3, lw: 1.8 });
  hiLine(g, [[x - 28 * s, y - 30 * s], [x - 30 * s, y + 20 * s]], 2, .5);
}

// the hero tola on a gold roundel — the holy card
function roundel(g, cx, cy, R) {
  const disc = P2(q => q.arc(cx, cy, R, 0, TAU));
  gold(g, disc, [cx - R, cy - R, 2 * R, 2 * R], { rimW: 7, lw: 2.6 });
  g.fillStyle = rgba(BOLE, .5); const n = 46; for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = R - 22; g.beginPath(); g.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2.6, 0, TAU); g.fill(); }
  const ring = P2(q => q.arc(cx, cy, R - 46, 0, TAU));
  g.save(); g.clip(ring); g.fillStyle = ULTRA; g.fillRect(cx - R, cy - R, 2 * R, 2 * R); groundGrain(g, cx - R, cy - R, 2 * R, 2 * R); g.restore();
  ink(g, ring, 2.4); pearls(g, cx, cy, R - 60, 44, 3, .85);
}
function heroTola(g, cx, cy, s) {
  const bw = 150 * s, bh = 300 * s, ny = cy - bh * .5;
  const body = P2(q => { q.moveTo(cx - 28 * s, ny); q.lineTo(cx - 28 * s, ny + 34 * s);
    q.quadraticCurveTo(cx - bw * .5, ny + 90 * s, cx - bw * .5, ny + 150 * s);
    q.quadraticCurveTo(cx - bw * .5, cy + bh * .5, cx, cy + bh * .5);
    q.quadraticCurveTo(cx + bw * .5, cy + bh * .5, cx + bw * .5, ny + 150 * s);
    q.quadraticCurveTo(cx + bw * .5, ny + 90 * s, cx + 28 * s, ny + 34 * s); q.lineTo(cx + 28 * s, ny); q.closePath(); });
  shape(g, body, VERM, INK, 2.4); rimShade(g, body, VERM_D, 8 * s);
  const oil = P2(q => { q.moveTo(cx - bw * .46, cy + bh * .18); q.quadraticCurveTo(cx, cy + bh * .3, cx + bw * .46, cy + bh * .18);
    q.quadraticCurveTo(cx + bw * .5, cy + bh * .5, cx, cy + bh * .5); q.quadraticCurveTo(cx - bw * .5, cy + bh * .5, cx - bw * .46, cy + bh * .18); q.closePath(); });
  g.save(); g.clip(body); shape(g, oil, VERM_D, null); g.restore();
  hiLine(g, [[cx - bw * .34, ny + 100 * s], [cx - bw * .42, ny + 190 * s], [cx - bw * .3, cy + bh * .34]], 2.4, .7);
  pearls(g, cx, ny + 70 * s, 30 * s, 6, 2.6, .8, Math.PI * 1.1, Math.PI * 1.9);
  const neck = P2(q => q.rect(cx - 28 * s, ny - 44 * s, 56 * s, 46 * s)); shape(g, neck, VERM, INK, 2.2); rimShade(g, neck, VERM_D, 5 * s);
  const cap = P2(q => { q.moveTo(cx - 38 * s, ny - 40 * s); q.lineTo(cx - 30 * s, ny - 96 * s); q.quadraticCurveTo(cx, ny - 118 * s, cx + 30 * s, ny - 96 * s); q.lineTo(cx + 38 * s, ny - 40 * s); q.closePath(); });
  gold(g, cap, [cx - 40 * s, ny - 120 * s, 80 * s, 84 * s], { rimW: 5, lw: 2.2 });
  triad(g, cx, ny - 76 * s, 3.4, .9);
  const bead = P2(q => q.arc(cx, ny - 120 * s, 11 * s, 0, TAU)); gold(g, bead, [cx - 11 * s, ny - 131 * s, 22 * s, 22 * s], { rimW: 3, lw: 1.8 });
}

// the foliate gold frame — grows from the corners with `grow` 0→1
function foliateFrame(g, grow) {
  const m = 64, r = 30, e = eo(grow);
  g.save();
  // reveal: clip to four corner wedges expanding
  if (grow < 1) {
    g.beginPath(); const L = (W + H) * .6 * e;
    for (const [cx, cy] of [[m, m], [W - m, m], [m, H - m], [W - m, H - m]]) { g.moveTo(cx, cy); g.arc(cx, cy, L, 0, TAU); }
    g.clip();
  }
  const outer = P2(q => {
    q.moveTo(m + r, m); q.lineTo(W - m - r, m); q.arcTo(W - m, m, W - m, m + r, r);
    q.lineTo(W - m, H - m - r); q.arcTo(W - m, H - m, W - m - r, H - m, r);
    q.lineTo(m + r, H - m); q.arcTo(m, H - m, m, H - m - r, r); q.lineTo(m, m + r); q.arcTo(m, m, m + r, m, r); q.closePath();
    const im = m + 40; q.moveTo(im, im); q.lineTo(im, H - im); q.lineTo(W - im, H - im); q.lineTo(W - im, im); q.closePath();
  });
  gold(g, outer, [m - 4, m - 4, W - 2 * m + 8, H - 2 * m + 8], { rule: 'evenodd', rimW: 6, lw: 2.4 });
  g.fillStyle = rgba(BOLE, .55); const step = 32;
  for (let x = m + 20; x < W - m; x += step) for (const y of [m + 20, H - m - 20]) { g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); }
  for (let y = m + 20; y < H - m; y += step) for (const x of [m + 20, W - m - 20]) { g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); }
  for (const [cx, cy] of [[m + 22, m + 22], [W - m - 22, m + 22], [m + 22, H - m - 22], [W - m - 22, H - m - 22]]) {
    const q = P2(p => { for (let k = 0; k < 4; k++) { const a = k * TAU / 4; p.moveTo(cx, cy); p.arc(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, 10, 0, TAU); } });
    shape(g, q, VERM, INK, 1.6); rimShade(g, q, VERM_D, 3); g.fillStyle = rgba(WHITE, .9); g.beginPath(); g.arc(cx, cy, 3.2, 0, TAU); g.fill();
  }
  g.restore();
}

// the end plaque: a vellum scroll with the brand, painted in layers
function plaque(g, app) {
  const w = 760, h = 230, x = CX - w / 2, y = CY - h / 2 + 170;
  const vel = P2(q => { q.moveTo(x, y + 14); q.quadraticCurveTo(x + w / 2, y - 10, x + w, y + 14); q.lineTo(x + w, y + h - 14); q.quadraticCurveTo(x + w / 2, y + h + 10, x, y + h - 14); q.closePath(); });
  g.save(); g.globalAlpha = eo(seg(app, 0, .4)); shape(g, vel, VELL, GALL, 2.2);
  g.clip(vel); g.globalAlpha *= .4; g.fillStyle = g.createPattern(SPKC, 'repeat'); g.fillRect(x, y, w, h); g.restore();
  // ruled line
  const rev = eo(seg(app, .35, 1));
  g.save(); g.beginPath(); g.rect(x, y, w * rev, h); g.clip();
  g.textAlign = 'center'; g.fillStyle = GALL;
  g.font = "86px Aref"; g.fillText('معمل دهن العود', CX, y + 104);
  g.font = "40px Amiri"; g.fillText('من الشجرة إلى التولة', CX, y + 168);
  reg('brand', 'معمل دهن العود', g, x + 100, y + 60, x + w - 100, y + 120);
  g.restore();
}

// ================================================================ subtitles (speech scroll, bottom centre)
const SUBS = [
  [6.0, 10.5, 'في جُرحِ الشجرةِ، يولدُ الطِّيب'],
  [17.5, 22.0, 'نارٌ، وصبرٌ طويل'],
  [35.0, 40.0, 'قطرةٌ واحدةٌ تحكي الرحلةَ كلَّها']];
function banderole(g, t) {
  let cur = null; for (const s of SUBS) if (t >= s[0] && t < s[1] + .6) cur = s;
  if (!cur) return;
  const app = env(t, cur[0], cur[1] + .6, .3, .3); if (app <= 0) return;
  const w = 900, h = 96, x = CX - w / 2, y = H - 150;
  g.save(); g.globalAlpha = Math.min(1, app * 1.4);
  const vel = P2(q => { q.moveTo(x, y); q.lineTo(x + w, y); q.quadraticCurveTo(x + w + 26, y + h / 2, x + w, y + h); q.lineTo(x, y + h); q.quadraticCurveTo(x - 26, y + h / 2, x, y); q.closePath(); });
  shape(g, vel, VELL, GALL, 2); g.save(); g.clip(vel); g.globalAlpha = app * .35; g.fillStyle = g.createPattern(SPKC, 'repeat'); g.fillRect(x, y, w, h); g.restore();
  // pen-wipe reveal
  const rev = eo(seg(t, cur[0], cur[0] + .8));
  g.beginPath(); g.rect(x, y, w * rev, h); g.clip();
  g.textAlign = 'center'; g.fillStyle = GALL; g.font = "46px Amiri"; g.fillText(cur[2], CX, y + h / 2 + 16);
  reg('sub', cur[2], g, x, y, x + w, y + h);
  g.restore();
}

// ================================================================ shots
// each returns { c (camera), lights (world coords), night, draw(FRg) }
function cam(x, y, z, r = 0) { return { x, y, z, r }; }

function shot1(u) {   // 0–5  into the material: a macro of dark gold, pulling out
  const z = lerp(4.2, 1.0, eio(u));
  return { c: cam(CX, CY, z), night: .3, dim: 1, lights: u > .6 ? [{ x: CX - 200, y: CY - 120, r: 500, a: .5 * seg(u, .6, 1) }] : [],
    draw(g) { const box = [CX - 1400, CY - 900, 2800, 1800]; const p = P2(q => q.rect(box[0], box[1], box[2], box[3])); DIM = 1; gold(g, p, box, { rim: false, line: false, scale: 1 }); DIM = 0; } };
}
function shot2(u) {   // 5–11  the tree on the mountain; the wound
  return { c: cam(CX, CY + 40, lerp(1.05, 1.0, u)), night: .18, dim: 1,
    lights: [{ x: CX + 2, y: CY - 145, r: 150, a: .3 + .2 * Math.sin(u * 6) }],
    draw(g) { ground(g); mountains(g, CY + 300, 7); oudTree(g, CX, CY + 300, 0); } };
}
let TOUCH_W = { wx: CX + 2, wy: CY + 115 };
function shot3(u) {   // 11–17  the touch: a spark meets the resin; gold rings spread
  const ri = eio(seg(u, .25, 1));
  const lights = [{ x: TOUCH_W.wx, y: TOUCH_W.wy, r: 60 + 260 * ri, a: .55 }];
  if (u > .25) lights.push({ ring: true, x: TOUCH_W.wx, y: TOUCH_W.wy, rad: 120 + 520 * ri, w: 40, a: .5 * (1 - seg(u, .6, 1)) });
  return { c: cam(TOUCH_W.wx, TOUCH_W.wy, lerp(1.9, 1.5, eio(u))), night: .22 * (1 - seg(u, .2, .7)), dim: 1 - seg(u, .2, .8), lights,
    draw(g) { ground(g); const w = oudTree(g, CX, CY + 300, u > .3 ? 1 : 0); TOUCH_W = w;
      if (u < .3) { const sp = P2(q => q.arc(w.wx, w.wy - 40 + u * 120, 6, 0, TAU)); gold(g, sp, [w.wx - 8, w.wy - 48, 16, 16], { rimW: 2, lw: 1.4 }); } } };
}
function shot4(u) {   // 17–23  soaking: ground oud under water, silver lines
  return { c: cam(CX, CY, lerp(1.0, 1.08, eio(u))), night: .12, dim: 1,
    lights: [{ x: CX - 300, y: CY - 100, r: 420, a: .18 }],
    draw(g) { ground(g);
      // basin of water
      const basin = P2(q => { q.moveTo(CX - 620, CY - 120); q.quadraticCurveTo(CX, CY - 150, CX + 620, CY - 120); q.lineTo(CX + 560, CY + 300); q.quadraticCurveTo(CX, CY + 340, CX - 560, CY + 300); q.closePath(); });
      shape(g, basin, mixHex(ULTRA, VERDI, .25), INK, 2.4); rimShade(g, basin, ULTRA_D, 8);
      g.save(); g.clip(basin);
      // submerged gold oud chips (dim)
      for (let i = 0; i < 14; i++) { const R = mulberry(i * 31 + 3), cxp = CX - 500 + R() * 1000, cyp = CY - 80 + R() * 320;
        const chip = P2(q => { for (let k = 0; k < 5; k++) { const a = k / 5 * TAU, rr = 18 + R() * 16; k ? q.lineTo(cxp + Math.cos(a) * rr, cyp + Math.sin(a) * rr * .7) : q.moveTo(cxp + Math.cos(a) * rr, cyp + Math.sin(a) * rr * .7); } q.closePath(); });
        gold(g, chip, [cxp - 34, cyp - 28, 68, 56], { rimW: 2, lw: 1.5, dim: 1 }); }
      // silver surface lines (flying-white)
      g.strokeStyle = rgba('#c9d2e4', .5); g.lineWidth = 3; g.lineCap = 'round';
      for (let r = 0; r < 7; r++) { const yy = CY - 90 + r * 58; g.beginPath(); for (let xx = CX - 560; xx < CX + 560; xx += 14) { const o = Math.sin(xx * .02 + r + u * 4) * 8; (xx === CX - 560) ? g.moveTo(xx, yy + o) : g.lineTo(xx, yy + o); } g.stroke(); }
      g.restore();
      pearls(g, CX, CY - 132, 600, 18, 3, .5, Math.PI * 1.05, Math.PI * 1.95); } };
}
function shot5(u) {   // 23–29  distillation: the alembic, a drop lit by the flame
  const drop = eio(seg(u, .4, 1));
  return { c: cam(CX + 40, CY + 20, lerp(1.1, 1.18, eio(u))), night: .2, dim: .4,
    lights: [{ x: CX - 10, y: CY + 150, r: 260, a: .5 }, { x: CX + 216, y: CY + 60, r: 90, a: .4 * drop }],
    draw(g) { ground(g); alembic(g, CX - 40, CY - 20, drop); } };
}
function shot6(u) {   // 29–35  ageing: a row of tolas in the dark, faint glints
  return { c: cam(CX, CY, lerp(1.02, 1.0, u), Math.sin(u * TAU) * .004), night: .4, dim: 1,
    lights: [0, 1, 2, 3, 4].map(i => ({ x: 360 + i * 300, y: CY - 92 * .8, r: 60, a: .22 + .2 * Math.sin(u * 5 + i * 1.3) })),
    draw(g) { ground(g); tolaRow(g, CY + 20); } };
}
function shot7(u) {   // 35–41  the hero tola: gold laid, then lit (the picture answers)
  const lit = eio(seg(u, .35, 1));
  return { c: cam(CX, CY, lerp(1.08, 1.0, eio(u))), night: .22 * (1 - lit), dim: 1 - lit,
    lights: [{ x: CX, y: CY, r: 120 + 260 * lit, a: .3 + .35 * lit }, { ring: true, x: CX, y: CY, rad: 180 + 220 * lit, w: 60, a: .3 * seg(u, .3, .8) }],
    draw(g) { ground(g); roundel(g, CX, CY - 10, 300); heroTola(g, CX, CY + 10, 1); } };
}
function shot8(u) {   // 41–45  pull back: the frame grows, the whole painting, the plaque
  const lit = .7 + .3 * Math.sin(u * 4);
  return { c: cam(CX, CY, lerp(1.0, .92, eio(u))), night: .15, dim: .2,
    lights: [{ x: CX, y: CY - 240, r: 700, a: .3 * lit }],
    draw(g) { ground(g); roundel(g, CX, CY - 150, 180); heroTola(g, CX, CY - 150, .56); foliateFrame(g, seg(u, 0, .6)); plaque(g, seg(u, .4, 1)); } };
}
function ground(g) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = ULTRA; g.fillRect(0, 0, W, H); groundGrain(g, 0, 0, W, H);
  const v = g.createRadialGradient(W * .5, H * .46, H * .3, W / 2, H / 2, H); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,14,46,.5)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.setTransform(CURM); }

const SHOTS = [[0, shot1], [5, shot2], [11, shot3], [17, shot4], [23, shot5], [29, shot6], [35, shot7], [41, shot8]];
function shotAt(t) { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x[0]) s = x; const i = SHOTS.indexOf(s); const end = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR; return [s[1], seg(t, s[0], end)]; }

let CURM = new DOMMatrix();
function render(t) {
  ensure(); t = clamp(t, 0, DUR - 1e-4); TX = []; GP = [];
  const [fn, u] = shotAt(t); const S = fn(u);
  // world pass into FR, with the gold mask MC
  if (FRg.reset) FRg.reset(); FRg.__gp = FRg.__sp = FRg.__gf = FRg.__gff = null;
  MCg.setTransform(1, 0, 0, 1, 0, 0); MCg.clearRect(0, 0, W, H);
  MK = { g: MCg, pre: new DOMMatrix(), col: '#fff' }; DIM = S.dim || 0;
  const M = camMatrix(S.c); CURM = M; setZoom(S.c.z); FRg.setTransform(M);
  S.draw(FRg);
  // paper grain over the whole picture
  FRg.setTransform(1, 0, 0, 1, 0, 0); FRg.save(); FRg.globalCompositeOperation = 'multiply'; FRg.globalAlpha = .12; FRg.fillStyle = FRg.createPattern(GRAINC, 'repeat'); FRg.fillRect(0, 0, W, H); FRg.restore();
  MK = null;
  // to screen
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(FR, 0, 0);
  if (S.night > 0) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = S.night; ctx.fillStyle = 'rgb(150,158,206)'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  // light reaches only gold
  composite(M, S.lights);
  // final vignette + subtitles
  const v = ctx.createRadialGradient(W * .5, H * .45, H * .42, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, S.night > .3 ? 'rgba(10,12,40,.4)' : 'rgba(40,20,5,.22)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(1, 0, 0, 1, 0, 0); banderole(ctx, t);
}

(async () => {
  await Promise.all(['86px Aref', '46px Amiri', '40px Amiri'].map(f => document.fonts.load(f, 'معمل دهن العود الطيب'))).catch(() => {});
  GOLDC = makeGold(); GOLDF = makeGoldFine(512, 3, 1); GOLDFF = makeGoldFine(1024, 9, 1.6); SPKC = makeSpk(); GRAINC = makeGrain();
  window.DUR = DUR; window.render = render;
  window.TEXTS = t => { render(t); return TX.map(o => ({ ...o })); };
  window.SUBS = SUBS;
  render(Q.get('t') ? +Q.get('t') : 13);
  window.READY = true;
})();
