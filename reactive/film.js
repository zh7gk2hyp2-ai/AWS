'use strict';
// Directed audio-reactive film. Reads frames.json (analyze.py) and DIRECTS it per the playbook:
// an energy arc shapes the edit — a quiet hook/breath, a build, a drop with beat-bursts and a signature
// full-frame bloom at the global peak, then an outro. Palette grades with the section; tone drives hue.
// render(t) is deterministic — everything is a function of the per-frame analysis + precomputed structure.

const CX = 960, CY = 540;
let DATA = null, FPS = 30, DURv = 20;
let EN = [], MX = 1, CLIMAX = 0, BEATS = [], STRONG = [];
const Q2 = new URLSearchParams(location.search);

function fr(t) { if (!DATA) return null; return DATA.f[clamp(Math.floor(t * FPS), 0, DATA.f.length - 1)]; }
function en(t) { const i = clamp(Math.floor(t * FPS), 0, EN.length - 1); return EN[i] || 0; }
function bnd(t, b) { const f = fr(t); return f ? f[2 + Math.min((DATA.bands||16) - 1, b)] : 0; }
function bass(t) { return (bnd(t,0)+bnd(t,1)+bnd(t,2))/3; }
function treb(t) { return (bnd(t,13)+bnd(t,14)+bnd(t,15))/3; }
function sm(t, f, k=2){let s=0,n=0;for(let d=-k;d<=k;d++){const v=f(t+d/FPS);s+=v;n++;}return s/n;}

// graded palette from tone + section energy; returns an rgba() maker
function pal(t) {
  const e = en(t), warm = clamp(.5 + (bass(t) - treb(t)) * .9);
  // hue journey: intro cool-indigo → build amber → drop bright gold → warm
  const r = (90 + 165 * warm) * (0.5 + 0.6 * e);
  const g = (70 + 110 * warm + 40 * treb(t)) * (0.5 + 0.6 * e);
  const b = (120 + 90 * (1 - warm)) * (0.5 + 0.5 * e);
  return a => `rgba(${r|0},${g|0},${b|0},${a})`;
}

function render(t) {
  t = clamp(t, 0, DURv - 1e-4); TX = [];
  const e = sm(t, en, 3), bs = sm(t, bass), NB = DATA ? DATA.bands : 16;
  const col = pal(t);
  // section weights (continuous → crossfades, no blank frames)
  const wCalm = clamp(1 - e / 0.5), wDrop = clamp((e - 0.5) / 0.4);
  const hook = ss(seg(t, 0, 2.5));                   // opening ignition
  const nearClimax = clamp(1 - Math.abs(t - CLIMAX) / 0.6);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // graded background: dim in the breath, bright in the drop
  ctx.fillStyle = '#050406'; ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(CX, CY, 20, CX, CY, H * (0.45 + e * 0.9));
  g.addColorStop(0, col(.12 + .28 * e)); g.addColorStop(.5, col(.04 + .1 * e)); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // camera: push + bass shake, strongest in the drop
  const z = 1 + .03 * bs + .05 * wDrop, shx = Math.sin(t*90)*bs*5*wDrop, shy = Math.cos(t*83)*bs*5*wDrop;
  ctx.save(); ctx.translate(CX + shx, CY + shy); ctx.scale(z, z); ctx.translate(-CX, -CY);

  const R0 = 150;
  // CALM look (hook/breath): a lone breathing core + a thin halo — minimal, so the drop lands
  if (wCalm > 0.02 || hook < 1) {
    ctx.save(); ctx.translate(CX, CY); ctx.globalCompositeOperation = 'lighter';
    const cr = (70 + 50 * bs) * (0.6 + 0.4 * hook);
    const cg = ctx.createRadialGradient(0,0,0,0,0,cr*2.2); cg.addColorStop(0, col(.5*wCalm + .5*hook)); cg.addColorStop(.5, col(.12)); cg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0,0,cr*2.2,0,TAU); ctx.fill();
    ctx.strokeStyle = col(.4*wCalm); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0,0,cr*1.5,0,TAU); ctx.stroke();
    ctx.restore();
  }
  // MAIN look: radial spectrum (scaled by energy), always present once building
  const main = clamp(e * 1.4 + wDrop);
  if (main > 0.03) {
    const BARS = NB * 4;
    ctx.save(); ctx.translate(CX, CY); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < BARS; i++) { const bi = Math.abs((i + BARS/2) % NB); const v = sm(t, tt => bnd(tt, bi), 1);
      const a = i/BARS*TAU - Math.PI/2 + t*.1; const len = (14 + v*240) * main;
      ctx.strokeStyle = col((.3 + .5*v) * main); ctx.lineWidth = (2.5 + 4*v);
      ctx.beginPath(); ctx.moveTo(Math.cos(a)*R0, Math.sin(a)*R0); ctx.lineTo(Math.cos(a)*(R0+len), Math.sin(a)*(R0+len)); ctx.stroke(); }
    // core rim
    const cr = R0*(.82+.12*bs); ctx.strokeStyle = col(.55+.4*bs); ctx.lineWidth = 2+4*bs; ctx.beginPath(); ctx.arc(0,0,cr,0,TAU); ctx.stroke();
    ctx.restore();
  }
  // DROP look: beat rings on STRONG onsets + a particle burst field
  if (wDrop > 0.02) {
    ctx.save(); ctx.translate(CX, CY); ctx.globalCompositeOperation = 'lighter';
    for (const bt of STRONG) { const age = t - bt; if (age < 0 || age > 1.1) continue; const u = age/1.1; const rr = R0 + u*700; ctx.strokeStyle = col((1-u)*.5*wDrop); ctx.lineWidth = 3*(1-u)+1; ctx.beginPath(); ctx.arc(0,0,rr,0,TAU); ctx.stroke(); }
    // radial particle streaks from recent strong beats
    const R = mulberry(9);
    for (const bt of STRONG) { const age = t-bt; if (age<0||age>0.6) continue; const u=age/0.6; for (let k=0;k<10;k++){ const a=R()*TAU, d=u*520; const x=Math.cos(a)*(R0+d), y=Math.sin(a)*(R0+d); ctx.fillStyle=col((1-u)*.6*wDrop); ctx.beginPath(); ctx.arc(x,y,2.5*(1-u)+1,0,TAU); ctx.fill(); } }
    ctx.restore();
  }
  ctx.restore(); // camera

  // SIGNATURE: a full-frame gold bloom at the global peak (the one big moment)
  if (nearClimax > 0.01) { ctx.save(); ctx.globalCompositeOperation='lighter'; const bg = ctx.createRadialGradient(CX,CY,0,CX,CY,H*1.1); bg.addColorStop(0, col(.5*nearClimax)); bg.addColorStop(.4, col(.18*nearClimax)); bg.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=bg; ctx.fillRect(0,0,W,H); ctx.restore(); }

  // energy dust
  ctx.save(); ctx.globalCompositeOperation='lighter'; const R=mulberry(5);
  for(let i=0;i<70;i++){const x=(R()*W+t*12*(R()+.3))%W,y=(R()*H-t*9)%H,yy=y<0?y+H:y; ctx.fillStyle=col((.04+.16*e)*(0.5+0.5*Math.sin(t*3+i))); ctx.beginPath(); ctx.arc(x,yy,1+R()*1.5,0,TAU); ctx.fill();} ctx.restore();

  // grade: subtle grain + vignette + in/out fades (no hard cuts)
  const v = ctx.createRadialGradient(CX,CY,H*.42,CX,CY,H*1.05); v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,'rgba(0,0,0,.62)'); ctx.fillStyle=v; ctx.fillRect(0,0,W,H);
  const f = 1 - env(t, 0, DURv, .5, .7); if (f>0){ctx.fillStyle=`rgba(0,0,0,${f})`; ctx.fillRect(0,0,W,H);}
}

(async () => {
  const url = Q2.get('data') || 'frames.json';
  try { DATA = await (await fetch(url)).json(); } catch(e){ DATA = {f:[[0,0]],fps:30,bands:16,dur:5}; }
  FPS = DATA.fps; DURv = DATA.dur;
  // energy envelope (smoothed) + climax + strong beats (top flux onsets)
  const N = DATA.f.length; const raw = DATA.f.map(r=>r[0]);
  EN = raw.map((_,i)=>{let s=0,n=0;for(let d=-4;d<=4;d++){const j=i+d;if(j>=0&&j<N){s+=raw[j];n++;}}return s/n;});
  MX = Math.max(...EN, 1e-6); EN = EN.map(x=>x/MX);
  CLIMAX = EN.indexOf(Math.max(...EN))/FPS;
  BEATS = DATA.f.map((r,i)=>r[1]?i/FPS:-1).filter(x=>x>=0);
  // "strong" beats = beats landing where energy is above its median (so the drop bursts, the breath doesn't)
  const med = [...EN].sort((a,b)=>a-b)[Math.floor(N/2)] || 0.3;
  STRONG = BEATS.filter(bt => EN[clamp(Math.floor(bt*FPS),0,N-1)] > Math.max(0.42, med));
  window.DUR = DURv; window.render = render; window.TEXTS = () => [];
  render(Q.get('t') ? +Q.get('t') : CLIMAX);
  window.READY = true;
})();
