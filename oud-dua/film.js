'use strict';
// بطاقة دعاء — دعاء الحفظ. A reverent gold-on-deep card: the prayer scrolls up slowly, each line fading at the
// edges, gold dust drifting, an ornamental border; it settles on the closing salawat with a small flourish.

const DUR = 40, CX = 960;
const LINES = [
  'اللهم إني أعوذ بنور قدسك وعظيم بركتك وعظمة طهارتك',
  'من كل آفةٍ وعاهة، ومن كل طوارق الليل والنهار',
  'إلا طارقاً يطرق بخير يا رحمن',
  'يا غياثي بك أستغيث، يا ملاذي بك ألوذ، يا معاذي بك أعوذ',
  'يا من ذلّت له رقاب الجبابرة، وخضعت له أعناق الفراعنة',
  'أعوذ بك من خزيك وكشف سترك، ومن نسيان ذكرك',
  'ومن الانصراف عن شكرك، أنا في حِرزك',
  'ليلي ونهاري، ونومي وقراري، وظَعني وأسفاري، ومحياي ومماتي',
  'ذكرك شعاري، وثناؤك دِثاري، لا إله إلا أنت',
  'سبحانك وبحمدك، تعظيماً لشأنك، وتكريماً لسُبحات وجهك',
  'اللهم أجِرني من خزيك ومن شر عبادك',
  'واضرب عليّ سرادقات حفظك، وأدخلني في حفظ عنايتك',
  'وأفِض عليّ منك بخير، يا أرحم الراحمين، ويا أكرم الأكرمين',
  '﴿ وصلى الله وسلم على سيدنا محمد ﴾',
];
const LH = 92, CREAM = '#f1e6cc', GOLD = '#d2a24a', GOLDB = '#eccb84';
let GR;
function grain(){ if(GR) return GR; const s=200,c=cnv(s,s),g=c.getContext('2d'),im=g.createImageData(s,s),d=im.data,R=mulberry(4);
  for(let i=0;i<s*s;i++){const v=R()<.5?120:150; d[i*4]=d[i*4+1]=d[i*4+2]=v; d[i*4+3]=10;} g.putImageData(im,0,0); return GR=c; }

// a thin gold ornamental border frame (fixed)
function frame() {
  const m = 54, r = 20; ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2.2; ctx.shadowColor = 'rgba(242,205,130,.3)'; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.moveTo(m + r, m); ctx.lineTo(W - m - r, m); ctx.arcTo(W - m, m, W - m, m + r, r); ctx.lineTo(W - m, H - m - r); ctx.arcTo(W - m, H - m, W - m - r, H - m, r); ctx.lineTo(m + r, H - m); ctx.arcTo(m, H - m, m, H - m - r, r); ctx.lineTo(m, m + r); ctx.arcTo(m, m, m + r, m, r); ctx.closePath(); ctx.stroke();
  ctx.lineWidth = 1; ctx.strokeStyle = rgba(GOLD, .5); ctx.strokeRect(m + 10, m + 10, W - 2 * (m + 10), H - 2 * (m + 10));
  ctx.shadowBlur = 0;
  // corner diamonds
  for (const [x, y] of [[m, m], [W - m, m], [m, H - m], [W - m, H - m]]) { ctx.fillStyle = GOLD; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore(); }
  ctx.restore();
}

function render(t) {
  t = clamp(t, 0, DUR - 1e-4); TX = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // deep warm night with a gold core
  ctx.fillStyle = '#0c1410'; ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(CX, H / 2, 60, CX, H / 2, H * 1.1); g.addColorStop(0, 'rgba(60,46,20,.55)'); g.addColorStop(.6, 'rgba(24,20,10,.3)'); g.addColorStop(1, 'rgba(6,8,6,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // gold dust
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R = mulberry(5);
  for (let i = 0; i < 70; i++) { const x = (R() * W + t * 10 * (R() + .3)) % W, y = (R() * H - t * 8) % H, yy = y < 0 ? y + H : y; ctx.fillStyle = `rgba(210,162,74,${(.08 + .09 * Math.sin(t * 2 + i)).toFixed(2)})`; ctx.beginPath(); ctx.arc(x, yy, 1 + R() * 1.3, 0, TAU); ctx.fill(); } ctx.restore();

  // scrolling prayer — settle so the closing line rests centred, then hold
  const blockH = LINES.length * LH;
  const prog = eio(seg(t, 1.5, DUR - 4));
  const topStart = H * 0.9, topEnd = H / 2 - blockH + LH * 0.5;   // last line ends centred
  const top = lerp(topStart, topEnd, prog);
  ctx.save(); ctx.textAlign = 'center';
  for (let i = 0; i < LINES.length; i++) {
    const y = top + i * LH; if (y < -60 || y > H + 60) continue;
    // fade near top/bottom edges of the readable band
    const a = clamp(Math.min((y - 90) / 140, (H - 120 - y) / 140)) ** .9;
    if (a <= 0.01) continue;
    const last = i === LINES.length - 1;
    ctx.globalAlpha = a; ctx.shadowColor = 'rgba(242,205,130,.4)'; ctx.shadowBlur = last ? 22 : 10;
    ctx.fillStyle = last ? GOLDB : CREAM; ctx.font = `${last ? 50 : 44}px Amiri`;
    ctx.fillText(LINES[i], CX, y);
  }
  ctx.restore(); ctx.shadowBlur = 0;

  // header basmala-style flourish (fixed, fades with the card)
  const ha = env(t, 0, DUR, 1.2, 2);
  ctx.save(); ctx.globalAlpha = ha; ctx.textAlign = 'center'; ctx.fillStyle = GOLD; ctx.font = '34px Aref';
  ctx.fillText('۞', CX, 96); ctx.restore();

  frame();
  // grain + vignette + fades
  ctx.save(); ctx.globalAlpha = .55; ctx.fillStyle = ctx.createPattern(grain(), 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H / 2, H * .4, W / 2, H / 2, H); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const f = 1 - env(t, 0, DUR, .8, 1.2); if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
  reg('dua', 'دعاء الحفظ', ctx, CX - 400, H / 2 - 40, CX + 400, H / 2 + 40);
}

(async () => {
  await Promise.all(['44px Amiri', '50px Amiri', '34px Aref'].map(f => document.fonts.load(f, 'اللهم إني أعوذ بنور قدسك محمد'))).catch(() => {});
  window.DUR = DUR; window.render = render;
  window.TEXTS = t => { render(t); return TX.map(o => ({ ...o })); };
  render(Q.get('t') ? +Q.get('t') : 20);
  window.READY = true;
})();
