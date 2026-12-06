/* =====================================================================
   SCENES 1–7
   ===================================================================== */
'use strict';
const A = () => CONFIG.artists;
const artist = id => CONFIG.artists.find(a => a.id === id);
const letters = (w, cls = '') => [...w].map((c, i) => c === ' ' ? '<span class="sp"> </span>' : `<span class="ltr ${cls}" style="--i:${i}">${esc(c)}</span>`).join('');

/* ============ 1. CINEMATIC OPENING ============ */
scene({
  id: 'open', steps: 4,
  build(r) {
    r.innerHTML = `<div class="op">
      <div class="op-hz"></div>
      <div class="op-eyebrow rv"><span class="foil-text">Wrapped</span> 2026</div>
      <div class="op-lead rv">Your top genre was</div>
      <h1 class="op-t1 disp">${letters('TEXAS', 'foil-text')}</h1>
      <h1 class="op-t2 disp">${[...'COUNTRY'].map((c, i) => `<span class="ltr${c === 'O' && i === 1 ? ' the-o' : ''}" style="--i:${i}">${c}</span>`).join('')}</h1>
      <div class="op-years disp rv">${esc(CONFIG.years)}</div>
    </div>`;
  },
  enter() { BG.mood('dark', 0); },
  show(s, dir, inst) {
    const r = this.root; r.classList.toggle('inst', !!inst);
    on($('.op-hz', r), s >= 0); on($('.op-eyebrow', r), s >= 0);
    on($('.op-lead', r), s >= 1); on($('.op-t1', r), s >= 2); on($('.op-t2', r), s >= 3); on($('.op-years', r), s >= 3);
    BG.mood(s >= 2 ? 'open' : 'dark', inst ? 0 : 1400);
    if (!inst && s === 2) { punch(320, 10); flash(.5); }
    if (!inst && s === 3) punch(200, 4);
    if (inst) requestAnimationFrame(() => r.classList.remove('inst'));
  },
  leave(dir) { if (dir > 0) { const o = $('.the-o', this.root); const rc = rectOf(o); HAND.o = { x: rc.cx, y: rc.cy, r: rc.h * .36 }; } },
  frame(t, dt, x) {
    if (this.step < 2) return; // drifting holo motes behind the type
    x.save(); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++) { const k = i * 97.3, px = (k * 13.7 + t * .01 * (1 + i % 3)) % 2000 - 40, py = 140 + (k * 7.1) % 820 + Math.sin(t * .0007 + i) * 14; const c = palAt(i / 40 + t * .00005); x.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},.35)`; x.beginPath(); x.arc(px, py, 1.5 + (i % 4), 0, 7); x.fill(); }
    x.restore();
  }
});

/* ============ 2. GEOGRAPHIC ORIGINS — Audio Twin globe ============ */
const G = { p: { R: 360, cx: 960, cy: 560, lon: -40, lat: 20, land: 0, orb: 1, spin: 22, scan: 1, states: 0, alpha: 1 }, hl: { Texas: { a: 0, draw: 0 }, Oklahoma: { a: 0, draw: 0 } }, pts: null, states: [] };
{
  const W = GEO.w, H = GEO.h, raw = atob(GEO.mask), bits = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bits[i] = raw.charCodeAt(i);
  const sl = [], cl = [], lo = [], hh = [];
  for (let y = 0; y < H; y++) { const lat = 90 - (y + .5) * 180 / H, lr = lat * Math.PI / 180; const step = Math.max(1, Math.round(1 / Math.max(.15, Math.cos(lr))));
    for (let x = 0; x < W; x++) { if (x % step) continue; const i = y * W + x; if (bits[i >> 3] >> (i & 7) & 1) { const lon = -180 + (x + .5) * 360 / W; sl.push(Math.sin(lr)); cl.push(Math.cos(lr)); lo.push(lon * Math.PI / 180); hh.push(((lon + 180) / 360 * 2 + (lat + 90) / 180 * 1.3)); } } }
  G.pts = { sl: Float32Array.from(sl), cl: Float32Array.from(cl), lo: Float32Array.from(lo), h: Float32Array.from(hh), n: sl.length };
  for (const name in GEO.states) G.states.push({ name, rings: GEO.states[name].map(r => r.map(([a, b]) => { const la = b * Math.PI / 180; return [Math.sin(la), Math.cos(la), a * Math.PI / 180]; })) });
}
const GCOL = []; for (let h = 0; h < 16; h++) { const c = palAt(h / 16); for (let b = 0; b < 4; b++) { const k = .32 + .68 * (b + 1) / 4; GCOL.push(`rgb(${c[0] * k | 0},${c[1] * k | 0},${c[2] * k | 0})`); } }
G.project = function (lonD, latD) { const p = this.p, l0 = p.lon * Math.PI / 180, f0 = p.lat * Math.PI / 180, la = latD * Math.PI / 180, dl = lonD * Math.PI / 180 - l0, cd = Math.cos(dl); const z = Math.sin(f0) * Math.sin(la) + Math.cos(f0) * Math.cos(la) * cd; return { x: p.cx + p.R * Math.cos(la) * Math.sin(dl), y: p.cy - p.R * (Math.cos(f0) * Math.sin(la) - Math.sin(f0) * Math.cos(la) * cd), z }; };
G.draw = function (x, t, dt) {
  const p = this.p; p.lon += p.spin * dt; if (p.R < 2) return; const R = p.R, cx = p.cx, cy = p.cy;
  x.save();
  const big = R > 1500; // zoomed: no sphere shading
  if (!big) {
    x.globalCompositeOperation = 'lighter'; { const g = x.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.25); g.addColorStop(0, 'rgba(127,184,255,0)'); g.addColorStop(.12, 'rgba(127,184,255,.3)'); g.addColorStop(1, 'rgba(127,184,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R * 1.25, 0, 7); x.fill(); }
    x.globalCompositeOperation = 'source-over';
    { const g = x.createRadialGradient(cx - R * .35, cy - R * .4, R * .05, cx, cy, R); g.addColorStop(0, '#1d1a36'); g.addColorStop(1, '#060609'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); }
    if (p.orb > .01 && x.createConicGradient) {
      x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip(); const a0 = x.globalAlpha;
      const g = x.createConicGradient(t * .0004, cx, cy); ['#C6F432', '#7FB8FF', '#8A3FFC', '#FF6B5A', '#C6F432'].forEach((c, i) => g.addColorStop(i / 4, c)); x.globalAlpha = a0 * p.orb * .9; x.fillStyle = g; x.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      const g2 = x.createConicGradient(-t * .0007, cx + R * .2, cy - R * .1); ['#FF6B5A', '#C6F432', '#8A3FFC', '#7FB8FF', '#FF6B5A'].forEach((c, i) => g2.addColorStop(i / 4, c)); x.globalCompositeOperation = 'screen'; x.globalAlpha = a0 * p.orb * .35; x.fillStyle = g2; x.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      x.globalCompositeOperation = 'source-over'; const s = x.createRadialGradient(cx - R * .35, cy - R * .4, R * .02, cx, cy, R * 1.05); s.addColorStop(0, 'rgba(255,255,255,.6)'); s.addColorStop(.3, 'rgba(255,255,255,0)'); s.addColorStop(.75, 'rgba(0,0,0,.25)'); s.addColorStop(1, 'rgba(0,0,0,.8)'); x.globalAlpha = a0 * p.orb; x.fillStyle = s; x.fillRect(cx - R, cy - R, 2 * R, 2 * R); x.restore();
    }
  }
  const l0 = p.lon * Math.PI / 180, f0 = p.lat * Math.PI / 180, sf = Math.sin(f0), cf = Math.cos(f0), a0 = x.globalAlpha;
  if (p.land > .01) {
    const P = this.pts, n = P.n, sz = clamp(R * .0047, 1.1, 9), hs = sz / 2, buckets = GCOL.map(() => []), tt = t * .00005;
    for (let i = 0; i < n; i++) { const dl = P.lo[i] - l0, cd = Math.cos(dl), z = sf * P.sl[i] + cf * P.cl[i] * cd; if (z < .03) continue; const sx = cx + R * P.cl[i] * Math.sin(dl); if (sx < -10 || sx > 1930) continue; const sy = cy - R * (cf * P.sl[i] - sf * P.cl[i] * cd); if (sy < -10 || sy > 1090) continue; const h = (P.h[i] + tt + z * .35) % 1; buckets[((h * 16) | 0) * 4 + Math.min(3, (z * 4) | 0)].push(sx - hs, sy - hs); }
    x.globalAlpha = a0 * p.land * (1 - .55 * p.states); for (let k = 0; k < buckets.length; k++) { const b = buckets[k]; if (!b.length) continue; x.fillStyle = GCOL[k]; for (let j = 0; j < b.length; j += 2) x.fillRect(b[j], b[j + 1], sz, sz); } x.globalAlpha = a0;
  }
  if (p.states > .01) {
    x.lineJoin = 'round';
    for (const s of this.states) {
      const h = this.hl[s.name]; const paths = []; let L = 0;
      for (const r of s.rings) { const pts = []; for (const [sl, cl, lo] of r) { const dl = lo - l0, cd = Math.cos(dl), z = sf * sl + cf * cl * cd; if (z < 0) continue; pts.push(cx + R * cl * Math.sin(dl), cy - R * (cf * sl - sf * cl * cd)); } for (let j = 2; j < pts.length; j += 2) L += Math.hypot(pts[j] - pts[j - 2], pts[j + 1] - pts[j - 1]); paths.push(pts); }
      x.beginPath(); for (const pts of paths) { for (let j = 0; j < pts.length; j += 2) j ? x.lineTo(pts[j], pts[j + 1]) : x.moveTo(pts[j], pts[j + 1]); x.closePath(); }
      if (h && h.a > .01) {
        const c = s.name === 'Texas' ? COL.lime : COL.coral;
        if (s.name === 'Texas' && x.createConicGradient) { const g = x.createConicGradient(t * .0003, cx, cy); ['#C6F432', '#7FB8FF', '#8A3FFC', '#FF6B5A', '#C6F432'].forEach((q, i) => g.addColorStop(i / 4, q)); x.globalAlpha = a0 * .2 * h.a * p.states; x.fillStyle = g; x.fill(); x.globalAlpha = a0; }
        else { x.fillStyle = rgba(c, .1 * h.a * p.states); x.fill(); }
        x.setLineDash([L * h.draw, L + 10]); x.strokeStyle = rgba(c, .95 * h.a * p.states); x.lineWidth = s.name === 'Texas' ? 4 : 2.5; x.shadowColor = c; x.shadowBlur = 18; x.stroke(); x.shadowBlur = 0; x.setLineDash([]);
      } else { x.strokeStyle = `rgba(242,241,238,${.14 * p.states})`; x.lineWidth = 1.2; x.stroke(); }
    }
  }
  if (p.scan > .01 && !big) {
    x.save(); x.globalCompositeOperation = 'lighter'; const ph = (t * .00033) % 1; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip();
    const bx = cx + R * Math.sin((ph * 2 - 1) * Math.PI / 2); const g = x.createLinearGradient(bx - R * .15, 0, bx + R * .15, 0); g.addColorStop(0, 'rgba(127,184,255,0)'); g.addColorStop(.5, `rgba(200,225,255,${.35 * p.scan})`); g.addColorStop(1, 'rgba(127,184,255,0)'); x.fillStyle = g; x.fillRect(bx - R * .15, cy - R, R * .3, 2 * R); x.restore();
    x.strokeStyle = `rgba(127,184,255,${.45 * p.scan})`; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, cy, R * 1.2, R * .26, -.32, 0, 7); x.stroke();
    const a = t * .0012; x.fillStyle = `rgba(242,241,238,${p.scan})`; x.beginPath(); x.arc(cx + Math.cos(a) * R * 1.2 * Math.cos(-.32) - Math.sin(a) * R * .26 * Math.sin(-.32), cy + Math.cos(a) * R * 1.2 * Math.sin(-.32) + Math.sin(a) * R * .26 * Math.cos(-.32), 7, 0, 7); x.fill();
  }
  x.restore();
};
function pulseMarker(x, px, py, c, a, t, big = 1) {
  if (a < .01) return; x.save(); x.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 2; k++) { const ph = ((t / 1600) + k * .5) % 1; x.strokeStyle = c; x.globalAlpha *= 1; x.globalAlpha = a * (1 - ph) * .9; x.lineWidth = 3; x.beginPath(); x.arc(px, py, (12 + ph * 70) * big, 0, 7); x.stroke(); }
  x.globalAlpha = a; x.fillStyle = c; x.shadowColor = c; x.shadowBlur = 24; x.beginPath(); x.arc(px, py, 11 * big, 0, 7); x.fill(); x.shadowBlur = 0; x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py, 4.5 * big, 0, 7); x.fill(); x.restore();
}
const S_GLOBE = scene({
  id: 'globe', steps: () => 2 + CONFIG.places.length + 1,
  mk: [],
  build(r) {
    const P = CONFIG.places;
    r.innerHTML = `<div class="gl">
      <div class="gl-head"><div class="gl-ey rv">Your genre's</div><div class="gl-t disp rv"><span class="g0">Audio Twin</span><span class="g1 foil-text">Texas</span></div></div>
      ${P.map((p, i) => `<div class="gpl" data-i="${i}">${ASSET.has(p.img) ? `<div class="lens">${IMG(p.img, '50% 50%')}</div>` : ''}<div class="gpl-t"><b class="disp">${esc(p.name)}</b><span>${esc(p.idea)}</span></div></div>`).join('')}
      ${CONFIG.hometowns.map(h => { const a = artist(h.id); return a && ASSET.has(a.img) ? `<div class="ght" data-id="${h.id}">${IMG(a.img, a.focus)}</div>` : ''; }).join('')}
      <div class="gl-end disp rv">Six artists. <span class="foil-text">One circuit.</span></div>
    </div>`;
    this.mk = P.map(() => ({ a: 0 }));
  },
  enter(dir) {
    const p = G.p;
    if (dir > 0 && HAND.o) { Object.assign(p, { cx: HAND.o.x, cy: HAND.o.y, R: HAND.o.r, orb: 1, land: 0, states: 0, scan: 0, spin: 60, lat: 20 }); tw(p, { cx: 1300, cy: 580, R: 340 }, 1400, 'arrive'); tw(p, { scan: 1 }, 900, 'glide', 600); tw(p, { spin: 22 }, 1600, 'glide'); }
    BG.mood('blue', 1200);
  },
  show(s, dir, inst) {
    const r = this.root, p = G.p, P = CONFIG.places, d = inst ? 0 : 1;
    const pi = s - 2; // place index
    on($('.gl-ey', r), s <= 1); on($('.gl-t', r), s <= 1); $('.gl-t', r).classList.toggle('found', s >= 1);
    on($('.gl-end', r), s === P.length + 2);
    if (s === 0) {
      tw(G.hl.Texas, { a: 0, draw: 0 }, 400 * d); tw(p, { orb: 1, land: 0, states: 0, scan: 1, R: 340, cx: 1300, cy: 580, lat: 20 }, 1200 * d, 'glide'); p.spin = 22;
    } else if (s === 1) {
      p.spin = 0; const target = -99.3, cur = ((p.lon % 360) + 540) % 360 - 180; let delta = target - cur; if (dir > 0 && !inst) delta -= 360; p.lon = cur;
      tw(p, { lon: cur + delta + (inst ? 0 : 0), lat: 31.3, orb: .15, land: 1, states: 1, scan: 0, R: 380, cx: 1180, cy: 560 }, 2200 * d, 'arrive');
      if (inst) p.lon = target; tw(G.hl.Texas, { a: 1, draw: 1 }, 1600 * d, 'glide', 900 * d); tw(G.hl.Oklahoma, { a: 0, draw: 0 }, 300 * d);
    } else {
      p.spin = 0; const ok = pi >= 0 && P[pi] && P[pi].border;
      tw(p, { lon: -99.2, lat: ok ? 32.6 : 31.2, R: ok ? 3900 : 4300, cx: 1000, cy: ok ? 600 : 560, orb: 0, land: .25, states: 1, scan: 0 }, (s === 2 ? 2200 : 1200) * d, 'glide');
      tw(G.hl.Texas, { a: 1, draw: 1 }, 600 * d); tw(G.hl.Oklahoma, { a: ok || s === P.length + 2 ? 1 : 0, draw: ok || s === P.length + 2 ? 1 : 0 }, 1200 * d, 'glide');
    }
    this.mk.forEach((m, i) => tw(m, { a: i <= pi || s === P.length + 2 ? (i === pi ? 1 : .55) : 0 }, 500 * d, 'arrive', i === pi ? 400 * d : 0));
    $$('.gpl', r).forEach(el => { const i = +el.dataset.i; on(el, i === pi); });
    $$('.ght', r).forEach((el, i) => { el.style.transitionDelay = (s === P.length + 2 ? 200 + i * 90 : 0) + 'ms'; on(el, s === P.length + 2); });
    this.route = s === P.length + 2 ? (this.route || 0) : 0; if (s === P.length + 2) { this.routeA = { v: 0 }; tw(this.routeA, { v: 1 }, inst ? 0 : 1800, 'glide', 200); }
    if (!inst && s === 1) punch(240, 0);
  },
  frame(t, dt, x, va) {
    G.draw(x, t, dt); const P = CONFIG.places;
    // route between the Texas places (the live circuit)
    if (this.step === P.length + 2 && this.routeA) {
      const pts = P.filter(p => !p.border).map(p => G.project(p.lon, p.lat)); const order = [3, 4, 0, 1, 2].map(i => pts[i]).filter(Boolean);
      x.save(); x.globalAlpha = va * .9; x.strokeStyle = COL.lime; x.lineWidth = 3; x.shadowColor = COL.lime; x.shadowBlur = 16; x.setLineDash([2, 14]); x.lineDashOffset = -t * .03; x.beginPath();
      order.forEach((q, i) => i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y)); x.stroke();
      const ok = G.project(P[5].lon, P[5].lat), fw = pts[0]; x.strokeStyle = COL.coral; x.shadowColor = COL.coral; x.beginPath(); x.moveTo(fw.x, fw.y); x.lineTo(ok.x, ok.y); x.stroke(); x.restore();
    }
    P.forEach((p, i) => { const q = G.project(p.lon, p.lat); pulseMarker(x, q.x, q.y, col(p.col), this.mk[i].a * va, t, this.mk[i].a > .9 ? 1.15 : .8); });
    // DOM followers
    const r = this.root; if (!r.classList.contains('on')) return;
    $$('.gpl', r).forEach(el => { const p = P[+el.dataset.i], q = G.project(p.lon, p.lat); const right = q.x < 1180; el.style.transform = `translate(${q.x}px,${q.y}px)`; el.classList.toggle('left', !right); });
    $$('.ght', r).forEach(el => { const h = CONFIG.hometowns.find(z => z.id === el.dataset.id); const q = G.project(h.lon, h.lat); el.style.transform = `translate(${q.x}px,${q.y}px)`; });
  }
});

/* ============ 3. HISTORICAL FOUNDATIONS — five streams braid ============ */
const CONF = { x: 1020, y: 560 };
function streamPath(rt) { const [x0, y0] = rt.from; return [[x0, y0], [lerp(x0, CONF.x, .45) + (y0 < 540 ? 120 : -60), lerp(y0, CONF.y, .15)], [lerp(x0, CONF.x, .75), lerp(y0, CONF.y, .85)], [CONF.x, CONF.y]]; }
function bzAt(P, u) { const m = 1 - u; return [m * m * m * P[0][0] + 3 * m * m * u * P[1][0] + 3 * m * u * u * P[2][0] + u * u * u * P[3][0], m * m * m * P[0][1] + 3 * m * m * u * P[1][1] + 3 * m * u * u * P[2][1] + u * u * u * P[3][1]]; }
scene({
  id: 'roots', steps: () => CONFIG.roots.length + 1,
  build(r) {
    const R = CONFIG.roots;
    this.st = R.map(() => ({ p: 0, a: 0 })); this.braid = { v: 0 };
    r.innerHTML = `<div class="rt">
      ${R.map((rt, i) => { const P = streamPath(rt), [lx, ly] = bzAt(P, .34); return `<div class="rt-l" data-i="${i}" style="left:${lx}px;top:${ly}px;--c:${rt.col}">${ASSET.has(rt.img) ? `<div class="rt-img">${IMG(rt.img, rt.focus || '50% 30%')}</div>` : ''}<div class="rt-tx"><b class="disp">${esc(rt.label)}</b><span>${esc(rt.sub)}</span></div></div>`; }).join('')}
      <div class="rt-end disp rv">Five roots. <span class="foil-text">One Texas sound.</span></div>
    </div>`;
  },
  enter() { BG.mood('even', 1200); },
  show(s, dir, inst) {
    const r = this.root, N = CONFIG.roots.length, d = inst ? 0 : 1;
    this.st.forEach((st, i) => tw(st, { p: i <= s ? 1 : 0, a: i <= s ? 1 : 0 }, (i === s ? 1800 : 500) * d, 'glide'));
    tw(this.braid, { v: s >= N ? 1 : 0 }, 1600 * d, 'glide', s >= N ? 300 * d : 0);
    $$('.rt-l', r).forEach(el => { const i = +el.dataset.i; on(el, i <= s && s < N); el.classList.toggle('cur', i === s); });
    on($('.rt-end', r), s >= N);
  },
  leave(dir) { if (dir > 0) HAND.braid = true; },
  frame(t, dt, x, va) {
    const R = CONFIG.roots; x.save(); x.globalCompositeOperation = 'lighter';
    R.forEach((rt, i) => {
      const st = this.st[i]; if (st.a < .01) return; const P = streamPath(rt), c = hex2rgb(rt.col);
      x.globalAlpha = va * st.a * .5; x.strokeStyle = rt.col; x.lineWidth = 3; x.shadowColor = rt.col; x.shadowBlur = 20; x.beginPath();
      for (let k = 0; k <= 60 * st.p; k++) { const [px, py] = bzAt(P, k / 60); k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.shadowBlur = 0;
      for (let k = 0; k < 90; k++) { const u = ((k / 90) + t * .00012 * (1 + (k % 5) * .15)) % 1; if (u > st.p) continue; const [px, py] = bzAt(P, u); const off = Math.sin(k * 12.9 + t * .002) * 16 * (1 - u); x.globalAlpha = va * st.a * (.25 + .6 * Math.sin(u * Math.PI)); x.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; x.beginPath(); x.arc(px + off, py - off * .6, 2 + (k % 3), 0, 7); x.fill(); }
    });
    const b = this.braid.v; if (b > .01) {
      const x0 = CONF.x, x1 = lerp(x0, 1980, b);
      R.forEach((rt, i) => { x.globalAlpha = va * .9; x.strokeStyle = rt.col; x.lineWidth = 5; x.shadowColor = rt.col; x.shadowBlur = 14; x.beginPath(); for (let px = x0; px <= x1; px += 6) { const ph = (px - x0) * .022 - t * .004 + i * Math.PI * 2 / R.length; const amp = 34 * Math.min(1, (px - x0) / 120); const py = CONF.y + Math.sin(ph) * amp; px === x0 ? x.moveTo(px, py) : x.lineTo(px, py); } x.stroke(); });
      x.shadowBlur = 0; x.globalAlpha = va * b; const g = x.createRadialGradient(x0, CONF.y, 0, x0, CONF.y, 120); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(x0, CONF.y, 120, 0, 7); x.fill();
    }
    x.restore();
  }
});


/* ============ 4. TIME MACHINE — frequency dial, changing media ============ */
const DISC = {
  p: { r: 330, cx: 560, cy: 500, mix: 1, bump: 1, spiral: 0 }, rot: 0, cur: null, prev: null,
  set(era, inst) { this.prev = this.cur; this.cur = era; this.p.mix = inst ? 1 : 0; if (!inst) { tw(this.p, { mix: 1 }, 800, 'glide', 120); this.p.bump = .86; tw(this.p, { bump: 1 }, 900, 'spring', 120); } },
  speed(m) { return { shellac: 3.2, jukebox: 1.9, lp: 1.1, cd: 2.6, burn: 2.6, phone: 0 }[m] || 1; },
  draw(x, t, dt, va) {
    if (!this.cur) return; this.rot += this.speed(this.cur.medium) * dt; const p = this.p;
    x.save(); x.translate(p.cx, p.cy); x.scale(p.bump, p.bump);
    if (this.prev && p.mix < 1) { x.globalAlpha = va * (1 - p.mix); this.med(x, this.prev, t); }
    x.globalAlpha = va * p.mix; this.med(x, this.cur, t); x.restore();
  },
  label(x, r, era) {
    const im = imgEl(era.label); x.save(); x.rotate(this.rot); x.beginPath(); x.arc(0, 0, r, 0, 7); x.clip();
    if (im) { const s = Math.max(2 * r / im.naturalWidth, 2 * r / im.naturalHeight); x.drawImage(im, -im.naturalWidth * s / 2, -im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s); }
    else { x.fillStyle = col(era.col); x.fillRect(-r, -r, 2 * r, 2 * r); }
    x.restore(); x.fillStyle = '#08080c'; x.beginPath(); x.arc(0, 0, r * .07, 0, 7); x.fill();
  },
  grooves(x, r0, r1, n, a) { x.strokeStyle = `rgba(255,255,255,${a})`; x.lineWidth = 1.2; for (let k = 0; k < n; k++) { x.beginPath(); x.arc(0, 0, lerp(r0, r1, k / n), 0, 7); x.stroke(); } },
  sheen(x, r, c1, c2) { if (!x.createConicGradient) return; const s = x.createConicGradient(-.7, 0, 0); s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(.06, 'rgba(255,255,255,.22)'); s.addColorStop(.12, 'rgba(255,255,255,0)'); s.addColorStop(.5, 'rgba(255,255,255,0)'); s.addColorStop(.56, c1); s.addColorStop(.62, c2); s.addColorStop(.68, 'rgba(255,255,255,0)'); x.fillStyle = s; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); },
  med(x, era, t) {
    const r = this.p.r, m = era.medium;
    if (m === 'shellac' || m === 'lp' || m === 'jukebox') {
      const g = x.createRadialGradient(0, 0, r * .3, 0, 0, r); g.addColorStop(0, m === 'shellac' ? '#211915' : '#1c1c22'); g.addColorStop(1, '#050507'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill();
      this.grooves(x, r * (m === 'jukebox' ? .5 : .38), r * .97, m === 'shellac' ? 70 : 46, m === 'shellac' ? .035 : .05);
      this.sheen(x, r, m === 'lp' ? 'rgba(138,63,252,.18)' : 'rgba(198,244,50,.12)', 'rgba(127,184,255,.14)');
      if (m === 'jukebox') { x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = COL.coral; x.lineWidth = 6; x.shadowColor = COL.coral; x.shadowBlur = 40 + 20 * Math.sin(t * .02) * (Math.sin(t * .0031) > .7 ? 1 : 0); x.beginPath(); x.arc(0, 0, r * 1.06, 0, 7); x.stroke(); x.restore(); this.label(x, r * .44, era); x.fillStyle = '#08080c'; x.beginPath(); x.arc(0, 0, r * .19, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, r * .19, 0, 7); x.stroke(); }
      else this.label(x, r * (m === 'lp' ? .36 : .3), era);
      x.strokeStyle = 'rgba(127,184,255,.3)'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke();
    } else if (m === 'cd' || m === 'burn') {
      const g = x.createRadialGradient(0, 0, r * .2, 0, 0, r); g.addColorStop(0, m === 'cd' ? '#e8ebf2' : '#b9d6d2'); g.addColorStop(1, m === 'cd' ? '#8d93a3' : '#3a6f78'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill();
      if (x.createConicGradient) { x.save(); x.rotate(this.rot * .15); const c = x.createConicGradient(0, 0, 0); ['#C6F432', '#7FB8FF', '#8A3FFC', '#FF6B5A', '#C6F432', '#7FB8FF', '#8A3FFC', '#FF6B5A', '#C6F432'].forEach((q, i) => c.addColorStop(i / 8, q)); x.globalCompositeOperation = m === 'cd' ? 'multiply' : 'overlay'; x.fillStyle = c; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.restore(); x.globalCompositeOperation = 'source-over'; }
      if (m === 'burn') { x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 1; for (let k = 0; k < 12; k++) { x.beginPath(); x.arc(0, 0, r * (.5 + k * .04), 0, 7); x.stroke(); } }
      x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.arc(0, 0, r * .36, 0, 7); x.fill(); this.label(x, r * .33, era); x.fillStyle = '#08080c'; x.beginPath(); x.arc(0, 0, r * .12, 0, 7); x.fill();
    } else if (m === 'phone') {
      const w = r * 1.05, h = r * 1.95, rr = 70; x.save(); x.rotate(-.08 + Math.sin(t * .0008) * .02);
      x.fillStyle = '#0c0c12'; x.strokeStyle = 'rgba(242,241,238,.55)'; x.lineWidth = 4; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, rr); x.fill(); x.stroke();
      const im = imgEl(era.label), s0 = w * .78; if (im) { x.save(); x.beginPath(); x.roundRect(-s0 / 2, -h / 2 + 90, s0, s0, 18); x.clip(); x.drawImage(im, -s0 / 2, -h / 2 + 90, s0, s0); x.restore(); }
      // scrolling stream waveform on the phone
      const n = 34; for (let i = 0; i < n; i++) { const v = .25 + .75 * Math.abs(Math.sin(i * .61 + t * .006) * Math.sin(i * .23 - t * .004)); const c = palAt(i / n + t * .0001); x.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`; const bw = s0 / n; x.fillRect(-s0 / 2 + i * bw + 1, h / 2 - 150 - v * 70, bw - 3, v * 140); }
      x.restore();
    }
  }
};
const INSTR = {
  fiddle: '<path d="M30 8v14M24 22c-6 4-6 10-2 13-5 4-5 13 8 17 13-4 13-13 8-17 4-3 4-9-2-13z"/><path d="M27 32h6M27 40h6"/>',
  steel: '<rect x="6" y="20" width="48" height="12" rx="2"/><path d="M10 32v18M50 32v18M6 26h48"/>',
  horns: '<path d="M8 38h18l20-14v28L26 38"/><circle cx="12" cy="38" r="3"/>',
  drums: '<ellipse cx="30" cy="22" rx="20" ry="7"/><path d="M10 22v18c0 4 9 7 20 7s20-3 20-7V22"/><path d="M14 8l10 12M46 8 36 20"/>',
  electric: '<path d="M38 6l4 4-14 16"/><path d="M28 26c-8-2-16 4-14 12 1 6 7 10 14 10 8 0 13-6 12-12l-4-6z"/><circle cx="26" cy="38" r="3"/>',
  acoustic: '<path d="M30 4v22"/><path d="M30 26c-9 0-15 6-13 13-4 5 0 14 13 14s17-9 13-14c2-7-4-13-13-13z"/><circle cx="30" cy="38" r="4"/>',
  bass: '<path d="M32 2v26"/><path d="M32 28c-7 0-11 5-10 10-3 4 0 12 10 12s13-8 10-12c1-5-3-10-10-10z"/>',
  dist: '<path d="M6 30h10l4-14 6 28 6-28 6 28 4-14h12"/>'
};
const ERA_INSTR = { swing: ['fiddle', 'steel', 'horns', 'drums'], tonk: ['steel', 'electric', 'fiddle', 'bass'], outlaw: ['acoustic', 'electric', 'bass', 'drums'], revival: ['fiddle', 'steel', 'acoustic'], regional: ['acoustic', 'electric', 'fiddle', 'drums'], now: ['acoustic', 'electric', 'dist', 'drums'] };
const svgI = (k, extra = '') => `<svg class="ico" viewBox="0 0 60 56" ${extra}>${INSTR[k] || ''}</svg>`;
scene({
  id: 'time', steps: () => CONFIG.eras.length,
  build(r) {
    const E = CONFIG.eras;
    this.needle = new Spr(0, 120, 16); this.spiral = { v: 0 };
    r.innerHTML = `<div class="tm">
      <div class="tm-bgs">${E.map((e, i) => ASSET.has(e.bg) ? `<div class="tm-bg" data-i="${i}">${IMG(e.bg, '50% 25%')}</div>` : '').join('')}</div>
      <div class="tm-tex"></div>
      <div class="tm-info">${E.map((e, i) => `<div class="tm-era" data-i="${i}" style="--c:${col(e.col)}">
          <div class="tm-years disp">${esc(e.years)}</div><div class="tm-genre disp">${esc(e.genre)}</div>
          <div class="tm-cause"><span>${esc(e.cause)}</span><i></i><b>${esc(e.sound)}</b></div>
          <div class="tm-people">${e.people.map(p => `<div class="tm-p">${ASSET.has(p.img) ? `<div class="tm-pi">${IMG(p.img, '50% 25%')}</div>` : ''}<span>${esc(p.last)}</span></div>`).join('')}</div>
        </div>`).join('')}</div>
      <div class="tm-inst">${Object.keys(INSTR).map(k => `<span data-k="${k}">${svgI(k)}</span>`).join('')}</div>
      <div class="tm-dial"><div class="tm-scale">${Array.from({ length: 81 }, (_, i) => `<i class="${i % 10 ? '' : 'mj'}"></i>`).join('')}</div>
        ${E.map((e, i) => `<div class="tm-band" data-i="${i}" style="left:${e.dial[0] * 100}%;width:${(e.dial[1] - e.dial[0]) * 100}%;--c:${col(e.col)}"></div>`).join('')}
        <div class="tm-needle"></div></div>
    </div>`;
  },
  enter(dir) { if (dir > 0 && HAND.braid) { this.spiral.v = 1; tw(this.spiral, { v: 0 }, 1800, 'glide', 200); HAND.braid = false; } },
  show(s, dir, inst) {
    const r = this.root, E = CONFIG.eras, e = E[s];
    DISC.set(e, inst); this.needle.to((e.dial[0] + e.dial[1]) / 2); if (inst) this.needle.set((e.dial[0] + e.dial[1]) / 2);
    $$('.tm-era', r).forEach(el => { const i = +el.dataset.i; on(el, i === s); el.classList.toggle('past', i < s); });
    $$('.tm-bg', r).forEach(el => on(el, +el.dataset.i === s));
    $$('.tm-band', r).forEach(el => { const i = +el.dataset.i; on(el, i <= s); el.classList.toggle('cur', i === s); });
    $$('.tm-inst span', r).forEach(el => { const k = ERA_INSTR[e.id] || []; on(el, k.includes(el.dataset.k)); el.style.transitionDelay = (k.indexOf(el.dataset.k) * 80 + 200) + 'ms'; });
    r.querySelector('.tm').className = 'tm tex-' + e.tex;
    BG.mood({ lime: 'lime', coral: 'coral', purple: 'purple', blue: 'blue' }[e.col] || 'even', inst ? 0 : 1000);
    if (!inst) punch(e.tex === 'poster' ? 380 : 200, e.tex === 'stream' ? 0 : 3);
  },
  frame(t, dt, x, va) {
    const e = CONFIG.eras[this.step]; const r = this.root;
    const nd = $('.tm-needle', r); if (nd) nd.style.left = (this.needle.x * 100) + '%';
    // radio-frequency rings for the broadcast era, signal bars for streaming
    if (e && e.tex === 'radio') { x.save(); x.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { const ph = ((t / 2200) + k / 5) % 1; x.globalAlpha = va * (1 - ph) * .45; x.strokeStyle = COL.lime; x.lineWidth = 2; x.beginPath(); x.arc(DISC.p.cx, DISC.p.cy, DISC.p.r * (1.05 + ph * .9), -Math.PI * .8, -Math.PI * .2); x.stroke(); x.beginPath(); x.arc(DISC.p.cx, DISC.p.cy, DISC.p.r * (1.05 + ph * .9), Math.PI * .2, Math.PI * .8); x.stroke(); } x.restore(); }
    if (e && e.tex === 'road') { x.save(); x.globalAlpha = va * .5; x.strokeStyle = COL.coral; x.lineWidth = 3; x.setLineDash([26, 22]); x.lineDashOffset = -t * .08; x.beginPath(); x.moveTo(0, 860); x.bezierCurveTo(500, 760, 900, 900, 1920, 780); x.stroke(); x.beginPath(); x.moveTo(200, 1080); x.bezierCurveTo(600, 900, 1300, 980, 1920, 880); x.stroke(); x.restore(); }
    DISC.draw(x, t, dt, va);
    // the braid from Scene 3 winds into the record groove
    if (this.spiral.v > .01) { const v = this.spiral.v; x.save(); x.globalCompositeOperation = 'lighter'; CONFIG.roots.forEach((rt, i) => { x.globalAlpha = va * v; x.strokeStyle = rt.col; x.lineWidth = 4; x.beginPath(); for (let a = 0; a < 26; a += .08) { const rr = DISC.p.r * (1 - a / 30) * (1 + v * .8); const ang = a + i * 1.25 - t * .002; const px = DISC.p.cx + Math.cos(ang) * rr + v * (1920 - DISC.p.cx) * (a / 26) * 0, py = DISC.p.cy + Math.sin(ang) * rr; a ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }); x.restore(); }
  }
});

/* ============ 6. ARTIST TRADING CARD PACK ============ */
const CW = 400, CH = 560;
function cardHTML(a, i) {
  return `<div class="card f-${a.foil}" data-i="${i}"><div class="cflip">
    <div class="cface cfront">${IMG(a.img, a.focus, 'cph')}<div class="cfoil"></div><div class="cshine"></div>
      <div class="cinfo"><span class="cno" data-nowc>${String(i + 1).padStart(2, '0')}/06</span><b class="disp">${esc(a.name)}</b><span class="chome">${esc(a.home)}</span><span class="cword">${esc(a.word)}</span></div></div>
    <div class="cface cback"><div class="cfoil"></div><div class="cmark disp" data-nowc>TX</div></div></div></div>`;
}
function fanT(i, n, lift = 0) { const c = (n - 1) / 2, d = i - c; return { x: 960 + d * 205 - CW / 2, y: 470 + d * d * 14 - CH / 2 - lift, z: -Math.abs(d) * 30, rz: d * 7, ry: 0, s: .78 }; }
const tStr = T => `translate3d(${T.x}px,${T.y}px,${T.z || 0}px) rotateZ(${T.rz || 0}deg) rotateY(${T.ry || 0}deg) rotateX(${T.rx || 0}deg) scale(${T.s || 1})`;
function place(el, T, { dur = 900, delay = 0, ease = 'cubic-bezier(.3,1.3,.55,1)', inst = false } = {}) {
  const to = tStr(T); el.getAnimations().forEach(a => a.cancel());
  if (inst) { el.style.transform = to; return; }
  const from = el.style.transform || to; el.style.transform = to;
  el.animate([{ transform: from }, { transform: to }], { duration: dur, delay, easing: ease, fill: 'backwards' });
}
function flip(el, ry, delay = 0, inst = false) { const f = $('.cflip', el); f.style.transition = inst ? 'none' : `transform .9s cubic-bezier(.3,1.25,.5,1) ${delay}ms`; f.style.transform = `rotateY(${ry}deg)`; }
scene({
  id: 'pack', steps: () => CONFIG.artists.length + 3,
  build(r) {
    const As = A();
    r.innerHTML = `<div class="pk"><div class="pk-3d">
      <div class="pack"><div class="pk-body"><div class="pk-foil"></div><div class="pk-crinkle"></div><div class="pk-spec"></div>
        <div class="pk-label"><span class="pk-y" data-nowc>2026</span><b class="disp foil-text">Texas<br>Country</b><span class="pk-n">Six artist cards</span></div><div class="pk-crimp b"></div></div>
        <div class="pk-top"><div class="pk-foil"></div><div class="pk-crinkle"></div><div class="pk-crimp t"></div></div></div>
      ${As.map((a, i) => cardHTML(a, i)).join('')}
    </div><div class="pk-head disp rv">Your 2026 <span class="foil-text">lineup</span></div></div>`;
  },
  enter() { BG.mood('purple', 1200); },
  show(s, dir, inst) {
    const r = this.root, As = A(), n = As.length, pack = $('.pack', r), cards = $$('.card', r), k = s - 2;
    pack.classList.toggle('torn', s >= 1); pack.classList.toggle('gone', s >= 2);
    if (!inst && s === 1 && dir > 0) { flash(.9); punch(300, 8); }
    on($('.pk-head', r), s === n + 2);
    cards.forEach((c, i) => {
      c.classList.toggle('feat', i === k); c.classList.toggle('mini', i !== k);
      if (s === 0) { place(c, { x: 960 - CW / 2, y: 540 - CH / 2 + 40, z: -60, s: .6 }, { inst: true }); flip(c, 180, 0, true); c.classList.remove('out'); return; }
      c.classList.add('out');
      if (s === 1) { place(c, fanT(i, n), { dur: 1100, delay: inst ? 0 : 420 + i * 70, inst }); flip(c, 180, 0, inst); return; }
      if (s === n + 2) { // final collection: two offset rows, all face-up
        const row = i < 3 ? 0 : 1, col = i % 3; place(c, { x: 330 + col * 430 + row * 215 - CW / 2, y: 330 + row * 400 - CH / 2, z: 0, rz: (col - 1) * 3 + (row ? 2 : -2), s: .66 }, { dur: 1000, delay: inst ? 0 : i * 60, inst }); flip(c, 0, inst ? 0 : i * 60, inst); return;
      }
      if (i === k) { place(c, { x: 960 - CW / 2, y: 540 - CH / 2, z: 260, rz: 0, ry: 0, rx: 0, s: 1.22 }, { dur: 1000, inst }); flip(c, 0, inst ? 0 : 250, inst); }
      else { const T = fanT(i, n, 0); T.y += 120; T.s = .62; T.z = -200; place(c, T, { dur: 900, inst }); flip(c, i < k ? 0 : 180, 0, inst); }
    });
    r.classList.toggle('sync', s === n + 2);
  },
  frame(t) {
    // floating sealed pack + moving specular light
    const r = this.root; if (!r.classList.contains('on')) return; const pack = $('.pack', r);
    if (pack && this.step === 0) pack.style.transform = `translate(-50%,-50%) translateY(${Math.sin(t * .0016) * 14}px) rotateY(${Math.sin(t * .0007) * 14}deg) rotateX(${Math.cos(t * .0009) * 6}deg)`;
    r.style.setProperty('--sx', (50 + Math.sin(t * .0009) * 50) + '%'); r.style.setProperty('--ha', (t * .03 % 360) + 'deg');
  }
});

/* ============ 5. MUSICAL EVOLUTION — documented vs similar threads ============ */
const KIND = { doc: 'Documented', link: 'Connected', style: 'Similar' };
scene({
  id: 'threads', steps: () => CONFIG.threadOrder.length + 2,
  pos() {
    const P = {}, past = CONFIG.past, now = CONFIG.threadOrder.map(id => artist(id));
    past.forEach((a, i) => P[a.id] = { x: 300 + (i % 2) * 150, y: 120 + i * (840 / (past.length - 1)), r: 50, past: true });
    now.forEach((a, i) => P[a.id] = { x: 1540 - (i % 2) * 150, y: 150 + i * (780 / (now.length - 1)), r: 70 });
    return P;
  },
  build(r) {
    const P = this.pos(), L = CONFIG.links;
    const path = l => { const a = P[l.from], b = P[l.to]; if (!a || !b) return ''; if (!a.past && !b.past) { const mx = Math.max(a.x, b.x) + 230; return `M${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`; } const mx = (a.x + b.x) / 2; return `M${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`; };
    const nodes = [...CONFIG.past.map(a => ({ ...a, img: a.img })), ...CONFIG.threadOrder.map(id => artist(id))];
    r.innerHTML = `<div class="th">
      <svg class="th-svg" viewBox="0 0 1920 1080">${L.map((l, i) => `<g class="lk k-${l.kind}" data-i="${i}" data-a="${l.from}" data-b="${l.to}">${l.kind === 'link' ? `<path class="o" d="${path(l)}" pathLength="1"/><path class="in" d="${path(l)}" pathLength="1"/>` : `<path d="${path(l)}" pathLength="1"/>`}</g>`).join('')}</svg>
      ${nodes.map(a => { const p = P[a.id]; if (!p) return ''; const has = ASSET.has(a.img); return `<div class="nd${p.past ? ' past' : ''}${has ? '' : ' noimg'}" data-id="${a.id}" style="left:${p.x}px;top:${p.y}px;--r:${p.r}px">${has ? IMG(a.img, a.focus || '50% 25%') : ''}<span>${esc(a.last)}</span></div>`; }).join('')}
      <div class="th-legend"><span class="lg doc"><i></i>Documented</span><span class="lg link"><i></i>Connected</span><span class="lg style"><i></i>Similar</span></div>
      <div class="th-head disp"><span class="h0">Where today's sound <span class="foil-text">comes from</span></span><span class="h1">Same roots. <span class="foil-text">Different branches.</span></span></div>
    </div>`;
  },
  enter() { BG.mood('purple', 1200); },
  show(s, dir, inst) {
    const r = this.root, O = CONFIG.threadOrder, N = O.length, cur = s >= 1 && s <= N ? O[s - 1] : null, all = s === N + 1;
    on($('.th-legend', r), true); on($('.th-head .h0', r), s === 0); on($('.th-head .h1', r), all);
    const hit = new Set(); if (cur) hit.add(cur);
    $$('.lk', r).forEach(g => { const mine = cur && (g.dataset.a === cur || g.dataset.b === cur); if (mine) { hit.add(g.dataset.a); hit.add(g.dataset.b); } g.classList.toggle('on', !!mine || all); g.classList.toggle('dim', !mine && !all && s > 0); });
    $$('.nd', r).forEach(n => { const h = hit.has(n.dataset.id); n.classList.toggle('lab', h); n.classList.toggle('hot', n.dataset.id === cur); n.classList.toggle('dim', !!cur && !h); n.classList.add('in'); });
  },
  leave(dir) { if (dir > 0) HAND.pack = true; }
});

/* ============ 7. MIRANDA LAMBERT SPOTLIGHT ============ */
const S_LAM = scene({
  id: 'lambert',
  steps() { return 2 + CONFIG.lambert.songs.length + (this.hasVocal ? 1 : 0) + 2; },
  key(s) { const N = CONFIG.lambert.songs.length; const order = ['hero', 'pen', ...CONFIG.lambert.songs.map((_, i) => 'song' + i), ...(this.hasVocal ? ['voice'] : []), 'annies', 'lineage']; return order[s]; },
  build(r) {
    const L = CONFIG.lambert, me = artist('lambert'); this.hasVocal = ASSET.has(L.vocal); this.vocal = null;
    const gos = artist('gossett');
    r.innerHTML = `<div class="lb">
      <div class="lb-hero">${IMG(L.hero, L.heroFocus) || IMG(me.img, me.focus)}</div><div class="lb-shade"></div>
      <div class="lb-ey rv">Spotlight</div>
      <div class="lb-name disp"><span>Miranda</span><span>Lambert</span></div>
      <div class="lb-pen disp rv">The <span class="foil-text">pen</span></div>
      <div class="lb-shelf">${L.shelf.map((p, i) => ASSET.has(p) ? `<div class="lb-alb" style="--i:${i}">${IMG(p)}</div>` : '').join('')}</div>
      <div class="lb-songs">${L.songs.map((sg, i) => `<div class="lb-song" data-i="${i}">${ASSET.has(sg.album) ? `<div class="lb-cover">${IMG(sg.album)}</div>` : ''}<div class="lb-st"><span class="lb-role ${sg.role === 'Interpreter' ? 'int' : ''}">${esc(sg.role)}</span><b class="disp">${esc(sg.title)}</b><span class="lb-w">${esc(sg.writers || '')}</span></div></div>`).join('')}</div>
      <div class="lb-voice"><div class="disp">The <span class="foil-text">voice</span></div><canvas width="1500" height="420"></canvas><div class="lb-marks"></div></div>
      <div class="lb-annies">${ASSET.has(L.annies) ? `<div class="lb-acov">${IMG(L.annies)}</div>` : ''}<div class="lb-at"><span class="lb-role">Band</span><b class="disp">Pistol Annies</b></div>
        <div class="lb-label"><span class="lb-role lbl">Her label</span><b class="disp">Big Loud Texas</b>${gos && ASSET.has(gos.img) ? `<div class="lb-gos">${IMG(gos.img, gos.focus)}</div>` : ''}</div></div>
      <div class="lb-lin"><div class="lb-lc"><div class="lb-lci">${IMG(me.img, me.focus)}</div><span>Lambert</span></div>${L.lineage.map((w, i) => `<div class="lb-w0" style="--a:${-90 + (i + .5) * (360 / L.lineage.length)}deg;--i:${i}">${ASSET.has(w.img) ? `<div class="lb-wi">${IMG(w.img, '50% 22%')}</div><span>${esc(w.last)}</span>` : `<div class="lb-wi lb-wn"><span>${esc(w.last)}</span></div>`}</div>`).join('')}
        <div class="lb-lt disp">Texas women <span class="foil-text">in country</span></div></div>
    </div>`;
    if (this.hasVocal) decodeAsset(L.vocal).then(b => { if (b) this.vocal = analyseBuffer(b, 500); });
  },
  enter() { BG.mood('coral', 1400); },
  show(s, dir, inst) {
    const r = this.root, k = this.key(s);
    r.querySelector('.lb').className = 'lb at-' + (k.startsWith('song') ? 'song' : k);
    on($('.lb-ey', r), k === 'hero'); on($('.lb-pen', r), k === 'pen');
    $$('.lb-song', r).forEach(el => { const i = +el.dataset.i; on(el, k === 'song' + i); el.classList.toggle('past', k.startsWith('song') && i < +k.slice(4)); });
    if (k === 'voice') { this.vt0 = NOW; }
    const marks = $('.lb-marks', r); marks.innerHTML = k === 'voice' && this.vocal ? (CONFIG.lambert.vocalMarks || []).map(m => `<span style="left:${clamp(m.t / this.vocal.dur, 0, 1) * 100}%">${esc(m.word)}</span>`).join('') : '';
    if (!inst && k === 'hero' && dir > 0) punch(260, 0);
  },
  leave(dir) { if (dir > 0) HAND.guitar = true; },
  frame(t, dt, x, va) {
    const r = this.root; if (!r.classList.contains('on')) return; const k = this.key(this.step);
    if (k === 'voice' && this.vocal) { // real envelope + measured pitch line of the clip
      const c = $('.lb-voice canvas', r), cx = c.getContext('2d'), W = c.width, H = c.height, V = this.vocal, N = V.env.length, prog = clamp((NOW - this.vt0) / 1600, 0, 1); cx.clearRect(0, 0, W, H);
      const g = cx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, COL.blue); g.addColorStop(.55, '#A97BFF'); g.addColorStop(1, COL.coral);
      cx.fillStyle = g; cx.beginPath(); const m = Math.floor(N * prog); for (let i = 0; i < m; i++) { const px = i / N * W, h = V.env[i] * H * .45; i ? cx.lineTo(px, H / 2 - h) : cx.moveTo(px, H / 2 - h); } for (let i = m - 1; i >= 0; i--) { const px = i / N * W, h = V.env[i] * H * .45; cx.lineTo(px, H / 2 + h); } cx.closePath(); cx.globalAlpha = .55; cx.fill(); cx.globalAlpha = 1;
      const ps = V.pitch.filter(f => f > 0).map(f => 12 * Math.log2(f / 110)); if (ps.length) { const lo = Math.min(...ps), hi = Math.max(...ps); cx.strokeStyle = '#fff'; cx.lineWidth = 4; cx.shadowColor = '#fff'; cx.shadowBlur = 12; cx.beginPath(); let pen = false; for (let i = 0; i < m; i++) { const f = V.pitch[i]; if (!f) { pen = false; continue; } const st = 12 * Math.log2(f / 110), py = H * .9 - (st - lo) / Math.max(1, hi - lo) * H * .8; pen ? cx.lineTo(i / N * W, py) : cx.moveTo(i / N * W, py); pen = true; } cx.stroke(); cx.shadowBlur = 0; }
    }
    if (k === 'annies') { // three voices weaving: a trio
      $$('.lb-3v path', r).forEach((p, i) => { let d = ''; for (let px = 0; px <= 900; px += 10) { const py = 100 + Math.sin(px * .012 + t * .0016 + i * 2.1) * 46 * Math.sin(px / 900 * Math.PI); d += (px ? 'L' : 'M') + px + ' ' + py.toFixed(1); } p.setAttribute('d', d); });
    }
  }
});
