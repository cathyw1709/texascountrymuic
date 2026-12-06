/* =====================================================================
   SCENES 8–15
   ===================================================================== */
'use strict';

/* ============ 8. INSTRUMENTATION & TIMBRE — the stage builds ============ */
const TIMBRE = [
  { id: 'acoustic', name: 'Acoustic', ico: 'acoustic', c: '#C6F432', y: 700, set: 'trad' },
  { id: 'electric', name: 'Electric', ico: 'electric', c: '#7FB8FF', y: 590, set: 'rock' },
  { id: 'bass', name: 'Bass', ico: 'bass', c: '#8A3FFC', y: 900, set: 'rock' },
  { id: 'drums', name: 'Drums', ico: 'drums', c: '#F2F1EE', y: 805, set: 'rock' },
  { id: 'fiddle', name: 'Fiddle', ico: 'fiddle', c: '#C6F432', y: 480, set: 'trad' },
  { id: 'steel', name: 'Steel', ico: 'steel', c: '#7FB8FF', y: 370, set: 'trad' },
  { id: 'dist', name: 'Distortion', ico: 'dist', c: '#FF6B5A', y: 260, set: 'rock' }
];
function timbreY(id, u, t) { // illustrative timbre shapes (diagrams, not recordings)
  const T = t * .001, x = u * 1320;
  switch (id) {
    case 'acoustic': { const ph = (T * .9 + u * 1.2) % 1, env = Math.exp(-ph * 3.2); let s = 0; for (let h = 1; h <= 5; h++) s += Math.sin(x * .09 * h - T * 7) / (h * h); return s * env * 1.05; }
    case 'electric': return (Math.sin(x * .11 - T * 9) + .3 * Math.sin(x * .33 - T * 9)) * .55;
    case 'bass': { const ph = (T * .45 + u * .5) % 1; return Math.sin(x * .028 - T * 3) * (.5 + .5 * Math.exp(-ph * 2)) * .95; }
    case 'drums': { const ph = (u * 4 - T * 1.6) % 1, p = ph < 0 ? ph + 1 : ph; return (Math.random() * 2 - 1) * Math.exp(-p * 14) * 1.1; }
    case 'fiddle': { const vib = Math.sin(T * 6.5) * .9; return Math.sin(x * .1 + vib * Math.sin(x * .01) - T * 8) * (.55 + .2 * Math.sin(T * 1.3 + u * 3)); }
    case 'steel': { const bend = Math.sin(T * .9 + u * 2.4) * 1.6; return Math.sin(x * .07 * Math.pow(2, bend / 12 * 6) - T * 6) * .7; }
    case 'dist': { const v = Math.sin(x * .11 - T * 9) * 4 + Math.sin(x * .222 - T * 9.1) * 1.5; return Math.tanh(v) * .85 + (Math.random() - .5) * .08; }
  }
  return 0;
}
function instScene(xi) {
  const X = () => CONFIG.excerpts[xi], B = () => X().breakdown || {};
  const LIST = () => (B().inst || []).map(id => TIMBRE.find(t => t.id === id)).filter(Boolean);
  const laneY = (i, n) => 600 + (i - (n - 1) / 2) * Math.min(190, 560 / Math.max(1, n - 1 || 1));
  return scene({
    id: 'inst' + (xi + 1), steps: () => LIST().length + 1,
    build(r) {
      const L = this.L = LIST(); this.lv = L.map(() => ({ a: 0 }));
      r.innerHTML = `<div class="in in-song">
        <div class="in-ey">${esc(X().title)}</div>
        <div class="in-head disp rv">Instru<span class="foil-text">mentation</span></div>
        ${L.map((I, i) => `<div class="in-l" data-i="${i}" style="top:${laneY(i, L.length)}px;--c:${I.c}">${svgI(I.ico)}<span>${esc(I.name)}</span></div>`).join('')}
        <div class="in-end disp rv">${esc(B().set || '')}</div>
        <div class="in-note" data-nowc>Timbre diagrams — illustrative shapes</div>
      </div>`;
    },
    enter() { BG.mood(xi ? 'coral' : 'blue', 1000); },
    show(s, dir, inst) {
      const r = this.root, N = this.L.length, d = inst ? 0 : 1;
      this.lv.forEach((l, i) => tw(l, { a: i <= s ? 1 : 0 }, 700 * d, 'arrive', i === s ? 150 * d : 0));
      $$('.in-l', r).forEach(el => { const i = +el.dataset.i; on(el, i <= s); el.classList.toggle('cur', i === s); });
      on($('.in-head', r), s < N); on($('.in-end', r), s === N);
      if (!inst && this.L[s] && this.L[s].id === 'dist') punch(260, 6);
    },
    frame(t, dt, x, va) {
      const L = this.L; x.save(); x.lineJoin = 'round';
      L.forEach((I, i) => {
        const a = this.lv[i].a; if (a < .01) return;
        const x0 = 520, x1 = 1840, y = laneY(i, L.length), amp = 52;
        x.globalAlpha = va * a; x.strokeStyle = I.c; x.lineWidth = I.id === 'electric' ? 2.5 : I.id === 'bass' ? 6 : 3.5; x.shadowColor = I.c; x.shadowBlur = 14;
        x.beginPath(); const n = 260; for (let k = 0; k <= n; k++) { const u = k / n, px = lerp(x0, x1, u), py = y - timbreY(I.id, u, t) * amp * Math.sin(Math.PI * Math.min(1, u * 1.2)); k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
        x.shadowBlur = 0; x.globalAlpha = va * a * .12; x.fillStyle = I.c; x.fillRect(x0, y - amp * 1.2, x1 - x0, amp * 2.4);
      });
      x.restore();
    }
  });
}

/* ============ 9. RHYTHM & TEMPO — dance floor + beat grids ============ */
const ROWS = ['Kick', 'Snare', 'Hat', 'Bass', 'Strum'];
const PATTERNS = [ // illustrative patterns (no BPM is claimed)
  { id: 'twostep', name: 'Two-step' },
  { id: 'boom', name: 'Boom-chick', cols: 8, hits: { Bass: [0, 4], Strum: [2, 6] } },
  { id: 'shuffle', name: 'Shuffle', cols: 12, trip: true, hits: { Kick: [0, 6], Snare: [3, 9], Hat: [0, 2, 3, 5, 6, 8, 9, 11], Bass: [0, 6] } },
  { id: 'straight', name: 'Straight strum', cols: 8, hits: { Strum: [0, 1, 2, 3, 4, 5, 6, 7], Kick: [0, 4] }, arrows: true },
  { id: 'backbeat', name: 'Backbeat', cols: 8, hits: { Kick: [0, 4], Snare: [2, 6], Hat: [0, 1, 2, 3, 4, 5, 6, 7] }, accent: 'Snare' },
  { id: 'rock', name: 'Rock drive', cols: 16, hits: { Kick: [0, 3, 6, 8, 10, 14], Snare: [4, 12], Hat: [0, 2, 4, 6, 8, 10, 12, 14], Bass: [0, 2, 4, 6, 8, 10, 12, 14] } }
];
const STEPS2 = [[-60, 30, 0], [60, -30, 1], [-60, 90, 0], [60, 150, 1], [-60, 330, 0], [60, 390, 1]]; // two-step feet path (q q s s)
function rhythmScene(xi) {
  const PL = () => ((CONFIG.excerpts[xi].breakdown || {}).rhythm || []).map(id => PATTERNS.find(p => p.id === id)).filter(Boolean);
  return scene({
  id: 'rhythm' + (xi + 1), steps: () => PL().length,
  build(r) {
    r.innerHTML = `<div class="ry">
      <div class="ry-ey">${esc(CONFIG.excerpts[xi].title)}</div>
      <div class="ry-head disp">Rhythm<span class="ry-pn foil-text"></span></div>
      <div class="ry-floor"><div class="ry-boards"></div>${[0, 1, 2, 3, 4, 5].map(i => `<div class="ry-foot ${i % 2 ? 'r' : 'l'}" data-i="${i}"></div>`).join('')}</div>
      <div class="ry-call disp"><span>Quick</span><span>Quick</span><span>Slow</span><span>Slow</span></div>
      <div class="ry-grid"></div>
      <div class="ry-hint" data-nowc>T · tap along to measure tempo</div>
    </div>`;
  },
  enter() { BG.mood('lime', 1000); this.t0 = NOW; },
  show(s, dir, inst) {
    const r = this.root, P = PL()[s]; if (!P) return; this.t0 = NOW; this.pat = P;
    $('.ry-pn', r).textContent = ' ' + P.name;
    r.querySelector('.ry').classList.toggle('floor', P.id === 'twostep');
    const g = $('.ry-grid', r);
    if (P.cols) {
      g.style.setProperty('--cols', P.cols);
      g.innerHTML = ROWS.map(row => `<div class="ry-row${(P.hits[row] || []).length ? '' : ' empty'}"><span class="ry-rl" data-nowc>${row}</span><div class="ry-cells">${Array.from({ length: P.cols }, (_, c) => { const hit = (P.hits[row] || []).includes(c); const beat = P.trip ? c % 3 === 0 : (P.cols === 16 ? c % 4 === 0 : c % 2 === 0); return `<i class="${hit ? 'h' : ''}${beat ? ' bt' : ''}${hit && P.accent === row ? ' acc' : ''}" data-c="${c}">${hit && P.arrows && row === 'Strum' ? (c % 2 ? '↑' : '↓') : ''}</i>`; }).join('')}</div></div>`).join('') + `<div class="ry-ph"></div>`;
    } else g.innerHTML = '';
  },
  frame(t) {
    const r = this.root; if (!r.classList.contains('on')) return; const P = this.pat; if (!P) return;
    const bar = 2400, ph = ((NOW - this.t0) % bar) / bar;
    if (P.cols) {
      const cells = $('.ry-cells', r); if (!cells) return; const w = cells.offsetWidth; const phEl = $('.ry-ph', r); phEl.style.transform = `translateX(${cells.offsetLeft + ph * w}px)`;
      const c = Math.floor(ph * P.cols); if (c !== this.lastC) { this.lastC = c; $$('.ry-cells i', r).forEach(i => i.classList.toggle('now', +i.dataset.c === c)); }
    } else { // feet: quick (1 beat) quick (1) slow (2) slow (2) → 6 beats per cycle
      const cyc = 3600, p = ((NOW - this.t0) % cyc) / cyc * 6, idx = p < 1 ? 0 : p < 2 ? 1 : p < 4 ? 2 : 3;
      $$('.ry-foot', r).forEach((f, i) => { const k = i % 4; const [fx, fy] = STEPS2[i]; f.style.transform = `translate(${fx}px,${-fy}px)`; f.classList.toggle('now', (idx === 0 && i === 0) || (idx === 1 && i === 1) || (idx === 2 && i === 2) || (idx === 3 && i === 3)); });
      $$('.ry-call span', r).forEach((sp, i) => sp.classList.toggle('now', i === idx));
    }
  }
});
}

/* ============ 10. VOCAL STYLE — voiceprints ============ */
const VFEAT = [
  { id: 'talk', name: 'Conversational', sub: 'Speech-like phrasing' },
  { id: 'slide', name: 'Slides', sub: 'Notes bend into place' },
  { id: 'grit', name: 'Grit', sub: 'Clean versus rough' },
  { id: 'dyn', name: 'Dynamics', sub: 'Verse quiet, chorus loud' }
];
function vocalScene(xi) {
  const B = () => CONFIG.excerpts[xi].breakdown || {};
  const VF = () => (B().vocal || []).map(id => VFEAT.find(f => f.id === id)).filter(Boolean);
  return scene({
  id: 'vocal' + (xi + 1),
  steps() { return VF().length + (this.clips && this.clips.length ? 1 : 0); },
  build(r) {
    this.clips = CONFIG.vocals.filter(v => v.name === B().voice && ASSET.has(v.path)); this.VF = VF(); this.an = {};
    this.clips.forEach(v => decodeAsset(v.path).then(b => { if (b) this.an[v.path] = analyseBuffer(b, 360); }));
    this.lv = { a: 0 };
    r.innerHTML = `<div class="vc">
      <div class="vc-ey">${esc(CONFIG.excerpts[xi].title)}</div>
      <div class="vc-head disp">Vocal <span class="foil-text">style</span></div>
      ${this.VF.map((f, i) => `<div class="vc-f" data-i="${i}"><b class="disp">${esc(f.name)}</b><span>${esc(f.sub)}</span></div>`).join('')}
      <div class="vc-f" data-i="${this.VF.length}"><b class="disp">The real voice</b><span>Measured pitch</span></div>
      <div class="vc-lab">${this.clips.map((v, i) => `<span style="top:${300 + i * 210}px;color:${col(v.col)}">${esc(v.name)}</span>`).join('')}</div>
      <div class="vc-g g1" data-nowc>Clean</div><div class="vc-g g2" data-nowc>Gritty</div><div class="vc-g g3" data-nowc>Verse</div><div class="vc-g g4" data-nowc>Chorus</div>
      <div class="vc-note" data-nowc></div>
    </div>`;
  },
  enter() { BG.mood(xi ? 'coral' : 'purple', 1000); },
  show(s, dir, inst) {
    const r = this.root; this.t0 = NOW; this.k = s < this.VF.length ? this.VF[s].id : 'clips';
    $$('.vc-f', r).forEach(el => on(el, +el.dataset.i === s));
    r.querySelector('.vc').className = 'vc at-' + this.k;
    $('.vc-note', r).textContent = this.k === 'clips' ? 'Pitch measured from your clips (autocorrelation)' : 'Diagram — illustrative';
  },
  frame(t, dt, x, va) {
    const k = this.k, p = clamp((NOW - this.t0) / 1400, 0, 1), X0 = 260, X1 = 1700, W = X1 - X0; x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
    const line = (fn, c, w = 5, blur = 16) => { x.strokeStyle = c; x.lineWidth = w; x.shadowColor = c; x.shadowBlur = blur; x.beginPath(); const n = 300; for (let i = 0; i <= n * p; i++) { const u = i / n, [px, py] = fn(u); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.shadowBlur = 0; };
    if (k === 'talk') { // narrow speech-like range, uneven syllables
      x.fillStyle = 'rgba(127,184,255,.08)'; x.fillRect(X0, 520, W, 120);
      line(u => [X0 + u * W, 580 + Math.sin(u * 31) * 22 + Math.sin(u * 7.3) * 18 - (u % .19 < .02 ? 30 : 0)], COL.blue);
      for (let i = 0; i < 22; i++) { const u = (i * .045 + Math.sin(i * 3.7) * .012); if (u > p) break; x.fillStyle = '#fff'; x.beginPath(); x.arc(X0 + u * W, 700, 6 + (i % 3) * 3, 0, 7); x.fill(); }
    } else if (k === 'slide') { // stepped notes joined by curved glides
      const notes = [620, 560, 560, 500, 540, 460, 500, 560]; const n = notes.length;
      notes.forEach((y, i) => { const u0 = i / n; if (u0 > p) return; x.fillStyle = 'rgba(242,241,238,.16)'; x.fillRect(X0 + u0 * W + 10, y - 14, W / n - 20, 28); });
      line(u => { const f = u * n, i = Math.min(n - 1, Math.floor(f)), q = f - i, a = notes[i], b = notes[Math.min(n - 1, i + 1)]; const e = q < .7 ? 0 : (q - .7) / .3; return [X0 + u * W, lerp(a, b, e * e * (3 - 2 * e))]; }, COL.lime, 6);
    } else if (k === 'grit') {
      line(u => [X0 + u * W, 450 + Math.sin(u * 60) * 50], COL.blue, 4);
      line(u => [X0 + u * W, 720 + (Math.sin(u * 60) * 50 + Math.sin(u * 600 + t * .01) * 14 + (Math.random() - .5) * 26)], COL.coral, 3, 10);
    } else if (k === 'dyn') {
      x.globalAlpha *= .9; const env = u => (u < .5 ? .18 + .06 * Math.sin(u * 40) : .8 + .08 * Math.sin(u * 40)) * (u > .48 && u < .52 ? (u - .48) / .04 : 1);
      const g = x.createLinearGradient(X0, 0, X1, 0); g.addColorStop(0, COL.blue); g.addColorStop(.5, '#A97BFF'); g.addColorStop(1, COL.coral);
      x.fillStyle = g; x.beginPath(); const n = 300; for (let i = 0; i <= n * p; i++) { const u = i / n; x.lineTo(X0 + u * W, 600 - env(u) * 220 * (1 + .15 * Math.sin(u * 300))); } for (let i = Math.floor(n * p); i >= 0; i--) { const u = i / n; x.lineTo(X0 + u * W, 600 + env(u) * 220 * (1 + .15 * Math.sin(u * 300))); } x.closePath(); x.fill();
    } else if (k === 'clips') {
      this.clips.forEach((v, i) => { const A = this.an[v.path]; if (!A) return; const y0 = 300 + i * 210, c = col(v.col); const N = A.env.length, m = Math.floor(N * p);
        x.fillStyle = rgba(c, .2); x.beginPath(); for (let j = 0; j < m; j++) x.lineTo(X0 + j / N * W, y0 + 60 - A.env[j] * 70); for (let j = m - 1; j >= 0; j--) x.lineTo(X0 + j / N * W, y0 + 60 + A.env[j] * 70); x.fill();
        const ps = A.pitch.filter(f => f > 0).map(f => 12 * Math.log2(f / 110)); if (!ps.length) return; const lo = Math.min(...ps), hi = Math.max(...ps);
        x.strokeStyle = c; x.lineWidth = 4; x.shadowColor = c; x.shadowBlur = 12; x.beginPath(); let pen = false; for (let j = 0; j < m; j++) { const f = A.pitch[j]; if (!f) { pen = false; continue; } const py = y0 + 110 - (12 * Math.log2(f / 110) - lo) / Math.max(1, hi - lo) * 120; pen ? x.lineTo(X0 + j / N * W, py) : x.moveTo(X0 + j / N * W, py); pen = true; } x.stroke(); x.shadowBlur = 0; });
    }
    x.restore();
  }
});
}

/* ============ 11. HARMONY & SONGWRITING — song architecture ============ */
const NUMERALS = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
const SECT_C = { intro: '#7FB8FF', verse: '#8A3FFC', chorus: '#C6F432', bridge: '#FF6B5A', break: '#FF6B5A', solo: '#FF6B5A', outro: '#7FB8FF', pre: '#A97BFF', prechorus: '#A97BFF' };
const TYPICAL_FORM = [{ s: 'intro', len: 4, e: .3 }, { s: 'verse', len: 16, e: .45 }, { s: 'chorus', len: 16, e: .85 }, { s: 'verse', len: 16, e: .5 }, { s: 'chorus', len: 16, e: .9 }, { s: 'break', len: 8, e: .7 }, { s: 'chorus', len: 16, e: 1 }, { s: 'outro', len: 4, e: .35 }];
function harmonyScene() {
scene({
  id: 'harmony', steps: 5,
  build(r) {
    const H = CONFIG.harmony, mine = H.form && H.form.length, prog = H.progression && H.progression.length ? H.progression : ['I', 'IV', 'V', 'I'];
    const F = mine ? H.form : TYPICAL_FORM, total = F.reduce((a, f) => a + f.len, 0);
    this.prog = prog; this.F = F; this.pp = { v: 0 };
    let acc = 0;
    r.innerHTML = `<div class="hm">
      <div class="hm-head disp">Harmony <span class="foil-text">&amp; form</span></div>
      <div class="hm-wheel">${NUMERALS.map((n, i) => `<div class="hm-n${['I', 'IV', 'V'].includes(n) ? ' prim' : ''}" data-n="${n}" style="--a:${i * 360 / 7 - 90}deg" data-nowc>${n}</div>`).join('')}<svg viewBox="-260 -260 520 520"><path class="hm-path"/></svg><div class="hm-key" data-nowc>${H.key ? esc(H.key) + ' major' : ''}</div></div>
      <div class="hm-cap disp"><span class="c0">Diatonic</span><span class="c1">${H.progression && H.progression.length ? esc(H.song || 'Your song') : 'Common progression'}</span></div>
      <div class="hm-sky">${F.map((f, i) => { const l = acc / total * 100, w = f.len / total * 100; acc += f.len; return `<div class="hm-b s-${f.s}" data-i="${i}" style="left:${l}%;width:${w}%;--h:${f.e};--c:${SECT_C[f.s] || '#888'};--d:${i * 70}ms"><span data-nowc>${esc(f.s)}</span></div>`; }).join('')}
        <svg class="hm-arc" viewBox="0 0 1000 300" preserveAspectRatio="none"><path/></svg></div>
      <div class="hm-sub disp"><span class="u0">${mine ? esc(H.song || 'Your song') : 'Typical form'}</span><span class="u1">Story builds</span><span class="u2">Instrumental break</span></div>
    </div>`;
    // arc over the skyline (follows section energy)
    acc = 0; const pts = F.map(f => { const cx = (acc + f.len / 2) / total * 1000; acc += f.len; return [cx, 300 - f.e * 260 - 20]; });
    $('.hm-arc path', r).setAttribute('d', pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' '));
  },
  enter() { BG.mood('blue', 1000); },
  show(s, dir, inst) {
    const r = this.root, h = r.querySelector('.hm');
    h.className = 'hm st' + s;
    on($('.hm-cap .c0', r), s === 0); on($('.hm-cap .c1', r), s === 1);
    on($('.hm-sub .u0', r), s === 2); on($('.hm-sub .u1', r), s === 3); on($('.hm-sub .u2', r), s === 4);
    if (s === 1) { this.pp.v = 0; tw(this.pp, { v: 1 }, inst ? 0 : 2600, 'glide', 300); } else if (s > 1) this.pp.v = 1;
  },
  frame(t) {
    const r = this.root; if (!r.classList.contains('on')) return;
    if (this.step >= 1) { // progression traces a path around the wheel
      const P = this.prog.filter(n => NUMERALS.includes(n)); if (P.length < 2) return; const pt = n => { const a = (NUMERALS.indexOf(n) * 360 / 7 - 90) * Math.PI / 180; return [Math.cos(a) * 200, Math.sin(a) * 200]; };
      const seg = P.length - 1, upto = this.pp.v * seg; let d = ''; for (let i = 0; i <= Math.floor(upto); i++) { const [x, y] = pt(P[i]); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
      const fi = Math.floor(upto), fr = upto - fi; if (fi < seg) { const [x0, y0] = pt(P[fi]), [x1, y1] = pt(P[fi + 1]); d += `L${lerp(x0, x1, fr).toFixed(1)} ${lerp(y0, y1, fr).toFixed(1)}`; }
      $('.hm-path', r).setAttribute('d', d);
      const curN = P[Math.min(P.length - 1, Math.round(upto))]; $$('.hm-n', r).forEach(e => e.classList.toggle('hot', e.dataset.n === curN && this.step === 1 && this.pp.v < 1));
    } else $('.hm-path', r).setAttribute('d', '');
  }
});
}

/* ============ 12–13. NEEDLE DROPS — two different Now Playing skins ============ */
const fmt = s => { s = Math.max(0, s || 0); return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
const PLAYERS = [new Excerpt(() => CONFIG.excerpts[0]), new Excerpt(() => CONFIG.excerpts[1])];
// check playback time every 100 ms and auto-pause at the end timestamp (never auto-advances)
setInterval(() => PLAYERS.forEach(p => p.tick()), 100);
function npScene(idx, skin) {
  const P = PLAYERS[idx];
  return scene({
    id: 'np' + (idx + 1), steps: 1,
    block: false, // moving to another slide stops the clip (see leave)
    build(r) {
      const X = CONFIG.excerpts[idx]; this.shown = new Set();
      const shown = X.shownStart && X.shownEnd ? `${esc(X.shownStart)} – ${esc(X.shownEnd)}` : '';
      r.innerHTML = `<div class="np np-${skin}">
        <div class="np-bgart">${IMG(X.art)}</div><div class="np-veil"></div>
        <div class="np-art"><div class="np-art-in">${IMG(X.art)}</div><div class="np-glare"></div></div>
        <div class="np-meta"><span class="np-ey">Now playing</span><b class="disp np-title">${esc(X.title)}</b><span class="np-artist">${esc(X.artist)}</span>${X.feat ? `<span class="np-feat" data-nowc>${esc(X.feat)} · ${esc(X.release || '')}</span>` : `<span class="np-feat" data-nowc>${esc(X.release || '')}</span>`}</div>
        <canvas class="np-vis" width="1200" height="320"></canvas>
        <div class="np-bar"><div class="np-fill"></div>${(X.markers || []).map((m, i) => `<i class="np-mk" data-i="${i}" style="left:var(--m${i})"></i>`).join('')}</div>
        <div class="np-time" data-nowc><span class="cur">0:00</span><span class="win">${shown}</span><span class="tot">0:00</span></div>
        <div class="np-ctl"><button class="np-rs" title="Restart (R)" data-nowc>↺</button><button class="np-pp" title="Play / pause (P)" data-nowc><svg viewBox="0 0 24 24"><path class="pl" d="M7 4l13 8-13 8z"/><path class="pa" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button></div>
        <div class="np-word disp"></div>
        <div class="np-hint" data-nowc>Add your excerpt audio — press S</div>
      </div>`;
      $('.np-pp', r).onclick = e => { e.stopPropagation(); this.play(); };
      $('.np-rs', r).onclick = e => { e.stopPropagation(); this.restart(); };
    },
    enter() { BG.mood(skin === 'heavy' ? 'coral' : 'blue', 1000); this.shown = new Set(); P.show(true); },
    show(s, dir, inst) { this.root.querySelector('.np').classList.toggle('noaudio', !P.has); },
    leave() { P.stop(); P.show(false); this.root.querySelector('.np').classList.remove('playing'); },
    play() { const ok = P.toggle(); if (!P.has) { nudgeHint(this.root); return; } this.root.querySelector('.np').classList.toggle('playing', P.playing || ok); },
    restart() { this.shown = new Set(); $('.np-word', this.root).classList.remove('in'); if (!P.replay()) { nudgeHint(this.root); return; } this.root.querySelector('.np').classList.add('playing'); },
    marker() { const X = CONFIG.excerpts[idx], M = X.markers || []; const i = M.findIndex((_, j) => !this.shown.has(j)); if (i >= 0) this.popMarker(i); },
    popMarker(i) { const X = CONFIG.excerpts[idx], m = X.markers[i]; if (!m) return; this.shown.add(i); const w = $('.np-word', this.root); w.textContent = m.word; w.classList.remove('in'); void w.offsetWidth; w.classList.add('in'); $$('.np-mk', this.root).forEach(e => e.classList.toggle('hit', this.shown.has(+e.dataset.i))); },
    frame(t, dt, x, va) {
      const r = this.root; P.show(SCN[si] === this); if (!r.classList.contains('on') || SCN[si] !== this) return;
      const np = r.querySelector('.np'); np.classList.toggle('playing', P.playing); np.classList.toggle('noaudio', !P.has); { const h = $('.np-hint', r), m = P.ytFail ? 'YouTube can’t play here — use the web copy, or press S for an MP3' : 'Add your excerpt audio — press S'; if (h.textContent !== m) h.textContent = m; }
      const X = CONFIG.excerpts[idx], dur = P.has ? P.dur : 0, cur = P.has ? P.t : 0;
      $('.np-fill', r).style.transform = `scaleX(${dur ? cur / dur : 0})`; $('.np-time .cur', r).textContent = fmt(cur); $('.np-time .tot', r).textContent = fmt(dur);
      (X.markers || []).forEach((m, i) => { r.style.setProperty('--m' + i, (dur ? clamp(m.t / dur, 0, 1) * 100 : 0) + '%'); if (P.playing && cur >= m.t && !this.shown.has(i)) this.popMarker(i); });
      // visualiser
      const c = $('.np-vis', r), cx = c.getContext('2d'), W = c.width, H = c.height; cx.clearRect(0, 0, W, H);
      const fd = P.playing ? P.freq() : null, rms = P.rms(); np.style.setProperty('--rms', clamp(rms * 4, 0, 1).toFixed(3));
      { const heavy = skin === 'heavy';
        const n = 96, vals = []; for (let i = 0; i < n; i++) { const v = fd ? fd[Math.floor(Math.pow(i / n, 1.7) * 380) + 2] / 255 : (.05 + .03 * Math.sin(t * .002 + i * .3)); vals.push(v); }
        const g = cx.createLinearGradient(0, 0, W, 0); if (heavy) { g.addColorStop(0, COL.coral); g.addColorStop(.6, '#FF2D55'); g.addColorStop(1, '#00E5FF'); } else { g.addColorStop(0, COL.blue); g.addColorStop(.6, '#A97BFF'); g.addColorStop(1, COL.purple); } cx.fillStyle = g; cx.globalAlpha = .85;
        cx.beginPath(); cx.moveTo(0, H / 2); for (let i = 0; i < n; i++) { const px = i / (n - 1) * W; cx.lineTo(px, H / 2 - vals[i] * H * .46); } for (let i = n - 1; i >= 0; i--) { const px = i / (n - 1) * W; cx.lineTo(px, H / 2 + vals[i] * H * .46); } cx.closePath(); cx.fill();
        const wv = P.playing ? P.wave() : null; cx.globalAlpha = 1; cx.strokeStyle = '#fff'; cx.lineWidth = 2.5; cx.beginPath(); for (let i = 0; i < 300; i++) { const v = wv ? wv[i * 4] : 0; const px = i / 299 * W; i ? cx.lineTo(px, H / 2 + v * H * .4) : cx.moveTo(px, H / 2 + v * H * .4); } cx.stroke();
      }
    }
  });
}
function nudgeHint(r) { const h = $('.np-hint', r) || $('.sg-hint', r); if (!h) return; h.classList.remove('flash'); void h.offsetWidth; h.classList.add('flash'); }
/* order: song 1 → its breakdown → song 2 → its breakdown → harmony & form */
npScene(0, 'melodic'); instScene(0); rhythmScene(0); vocalScene(0);
npScene(1, 'heavy');   instScene(1); rhythmScene(1); vocalScene(1);
harmonyScene();

/* ============ 14. YOUR COMPOSITION — exclusive release + multitrack ============ */
const MT = {
  bufs: [], srcs: [], ans: [], mode: 'none', playing: false, off: 0, t0: 0, dur: 0, mixP: new Player(() => ({ audio: CONFIG.single.mix })),
  async load() {
    this.stopNow(); this.bufs = []; const T = CONFIG.single.tracks;
    const got = await Promise.all(T.map(tr => ASSET.has(tr.path) ? decodeAsset(tr.path) : null));
    this.bufs = got; this.mode = got.some(Boolean) ? 'stems' : 'none'; this.mixP.load();
    this.dur = Math.max(0, ...got.filter(Boolean).map(b => b.duration));
    setTimeout(() => { if (this.mode === 'none' && this.mixP.has) { this.mode = 'mix'; this.dur = this.mixP.el.duration; } }, 1500);
  },
  get has() { return this.mode !== 'none' || this.mixP.has; },
  play() {
    ensureCtx(); if (this.mode === 'none' && this.mixP.has) { this.mode = 'mix'; this.dur = this.mixP.el.duration; }
    if (this.mode === 'mix') { this.mixP.play(); this.playing = true; return; }
    if (this.mode !== 'stems' || !AU.ctx) return;
    const at = AU.ctx.currentTime + .08; if (this.off >= this.dur - .05) this.off = 0;
    this.srcs = []; this.ans = [];
    this.bufs.forEach((b, i) => { if (!b) { this.srcs.push(null); this.ans.push(null); return; } const s = AU.ctx.createBufferSource(); s.buffer = b; const an = AU.ctx.createAnalyser(); an.fftSize = 1024; s.connect(an).connect(AU.master); s.start(at, this.off); this.srcs.push(s); this.ans.push({ an, td: new Float32Array(1024) }); });
    this.t0 = at - this.off; this.playing = true;
  },
  pause() { if (this.mode === 'mix') { this.mixP.pause(); this.playing = false; return; } if (!this.playing) return; this.off = this.time(); this.stopNow(); },
  stopNow() { this.srcs.forEach(s => { try { s && s.stop(); } catch (e) { } }); this.srcs = []; this.playing = false; },
  reset() { this.pause(); this.off = 0; if (this.mode === 'mix') this.mixP.restart(); },
  time() { if (this.mode === 'mix') return this.mixP.el.currentTime || 0; return this.playing && AU.ctx ? AU.ctx.currentTime - this.t0 : this.off; },
  tick() { if (this.mode === 'mix') { this.mixP.tick(); this.playing = this.mixP.playing; } else if (this.playing && this.time() >= this.dur) { this.stopNow(); this.off = this.dur; this.done = true; } },
  levels() {
    const n = CONFIG.single.tracks.length;
    if (this.mode === 'stems' && this.playing) return this.ans.map(a => { if (!a) return 0; a.an.getFloatTimeDomainData(a.td); let s = 0; for (let i = 0; i < a.td.length; i++) s += a.td[i] * a.td[i]; return Math.sqrt(s / a.td.length); });
    if (this.mode === 'mix' && this.playing) { const fd = this.mixP.freq(); if (!fd) return new Array(n).fill(0); return Array.from({ length: n }, (_, i) => { const a = Math.floor(Math.pow(i / n, 2) * 400) + 1, b = Math.floor(Math.pow((i + 1) / n, 2) * 400) + 2; let s = 0; for (let k = a; k < b; k++) s += fd[k]; return s / (b - a) / 255 * .5; }); }
    return new Array(n).fill(0);
  }
};
const S_SINGLE = scene({
  id: 'single', steps: 2,
  get block() { return MT.playing; },
  build(r) {
    const S = CONFIG.single, hasCover = ASSET.has(S.cover);
    this.hist = S.tracks.map(() => new Array(180).fill(0)); this.orb = S.tracks.map(() => new Spr(0, 120, 14)); this.shownTags = new Set();
    r.innerHTML = `<div class="sg">
      <div class="sg-rev"><div class="sg-disc"></div><div class="sg-cover${hasCover ? '' : ' typo'}">${hasCover ? IMG(S.cover) : `<div class="sg-typo disp"><span class="foil-text">${esc(S.title)}</span></div>`}</div>
        <div class="sg-meta"><span class="sg-ey">New release</span><b class="disp sg-title">${esc(S.title)}</b><span class="sg-by">${esc(S.by)}</span></div></div>
      <div class="sg-mt"><div class="sg-orbs">${S.tracks.map((tr, i) => `<div class="sg-orb${tr.hero ? ' hero' : ''}" data-i="${i}"><i></i><span>${esc(tr.name)}${tr.live ? ' <em>Live</em>' : ''}</span></div>`).join('')}</div>
        <div class="sg-lr" data-nowc><span>L</span><span>R</span></div>
        <div class="sg-tag disp"></div><div class="sg-prog"><div></div></div><div class="sg-time" data-nowc></div></div>
      <div class="sg-hint" data-nowc>Add your mix or solo-track exports — press S · then P to play</div>
    </div>`;
  },
  enter() { BG.mood('coral', 1000); this.shownTags = new Set(); },
  show(s, dir, inst) { const r = this.root; r.querySelector('.sg').className = 'sg st' + s + (MT.has ? '' : ' noaudio'); if (!inst && s === 0) { flash(.6); punch(240, 0); } },
  leave() { MT.reset(); },
  play() { if (this.step === 0) { next(); } if (!MT.has) { nudgeHint(this.root); return; } MT.playing ? MT.pause() : MT.play(); },
  restart() { MT.reset(); this.shownTags = new Set(); },
  frame(t, dt, x, va) {
    const r = this.root; if (!r.classList.contains('on')) return; MT.tick(); const S = CONFIG.single, T = S.tracks, sg = r.querySelector('.sg');
    sg.classList.toggle('playing', MT.playing); sg.classList.toggle('noaudio', !MT.has);
    if (this.step < 1) return;
    const L = MT.levels(), now = MT.time(), dur = MT.dur || 1;
    $('.sg-prog div', r).style.transform = `scaleX(${clamp(now / dur, 0, 1)})`; $('.sg-time', r).textContent = MT.has ? fmt(now) + ' / ' + fmt(dur) : '';
    // research tags at your timestamps
    (S.tags || []).forEach((tg, i) => { if (MT.playing && now >= tg.t && !this.shownTags.has(i)) { this.shownTags.add(i); const el = $('.sg-tag', r); el.textContent = tg.text; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); } });
    // stereo field: x = your pan, size = live level
    $$('.sg-orb', r).forEach((o, i) => { const tr = T[i]; this.orb[i].to(clamp((L[i] || 0) * 5, 0, 1.2)); const lv = this.orb[i].x; o.style.transform = `translate(${960 + clamp(+tr.pan || 0, -1, 1) * 620}px, ${250 + i * (300 / Math.max(1, T.length - 1))}px)`; o.style.setProperty('--lv', lv.toFixed(3)); });
    // lanes in perspective: level history scrolling toward you
    T.forEach((tr, i) => { const h = this.hist[i]; h.shift(); h.push(L[i] || 0); });
    const order = T.map((tr, i) => i).sort((a, b) => (T[a].hero ? 1 : 0) - (T[b].hero ? 1 : 0));
    x.save();
    order.forEach((i, rank) => {
      const tr = T[i], h = this.hist[i], depth = tr.hero ? 1 : .55 + rank * .07, y = 660 + rank * 70 + (tr.hero ? 40 : 0), c = tr.hero ? COL.coral : [COL.blue, COL.purple, COL.lime, '#F2F1EE', '#A97BFF'][i % 5];
      const x0 = 960 - 820 * depth, x1 = 960 + 820 * depth; x.globalAlpha = va * (tr.hero ? 1 : .7);
      x.fillStyle = rgba(c, tr.hero ? .85 : .5); x.shadowColor = c; x.shadowBlur = tr.hero ? 24 : 8; x.beginPath();
      for (let k = 0; k < h.length; k++) { const px = lerp(x0, x1, k / (h.length - 1)), v = Math.min(1, h[k] * 5) * 60 * depth + 1.5; k ? x.lineTo(px, y - v) : x.moveTo(px, y - v); }
      for (let k = h.length - 1; k >= 0; k--) { const px = lerp(x0, x1, k / (h.length - 1)), v = Math.min(1, h[k] * 5) * 60 * depth + 1.5; x.lineTo(px, y + v); } x.closePath(); x.fill(); x.shadowBlur = 0;
    });
    x.restore();
  }
});
AUDIO_LOAD = () => { PLAYERS.forEach(p => p.load()); MT.load(); };

/* ============ 15. FINAL WRAPPED SUMMARY ============ */
scene({
  id: 'wrap', steps: 2,
  build(r) {
    const As = A(), S = CONFIG.single;
    r.innerHTML = `<div class="wr">
      <div class="wr-card">
        <div class="wr-foil"></div>
        <div class="wr-top" data-nowc>2026 Wrapped</div>
        <div class="wr-tile t-genre"><b class="disp foil-text">Texas Country</b></div>
        <div class="wr-tile t-art">${As.map((a, i) => ASSET.has(a.img) ? `<i style="--i:${i}">${IMG(a.img, a.focus)}</i>` : '').join('')}</div>
        <div class="wr-tile t-roots"><span>Five roots</span><div class="wr-braid">${CONFIG.roots.map(rt => `<i style="--c:${rt.col}"></i>`).join('')}</div></div>
        <div class="wr-tile t-eras"><span>Six eras</span><div class="wr-dial">${CONFIG.eras.map(e => `<i style="left:${e.dial[0] * 100}%;width:${(e.dial[1] - e.dial[0]) * 100}%;--c:${col(e.col)}"></i>`).join('')}</div></div>
        <div class="wr-tile t-track"><svg viewBox="0 0 60 56" class="ico">${INSTR.clarinet || '<path d="M30 4v40M24 44h12l-2 8h-8zM27 12h6M27 20h6M27 28h6"/>'}</svg><b>${esc(S.title)}</b></div>
      </div>
      <div class="wr-branch">${As.map((a, i) => ASSET.has(a.img) ? `<div class="wr-b" style="--i:${i}">${IMG(a.img, a.focus)}</div>` : '').join('')}</div>
      <div class="wr-end disp">One root. <span class="foil-text">Many branches.</span></div>
    </div>`;
  },
  enter() { BG.mood('open', 1400); },
  show(s, dir, inst) { const r = this.root; r.querySelector('.wr').className = 'wr st' + s + (inst ? ' inst' : ''); if (!inst && s === 0) flash(.5); if (inst) requestAnimationFrame(() => r.querySelector('.wr').classList.remove('inst')); },
  frame(t, dt, x, va) {
    if (this.step !== 1) return; // the braid leaves the card and splits toward the six artists
    const sx = 760, sy = 540, ends = A().map((a, i) => [1180 + (i % 2) * 140 + Math.floor(i / 2) * 210, 230 + i * 120]);
    x.save(); x.globalCompositeOperation = 'lighter';
    ends.forEach(([ex, ey], i) => { const c = CONFIG.roots[i % CONFIG.roots.length].col; x.strokeStyle = c; x.globalAlpha = va * .8; x.lineWidth = 3; x.shadowColor = c; x.shadowBlur = 14; x.beginPath(); for (let u = 0; u <= 1; u += .02) { const px = lerp(sx, ex, u), py = lerp(sy, ey, u * u * (3 - 2 * u)) + Math.sin(u * 12 - t * .004 + i) * 10 * (1 - u); u ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); });
    x.restore();
    $$('.wr-b', this.root).forEach((el, i) => { const [ex, ey] = ends[i]; el.style.left = ex + 'px'; el.style.top = ey + 'px'; });
  }
});
