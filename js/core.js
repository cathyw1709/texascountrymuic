/* =====================================================================
   CORE ENGINE — stage, tweens, springs, assets, audio, scene manager,
   keyboard, setup panel, asset check, word count, tap tempo, credits.
   ===================================================================== */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const COL = { lime: '#C6F432', purple: '#8A3FFC', coral: '#FF6B5A', blue: '#7FB8FF', white: '#F2F1EE', ink: '#08080C' };
const col = c => COL[c] || c;
function hex2rgb(h) { h = col(h).replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
const rgba = (h, a) => { const [r, g, b] = hex2rgb(h); return `rgba(${r},${g},${b},${a})`; };
const PAL = ['#C6F432', '#7FB8FF', '#8A3FFC', '#FF6B5A'].map(hex2rgb);
function palAt(h) { h = ((h % 1) + 1) % 1 * 4; const i = Math.floor(h), f = h - i, a = PAL[i % 4], b = PAL[(i + 1) % 4]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; }
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- easing ---------- */
function bez(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = t => ((ax * t + bx) * t + cx) * t, Y = t => ((ay * t + by) * t + cy) * t, dX = t => (3 * ax * t + 2 * bx) * t + cx;
  return x => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x; for (let i = 0; i < 6; i++) { const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= (X(t) - x) / d; } return Y(clamp(t, 0, 1)); };
}
const EF = { arrive: bez(.16, 1, .3, 1), glide: bez(.65, 0, .35, 1), snap: bez(.7, 0, .2, 1), exit: bez(.7, 0, .84, 0), spring: bez(.3, 1.3, .55, 1), linear: x => x };

/* ---------- tweens + springs ---------- */
let NOW = performance.now();
const TW = [];
function tw(o, props, dur = 800, ease = 'arrive', delay = 0) {
  for (const k in props) {
    for (let i = TW.length - 1; i >= 0; i--) if (TW[i].o === o && TW[i].k === k) TW.splice(i, 1);
    if (dur <= 0 && delay <= 0) { o[k] = props[k]; continue; }
    TW.push({ o, k, a: null, b: props[k], t0: NOW + delay, d: Math.max(1, dur), e: EF[ease] || EF.arrive });
  }
}
function runTweens() {
  for (let i = 0; i < TW.length; i++) {
    const w = TW[i], p = (NOW - w.t0) / w.d; if (p < 0) continue;
    if (w.a === null) w.a = w.o[w.k];
    w.o[w.k] = w.a + (w.b - w.a) * w.e(Math.min(1, p));
    if (p >= 1) { TW.splice(i, 1); i--; }
  }
}
class Spr {
  constructor(x = 0, k = 170, c = 18) { this.x = x; this.v = 0; this.t = x; this.k = k; this.c = c; SPR.add(this); }
  to(t) { this.t = t; return this; }
  set(x) { this.x = this.t = x; this.v = 0; return this; }
  step(dt) { const a = -this.k * (this.x - this.t) - this.c * this.v; this.v += a * dt; this.x += this.v * dt; }
}
const SPR = new Set();

/* ---------- local storage overrides (Setup panel) ---------- */
const OVR_KEY = 'tcw26-ovr';
let OVR = {}; try { OVR = JSON.parse(localStorage.getItem(OVR_KEY) || '{}'); } catch (e) { }
function getPath(obj, path) { return path.split('.').reduce((o, k) => o == null ? o : o[k], obj); }
function setPath(obj, path, v) { const ks = path.split('.'); const last = ks.pop(); const o = ks.reduce((o, k) => (o[k] ??= (/^\d+$/.test(k) ? [] : {})), obj); o[last] = v; }
for (const k in OVR) setPath(CONFIG, k, OVR[k]);
function saveOvr(k, v) { OVR[k] = v; setPath(CONFIG, k, v); try { localStorage.setItem(OVR_KEY, JSON.stringify(OVR)); } catch (e) { } }

/* ---------- assets: local files + IndexedDB overrides ---------- */
const DB = {
  db: null,
  open() { return new Promise(res => { try { const r = indexedDB.open('tcw26', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => { this.db = r.result; res(); }; r.onerror = () => res(); } catch (e) { res(); } }); },
  tx(mode) { return this.db.transaction('f', mode).objectStore('f'); },
  all() { return new Promise(res => { if (!this.db) return res([]); const out = []; const c = this.tx('readonly').openCursor(); c.onsuccess = () => { const cur = c.result; if (cur) { out.push([cur.key, cur.value]); cur.continue(); } else res(out); }; c.onerror = () => res(out); }); },
  put(k, v) { return new Promise(res => { if (!this.db) return res(); const r = this.tx('readwrite').put(v, k); r.onsuccess = r.onerror = () => res(); }); },
  del(k) { return new Promise(res => { if (!this.db) return res(); const r = this.tx('readwrite').delete(k); r.onsuccess = r.onerror = () => res(); }); }
};
const ASSET = {
  ok: new Set(), bad: new Set(), over: {}, list: [],
  url(p) { if (!p) return null; return this.over[p] || (this.ok.has(p) ? p : null); },
  has(p) { return !!this.url(p); },
  isAudio(p) { return /\.(mp3|m4a|wav|ogg|aac)$/i.test(p); },
  collect() {
    const out = new Set();
    const walk = v => { if (typeof v === 'string') { if (/^assets\/.+\.(jpe?g|png|webp|mp3|m4a|wav|ogg|aac)$/i.test(v)) out.add(v); } else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
    walk(CONFIG); this.list = [...out].sort(); return this.list;
  },
  probe(p) {
    return new Promise(res => {
      let done = false; const fin = ok => { if (done) return; done = true; (ok ? this.ok : this.bad).add(p); res(ok); };
      if (this.isAudio(p)) { const a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = () => fin(true); a.onerror = () => fin(false); setTimeout(() => fin(false), 6000); a.src = p; }
      else { const i = new Image(); i.onload = () => { (i.decode ? i.decode() : Promise.resolve()).then(() => fin(true), () => fin(true)); }; i.onerror = () => fin(false); i.src = p; }
    });
  },
  async load() {
    await DB.open();
    for (const [k, blob] of await DB.all()) this.over[k] = URL.createObjectURL(blob);
    this.collect();
    await Promise.all(this.list.map(p => this.probe(p)));
  },
  async setFile(p, blob) {
    if (this.over[p]) URL.revokeObjectURL(this.over[p]);
    if (blob) { this.over[p] = URL.createObjectURL(blob); await DB.put(p, blob); } else { delete this.over[p]; await DB.del(p); }
  }
};
// <img> only when the file exists — no empty frames, ever.
function IMG(p, focus = '50% 50%', cls = '', extra = '') { const u = ASSET.url(p); return u ? `<img class="${cls}" src="${esc(u)}" style="object-position:${focus}" alt="" draggable="false" ${extra}>` : ''; }
const IMGC = {};
function imgEl(p) { const u = ASSET.url(p); if (!u) return null; if (!IMGC[u]) { const i = new Image(); i.src = u; IMGC[u] = i; } const i = IMGC[u]; return i.complete && i.naturalWidth ? i : null; }

/* ---------- audio ---------- */
const AU = { ctx: null, master: null };
function ensureCtx() {
  try {
    if (!AU.ctx) { AU.ctx = new (window.AudioContext || window.webkitAudioContext)(); AU.master = AU.ctx.createGain(); AU.master.connect(AU.ctx.destination); }
    if (AU.ctx.state === 'suspended') AU.ctx.resume();
  } catch (e) { }
}
class Player {
  constructor(cfgFn) { this.cfg = cfgFn; this.el = new Audio(); this.el.preload = 'auto'; this.el.crossOrigin = 'anonymous'; this.node = null; this.an = null; this.g = null; this.has = false; this.ended = false; this.buf = null; this.td = null; }
  load() {
    const u = ASSET.url(this.cfg().audio || this.cfg().mix); this.has = false;
    if (!u) { this.el.removeAttribute('src'); return; }
    this.el.src = u; this.el.load();
    this.el.onloadedmetadata = () => { this.has = true; if (this.el.currentTime < this.start) this.el.currentTime = this.start; };
    this.el.onerror = () => { this.has = false; };
  }
  get start() { const s = +this.cfg().start; return isFinite(s) && s > 0 ? s : 0; }
  get end() { const e = +this.cfg().end, d = this.el.duration || 0; return isFinite(e) && e > 0 ? Math.min(e, d || e) : d; }
  get dur() { return Math.max(0.01, this.end - this.start); }
  get t() { return clamp(this.el.currentTime - this.start, 0, this.dur); }
  get playing() { return !this.el.paused; }
  connect() {
    if (this.node || !AU.ctx) return;
    try { this.node = AU.ctx.createMediaElementSource(this.el); this.g = AU.ctx.createGain(); this.an = AU.ctx.createAnalyser(); this.an.fftSize = 2048; this.an.smoothingTimeConstant = .78; this.node.connect(this.g).connect(this.an).connect(AU.master); this.fd = new Uint8Array(this.an.frequencyBinCount); this.td = new Float32Array(this.an.fftSize); } catch (e) { }
  }
  play() {
    if (!this.has) return false; ensureCtx(); this.connect();
    if (this.el.currentTime < this.start || this.el.currentTime >= this.end - .05) this.el.currentTime = this.start;
    if (this.g) { this.g.gain.cancelScheduledValues(AU.ctx.currentTime); this.g.gain.setValueAtTime(0.0001, AU.ctx.currentTime); this.g.gain.exponentialRampToValueAtTime(1, AU.ctx.currentTime + .25); }
    this.ended = false; this.el.play().catch(() => { }); return true;
  }
  pause(fade = .12) {
    if (this.el.paused) return;
    if (this.g && AU.ctx) { const t = AU.ctx.currentTime; this.g.gain.cancelScheduledValues(t); this.g.gain.setValueAtTime(this.g.gain.value, t); this.g.gain.linearRampToValueAtTime(0.0001, t + fade); setTimeout(() => this.el.pause(), fade * 1000); }
    else this.el.pause();
  }
  toggle() { if (this.playing) { this.pause(); return false; } return this.play(); }
  restart() { this.el.currentTime = this.start; this.ended = false; }
  stop() { this.pause(.4); setTimeout(() => this.restart(), 450); }
  tick() { if (this.playing && !this.ended && this.el.currentTime >= this.end - .2) { this.pause(.2); this.ended = true; } }
  rms() { if (!this.an || !this.playing) return 0; this.an.getFloatTimeDomainData(this.td); let s = 0; for (let i = 0; i < this.td.length; i++) s += this.td[i] * this.td[i]; return Math.sqrt(s / this.td.length); }
  freq() { if (!this.an) return null; this.an.getByteFrequencyData(this.fd); return this.fd; }
  wave() { if (!this.an) return null; this.an.getFloatTimeDomainData(this.td); return this.td; }
}
/* YouTube fallback: same interface as Player; used only when no MP3 is loaded.
   Needs internet and a normal web page (the Claude viewer blocks embedded YouTube). */
let YT_API = null;
function ytApi() {
  if (YT_API) return YT_API;
  YT_API = new Promise((res, rej) => {
    if (window.YT && YT.Player) return res(YT);
    const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { prev && prev(); res(YT); };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = rej; document.head.appendChild(s);
    setTimeout(() => rej(new Error('timeout')), 12000);
  });
  return YT_API;
}
class YTPlayer {
  constructor(cfgFn) { this.cfg = cfgFn; this.p = null; this.has = false; this.ended = false; this.box = null; this.st = -1; this.fail = false; }
  load() {
    const id = this.cfg().youtube; if (!id) return;
    if (!this.box) { this.box = document.createElement('div'); this.box.className = 'ytbox'; this.box.dataset.nowc = ''; this.box.innerHTML = '<div></div>'; $('#stage').appendChild(this.box); }
    ytApi().then(Y => {
      if (this.p) return;
      this.p = new Y.Player(this.box.firstChild, { width: 384, height: 216, videoId: id,
        playerVars: { start: Math.floor(this.start), rel: 0, playsinline: 1, modestbranding: 1, controls: 1 },
        events: { onReady: () => { this.has = true; this.fail = false; }, onStateChange: e => { this.st = e.data; }, onError: () => { this.has = false; this.fail = true; } } });
    }).catch(() => { this.has = false; this.fail = true; });
  }
  get start() { const s = +this.cfg().start; return isFinite(s) && s > 0 ? s : 0; }
  get end() { const e = +this.cfg().end; const d = this.p && this.p.getDuration ? this.p.getDuration() : 0; return isFinite(e) && e > 0 ? e : d; }
  get dur() { return Math.max(0.01, this.end - this.start); }
  get now() { return this.p && this.p.getCurrentTime ? this.p.getCurrentTime() : 0; }
  get t() { return clamp(this.now - this.start, 0, this.dur); }
  get playing() { return this.st === 1 || this.st === 3; }
  play() { if (!this.has) return false; const n = this.now; if (this.ended || n < this.start - .5 || n >= this.end - .25) this.p.seekTo(this.start, true); this.ended = false; this.p.playVideo(); this.st = 1; return true; }
  pause() { if (this.p && this.has) { this.p.pauseVideo(); this.st = 2; } }
  toggle() { if (this.playing) { this.pause(); return false; } return this.play(); }
  restart() { if (this.has) this.p.seekTo(this.start, true); this.ended = false; }
  replay() { if (!this.has) return false; this.restart(); this.p.playVideo(); this.st = 1; return true; }
  stop() { this.pause(); this.restart(); }
  tick() { if (this.playing && !this.ended && this.now >= this.end - .1) { this.pause(); this.ended = true; } }
  rms() { return 0; } freq() { return null; } wave() { return null; }
  show(v) { if (this.box) this.box.classList.toggle('show', !!v && this.has); }
}
/* chooses the MP3 when loaded, otherwise the YouTube video */
class Excerpt {
  constructor(cfgFn) { this.a = new Player(cfgFn); this.y = new YTPlayer(cfgFn); }
  get c() { return this.a.has ? this.a : this.y.has ? this.y : this.a; }
  get isYT() { return !this.a.has && this.y.has; }
  get ytFail() { return !this.a.has && this.y.fail; }
  replay() { if (this.isYT) return this.y.replay(); this.a.restart(); return this.a.play(); }
  load() { this.a.load(); this.y.load(); }
  get has() { return this.c.has; } get ended() { return this.c.ended; } set ended(v) { this.c.ended = v; }
  get start() { return this.c.start; } get end() { return this.c.end; } get dur() { return this.c.dur; } get t() { return this.c.t; } get playing() { return this.c.playing; }
  play() { return this.c.play(); } pause(f) { this.a.pause(f); this.y.pause(); } toggle() { return this.c.toggle(); }
  restart() { this.c.restart(); } stop() { this.a.playing && this.a.stop(); this.y.playing && this.y.stop(); }
  tick() { this.a.tick(); this.y.tick(); }
  rms() { return this.c.rms(); } freq() { return this.c.freq(); } wave() { return this.c.wave(); }
  show(v) { this.y.show(v && this.isYT); }
}
let AUDIO_CHANGED = null;
// decode a whole file (for real waveform / pitch analysis)
const BUFC = {};
async function decodeAsset(p) {
  const u = ASSET.url(p); if (!u) return null; if (BUFC[u]) return BUFC[u];
  try { ensureCtxSilent(); const r = await fetch(u); const ab = await r.arrayBuffer(); const ctx = AU.ctx || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 44100, 44100); BUFC[u] = await ctx.decodeAudioData(ab); return BUFC[u]; } catch (e) { return null; }
}
function ensureCtxSilent() { try { if (!AU.ctx) { AU.ctx = new (window.AudioContext || window.webkitAudioContext)(); AU.master = AU.ctx.createGain(); AU.master.connect(AU.ctx.destination); } } catch (e) { } }
// peak envelope + pitch (autocorrelation) — real measurements of the clip
function analyseBuffer(buf, frames = 400) {
  const d = buf.getChannelData(0), sr = buf.sampleRate, N = d.length, hop = Math.floor(N / frames), win = 2048;
  const env = [], pitch = [], noisy = [];
  for (let f = 0; f < frames; f++) {
    const o = f * hop; let pk = 0, s2 = 0, zc = 0;
    for (let i = 0; i < hop; i++) { const v = d[o + i] || 0; const a = Math.abs(v); if (a > pk) pk = a; s2 += v * v; if (i && (v >= 0) !== ((d[o + i - 1] || 0) >= 0)) zc++; }
    env.push(pk); noisy.push(zc / hop);
    // autocorrelation pitch on a window, 80–1000 Hz
    let best = 0, bestLag = 0; const rms = Math.sqrt(s2 / hop);
    if (rms > .02 && o + win * 2 < N) {
      let e0 = 0; for (let i = 0; i < win; i++) e0 += d[o + i] * d[o + i];
      for (let lag = Math.floor(sr / 1000); lag < Math.floor(sr / 80); lag++) { let c = 0, e1 = 0; for (let i = 0; i < win; i += 2) { c += d[o + i] * d[o + i + lag]; e1 += d[o + i + lag] * d[o + i + lag]; } const r = c / Math.sqrt(e0 * e1 / 2 + 1e-9); if (r > best) { best = r; bestLag = lag; } }
    }
    pitch.push(best > .55 && bestLag ? sr / bestLag : 0);
  }
  return { env, pitch, noisy, dur: buf.duration };
}

/* ---------- stage + layers ---------- */
const stage = $('#stage'), scenesEl = $('#scenes');
const bgc = $('#bg'), glc = $('#gl'), gx = glc.getContext('2d');
function fit() { const s = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `translate(${(innerWidth - 1920 * s) / 2}px,${(innerHeight - 1080 * s) / 2}px) scale(${s})`; }
addEventListener('resize', fit); fit();
// stage coords of an element (for hand-offs)
function rectOf(el) { const r = el.getBoundingClientRect(), s = Math.min(innerWidth / 1920, innerHeight / 1080), ox = (innerWidth - 1920 * s) / 2, oy = (innerHeight - 1080 * s) / 2; return { x: (r.left - ox) / s, y: (r.top - oy) / s, w: r.width / s, h: r.height / s, cx: (r.left + r.width / 2 - ox) / s, cy: (r.top + r.height / 2 - oy) / s }; }

/* ambient light pools (low-res canvas, blurred by CSS) */
const BG = {
  x: bgc.getContext('2d'), w: [.6, .6, .6, .6], flash: 0,
  mood(m, d = 1200) { const t = MOOD[m] || m; t.forEach((v, i) => tw(this.w, { [i]: v }, d, 'glide')); },
  draw(t) {
    const x = this.x, W = bgc.width, H = bgc.height; x.globalCompositeOperation = 'source-over'; x.fillStyle = '#060608'; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter';
    const cs = ['#C6F432', '#7FB8FF', '#8A3FFC', '#FF6B5A'];
    for (let i = 0; i < 4; i++) {
      const a = t * .00006 * (1 + i * .3) + i * 1.7, px = W * (.5 + .38 * Math.cos(a + i)), py = H * (.5 + .34 * Math.sin(a * 1.3 + i * 2)), r = W * (.32 + .08 * Math.sin(a * 2));
      const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, rgba(cs[i], .32 * this.w[i])); g.addColorStop(1, rgba(cs[i], 0)); x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
    if (this.flash > .01) { x.fillStyle = `rgba(255,255,255,${this.flash * .5})`; x.fillRect(0, 0, W, H); }
  }
};
const MOOD = { dark: [.12, .12, .15, .1], open: [.5, .5, .7, .5], blue: [.25, .9, .45, .15], lime: [.9, .3, .25, .15], purple: [.2, .4, 1, .3], coral: [.25, .25, .45, 1], warm: [.5, .2, .3, .8], even: [.5, .5, .5, .5] };

/* chromatic punch + shake */
function punch(ms = 260, shake = 0) {
  if (RM) return; stage.classList.add('ca'); setTimeout(() => stage.classList.remove('ca'), ms);
  if (shake) { scenesEl.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${shake}px,${-shake * .6}px)` }, { transform: `translate(${-shake * .7}px,${shake * .4}px)` }, { transform: 'translate(0,0)' }], { duration: 260, easing: 'ease-out' }); }
}
function flash(v = .8) { BG.flash = v; tw(BG, { flash: 0 }, 700, 'arrive'); }

/* ---------- scene manager ---------- */
const SCN = [];
const HAND = {}; // hand-off data between scenes
function scene(def) { const s = Object.defineProperties({ steps: 1, step: 0, va: 0, block: false }, Object.getOwnPropertyDescriptors(def)); SCN.push(s); return s; }
const nSteps = s => typeof s.steps === 'function' ? s.steps() : s.steps;
let si = 0; const LEAVING = [];
function on(el, v = true, c = 'in') { if (el) el.classList.toggle(c, !!v); return el; }
function onAll(sel, root, v, c = 'in') { $$(sel, root).forEach(e => e.classList.toggle(c, !!v)); }
function buildAll() {
  scenesEl.innerHTML = '';
  SCN.forEach((s, i) => { const r = document.createElement('section'); r.className = 'scene sc-' + s.id; r.dataset.s = s.id; scenesEl.appendChild(r); s.root = r; s.idx = i; s.build && s.build(r); });
}
function enterScene(i, dir) {
  const s = SCN[i]; si = i; s.va = s.va || 0; tw(s, { va: 1 }, 650, 'glide', dir === 0 ? 0 : 150);
  s.root.classList.add('on'); s.enter && s.enter(dir);
  s.step = dir < 0 ? nSteps(s) - 1 : 0; s.show(s.step, dir, dir < 0);
  updateProg(); try { sessionStorage.setItem('tcw26-at', JSON.stringify([si, s.step])); } catch (e) { }
}
function go(i, dir) {
  if (i < 0 || i >= SCN.length) return;
  const old = SCN[si];
  if (old) { old.leave && old.leave(dir); old.root.classList.remove('on'); tw(old, { va: 0 }, 550, 'glide'); if (!LEAVING.includes(old)) LEAVING.push(old); }
  enterScene(i, dir);
}
function next(force) {
  ensureCtx(); const s = SCN[si];
  if (s.block && !force) { nudge(); return; }
  if (s.step < nSteps(s) - 1) { s.step++; s.show(s.step, 1, false); updateProg(); saveAt(); }
  else if (si < SCN.length - 1) go(si + 1, 1);
}
function prev() { const s = SCN[si]; if (s.step > 0) { s.step--; s.show(s.step, -1, true); updateProg(); saveAt(); } else if (si > 0) go(si - 1, -1); }
function jump(i) { if (i === si) return; go(i, 1); }
function saveAt() { try { sessionStorage.setItem('tcw26-at', JSON.stringify([si, SCN[si].step])); } catch (e) { } }
function nudge() { const h = $('#nudge'); h.classList.remove('show'); void h.offsetWidth; h.classList.add('show'); }
function updateProg() { $$('#prog i').forEach((b, i) => { const s = SCN[i], n = nSteps(s); b.style.setProperty('--p', i < si ? 1 : i > si ? 0 : (s.step + 1) / n); b.classList.toggle('cur', i === si); }); }

/* ---------- main loop ---------- */
let last = performance.now();
function loop(t) {
  const dt = Math.min(.05, (t - last) / 1000); last = t; NOW = t;
  runTweens(); SPR.forEach(s => s.step(dt)); BG.draw(t);
  gx.setTransform(1, 0, 0, 1, 0, 0); gx.clearRect(0, 0, 1920, 1080);
  for (let i = LEAVING.length - 1; i >= 0; i--) { const s = LEAVING[i]; if (s.va <= .004 || s === SCN[si]) { LEAVING.splice(i, 1); continue; } if (s.frame) { gx.save(); gx.globalAlpha = s.va; s.frame(t, dt, gx, s.va); gx.restore(); } }
  const s = SCN[si]; if (s && s.frame) { gx.save(); gx.globalAlpha = Math.max(.001, s.va); s.frame(t, dt, gx, s.va); gx.restore(); }
  requestAnimationFrame(loop);
}

/* ---------- keyboard ---------- */
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea,select')) { if (e.key === 'Escape') e.target.blur(); return; }
  const k = e.key;
  if (e.repeat && !['ArrowRight', 'ArrowLeft'].includes(k)) return;
  if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Enter') { e.preventDefault(); if (e.repeat) return; closePanels(); next(e.shiftKey); }
  else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); if (e.repeat) return; prev(); }
  else if (k === 'p' || k === 'P' || k === 'k' || k === 'K' || k === 'MediaPlayPause') { SCN[si].play ? SCN[si].play() : null; }
  else if (k === 'r' || k === 'R') { SCN[si].restart && SCN[si].restart(); }
  else if (k === 'm' || k === 'M') { SCN[si].marker && SCN[si].marker(); }
  else if (k === 't' || k === 'T') tapTempo();
  else if (k === 'f' || k === 'F') fullscreen();
  else if (k === 'Home') go(0, 1);
  else if (k === 's' || k === 'S') togglePanel('setup');
  else if (k === 'a' || k === 'A') togglePanel('assets');
  else if (k === 'c' || k === 'C') togglePanel('credits');
  else if (k === 'h' || k === 'H' || k === '?') togglePanel('help');
  else if (k === 'w' || k === 'W') toggleWords();
  else if (k === 'Escape') closePanels();
  else if (/^[0-9]$/.test(k)) { const i = k === '0' ? 9 : +k - 1; jump(e.shiftKey ? i + 10 : i); }
  else if (k === '-' || k === '_') jump(SCN.length - 1);
});
stage.addEventListener('click', e => { if (e.target.closest('button,a,input,label,.panel')) return; });
function fullscreen() { const d = document.documentElement; try { if (!document.fullscreenElement) (d.requestFullscreen || d.webkitRequestFullscreen).call(d)?.catch?.(() => { }); else document.exitFullscreen(); } catch (e) { } }
let cursorT; addEventListener('mousemove', () => { document.body.classList.remove('nocursor'); clearTimeout(cursorT); cursorT = setTimeout(() => document.body.classList.add('nocursor'), 2200); });

/* ---------- tap tempo: BPM is measured from your taps, never invented ---------- */
let TAPS = [], tapHide;
function tapTempo() {
  const now = performance.now(); TAPS = TAPS.filter(t => now - t < 3200); TAPS.push(now);
  const el = $('#tap'); el.classList.add('show'); clearTimeout(tapHide); tapHide = setTimeout(() => el.classList.remove('show'), 4500);
  const b = $('b', el);
  if (TAPS.length >= 4) { const g = TAPS.slice(1).map((t, i) => t - TAPS[i]); const bpm = 60000 / (g.reduce((a, c) => a + c) / g.length); b.textContent = Math.round(bpm); el.classList.add('ok'); }
  else { b.textContent = '·'.repeat(TAPS.length); el.classList.remove('ok'); }
  el.animate([{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'ease-out' });
}

/* ---------- word counter (W) ---------- */
let WORDS = false;
function toggleWords() { WORDS = !WORDS; document.body.classList.toggle('wc', WORDS); if (WORDS) countWords(); }
function visible(el) { for (let e = el; e && e !== scenesEl; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .2) return false; } return true; }
function countWords() {
  if (!WORDS) return; const root = SCN[si].root; let n = 0;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let txt = '';
  while (walker.nextNode()) { const tn = walker.currentNode; const p = tn.parentElement; if (!p || p.closest('[data-nowc]') || !visible(p)) continue; txt += (p.classList.contains('ltr') ? '' : ' ') + tn.textContent + (p.classList.contains('ltr') ? '' : ' '); }
  n = (txt.match(/[A-Za-z0-9À-ÿ'’&]+/g) || []).filter(w => w !== '&').length;
  const el = $('#wc'); el.textContent = n + ' / 10 words'; el.classList.toggle('over', n > 10);
}
setInterval(() => { if (WORDS) countWords(); }, 700);

/* ---------- panels: setup, assets, credits, help ---------- */
function closePanels() { $$('.panel').forEach(p => p.classList.remove('open')); }
function togglePanel(id) { const p = $('#' + id); const was = p.classList.contains('open'); closePanels(); if (!was) { (PANELS[id] || (() => { }))(p); p.classList.add('open'); } }
const PANELS = {
  help(p) {
    p.innerHTML = `<h2>Keys</h2><table>${[
      ['→  PageDown  Space', 'next step'], ['←  PageUp', 'back one step'], ['P / K', 'play · pause audio'], ['R', 'restart excerpt'], ['M', 'reveal next marker word'],
      ['T', 'tap tempo (measures BPM from your taps)'], ['F', 'fullscreen'], ['1–9, 0', 'jump to scene 1–10'], ['Shift+1–5', 'jump to scene 11–15'], ['-', 'summary'], ['Shift+→', 'force-advance (even during your track)'],
      ['S', 'setup: load audio, photos, times, markers'], ['A', 'asset check'], ['W', 'word counter'], ['C', 'credits'], ['Esc', 'close panel']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`;
  },
  assets(p) {
    const L = ASSET.list; const miss = L.filter(x => !ASSET.has(x));
    const groups = {}; L.forEach(x => { const g = x.split('/')[1]; (groups[g] ||= []).push(x); });
    p.innerHTML = `<h2>Asset check <small>${L.length - miss.length} / ${L.length} found</small></h2>
      <p class="note">Missing images are simply left out of the layout — nothing empty is ever shown. Audio files are needed for the needle drops and your track. Load files with <b>S</b>, or put them in the <code>assets</code> folder with exactly these names.</p>
      ${Object.entries(groups).map(([g, xs]) => `<h3>${esc(g)}</h3><ul class="al">${xs.map(x => `<li class="${ASSET.has(x) ? 'ok' : 'no'}">${ASSET.has(x) ? '✓' : '✗'} <code>${esc(x)}</code>${ASSET.over[x] ? ' <em>(loaded in browser)</em>' : ''}</li>`).join('')}</ul>`).join('')}`;
  },
  credits(p) {
    const C = window.CREDITS || [];
    p.innerHTML = `<h2>Image credits</h2><p class="note">Album artwork © the respective labels, used for educational commentary. Photos from Wikimedia Commons under the licences listed.</p>
      <table class="cr">${C.map(c => `<tr><td><code>${esc(c.file)}</code></td><td>${esc(c.what)}</td><td>${esc(c.by)}</td><td>${esc(c.lic)}</td></tr>`).join('')}</table>`;
  },
  setup(p) { renderSetup(p); }
};
const SETUP_FIELDS = () => [
  ['Needle drop 1 — Painted You Pretty', [
    ['file', 'excerpts.0.audio', 'Audio file (your trimmed 15–30 s excerpt)'],
    ['num', 'excerpts.0.start', 'Start inside file (s) — blank = 0'], ['num', 'excerpts.0.end', 'End inside file (s) — blank = end of file'],
    ['text', 'excerpts.0.shownStart', 'Printed start in full song (e.g. 1:02)'], ['text', 'excerpts.0.shownEnd', 'Printed end (e.g. 1:28)'],
    ['markers', 'excerpts.0.markers', 'Marker words (seconds from excerpt start · one word)']]],
  ['Needle drop 2 — West Texas Degenerate', [
    ['file', 'excerpts.1.audio', 'Audio file (your trimmed 15–30 s excerpt)'],
    ['num', 'excerpts.1.start', 'Start inside file (s)'], ['num', 'excerpts.1.end', 'End inside file (s)'],
    ['text', 'excerpts.1.shownStart', 'Printed start (e.g. 2:10)'], ['text', 'excerpts.1.shownEnd', 'Printed end'],
    ['markers', 'excerpts.1.markers', 'Marker words']]],
  ['Your composition', [
    ['text', 'single.title', 'Track title'], ['text', 'single.by', 'Your name'], ['file', 'single.cover', 'Cover art (square)'],
    ['file', 'single.mix', 'Full mix (60–90 s)'],
    ...CONFIG.single.tracks.flatMap((t, i) => [['text', `single.tracks.${i}.name`, `Track ${i + 1} name`], ['file', `single.tracks.${i}.path`, `Track ${i + 1} solo export`], ['num', `single.tracks.${i}.pan`, `Track ${i + 1} pan (-1 left … 1 right)`]]),
    ['tags', 'single.tags', 'Research tags (seconds · short text)']]],
  ['Harmony (Scene 11) — from your transcription', [
    ['text', 'harmony.song', 'Song name'], ['text', 'harmony.key', 'Key (e.g. G)'],
    ['csv', 'harmony.progression', 'Progression as numerals, comma-separated (e.g. I, V, vi, IV)'],
    ['form', 'harmony.form', 'Form: section:bars:energy, comma-separated (e.g. intro:8:.3, verse:16:.5, chorus:16:.9)']]],
  ['Optional vocal clips (Scenes 7 & 10, 4–8 s each)', CONFIG.vocals.map((v, i) => ['file', `vocals.${i}.path`, v.name + ' vocal clip'])]
];
function renderSetup(p) {
  const F = SETUP_FIELDS();
  const val = k => { const v = getPath(CONFIG, k); return v == null ? '' : v; };
  const row = ([type, k, label]) => {
    if (type === 'file') { const path = val(k); const has = ASSET.has(path); return `<label class="f"><span>${esc(label)}<br><code>${esc(path)}</code> ${has ? '<b class="ok">✓ found</b>' : '<b class="no">missing</b>'}</span><input type="file" data-file="${esc(path)}" accept="${ASSET.isAudio(path) ? 'audio/*' : 'image/*'}">${ASSET.over[path] ? `<button data-clear="${esc(path)}">remove</button>` : ''}</label>`; }
    if (type === 'markers' || type === 'tags') { const arr = val(k) || []; const key = type === 'markers' ? 'word' : 'text'; return `<label class="f"><span>${esc(label)}</span><textarea data-k="${k}" data-type="${type}" rows="3" placeholder="${type === 'markers' ? '6.5 Steel\n14 Shuffle' : '8 Shuffle → honky-tonk\n31 Clarinet slide → steel'}">${esc(arr.map(m => (m.t ?? '') + ' ' + (m[key] || '')).join('\n'))}</textarea></label>`; }
    if (type === 'csv') return `<label class="f"><span>${esc(label)}</span><input data-k="${k}" data-type="csv" value="${esc((val(k) || []).join(', '))}"></label>`;
    if (type === 'form') return `<label class="f"><span>${esc(label)}</span><input data-k="${k}" data-type="form" value="${esc((val(k) || []).map(f => `${f.s}:${f.len}:${f.e}`).join(', '))}"></label>`;
    return `<label class="f"><span>${esc(label)}</span><input data-k="${k}" data-type="${type}" value="${esc(val(k))}"></label>`;
  };
  p.innerHTML = `<h2>Setup <small>saved in this browser</small></h2>
    <div class="bulk"><b>Bulk photos / audio</b><p class="note">Drop many files at once. Each is matched by its file name to the checklist path (e.g. <code>braxton-keith.jpg</code> → <code>assets/artists/braxton-keith.jpg</code>).</p><input type="file" id="bulk" multiple accept="image/*,audio/*"><div id="bulkres"></div></div>
    ${F.map(([h, rows]) => `<fieldset><legend>${esc(h)}</legend>${rows.map(row).join('')}</fieldset>`).join('')}
    <div class="row"><button id="rebuild">Apply &amp; rebuild</button><button id="resetall">Reset all setup</button></div>`;
  $$('input[data-file]', p).forEach(inp => inp.onchange = async () => { const f = inp.files[0]; if (!f) return; await ASSET.setFile(inp.dataset.file, f); renderSetup(p); });
  $$('button[data-clear]', p).forEach(b => b.onclick = async () => { await ASSET.setFile(b.dataset.clear, null); renderSetup(p); });
  $$('[data-k]', p).forEach(inp => inp.onchange = () => {
    const k = inp.dataset.k, t = inp.dataset.type; let v = inp.value;
    if (t === 'num') v = v.trim() === '' ? null : +v;
    else if (t === 'csv') v = v.split(',').map(s => s.trim()).filter(Boolean);
    else if (t === 'form') v = v.split(',').map(s => s.trim()).filter(Boolean).map(s => { const [a, b, c] = s.split(':'); return { s: (a || 'verse').trim().toLowerCase(), len: +b || 8, e: clamp(+c || .5, 0, 1) }; });
    else if (t === 'markers' || t === 'tags') { const key = t === 'markers' ? 'word' : 'text'; v = v.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const m = l.match(/^([\d.:]+)\s+(.*)$/); if (!m) return null; let s = m[1]; const sec = s.includes(':') ? s.split(':').reduce((a, x) => a * 60 + +x, 0) : +s; return { t: sec, [key]: m[2] }; }).filter(Boolean); }
    saveOvr(k, v);
  });
  $('#bulk', p).onchange = async e => {
    const files = [...e.target.files], hit = [], miss = [];
    const byName = {}; ASSET.collect().forEach(x => byName[x.split('/').pop().toLowerCase()] = x);
    for (const f of files) { const key = byName[f.name.toLowerCase()] || byName[f.name.toLowerCase().replace(/\.(jpeg|png|webp)$/, '.jpg')]; if (key) { await ASSET.setFile(key, f); hit.push(f.name); } else miss.push(f.name); }
    renderSetup(p); $('#bulkres', p).innerHTML = `<p class="ok">Matched: ${hit.map(esc).join(', ') || 'none'}</p>${miss.length ? `<p class="no">No match (rename to a checklist name): ${miss.map(esc).join(', ')}</p>` : ''}`;
  };
  $('#rebuild', p).onclick = () => { rebuild(); closePanels(); };
  $('#resetall', p).onclick = async () => { if (!confirm('Clear all setup values and loaded files from this browser?')) return; OVR = {}; try { localStorage.removeItem(OVR_KEY); } catch (e) { } for (const k of Object.keys(ASSET.over)) await ASSET.setFile(k, null); location.reload(); };
}
async function rebuild() {
  const cur = si, st = SCN[si].step; SCN[si].leave && SCN[si].leave(0);
  ASSET.collect(); await Promise.all(ASSET.list.filter(p => !ASSET.ok.has(p)).map(p => ASSET.probe(p)));
  AUDIO_LOAD(); buildAll(); si = cur; enterScene(cur, 1); while (SCN[si].step < st && SCN[si].step < nSteps(SCN[si]) - 1) { SCN[si].step++; SCN[si].show(SCN[si].step, 1, true); }
}
let AUDIO_LOAD = () => { };

/* ---------- boot ---------- */
async function boot() {
  bgc.width = 480; bgc.height = 270; glc.width = 1920; glc.height = 1080;
  await ASSET.load();
  AUDIO_LOAD();
  buildAll();
  $('#prog').innerHTML = SCN.map(() => '<i></i>').join('');
  let at = [0, 0]; try { at = JSON.parse(sessionStorage.getItem('tcw26-at') || '[0,0]'); } catch (e) { }
  si = clamp(at[0] | 0, 0, SCN.length - 1); enterScene(si, 0);
  for (let k = 0; k < (at[1] | 0) && SCN[si].step < nSteps(SCN[si]) - 1; k++) { SCN[si].step++; SCN[si].show(SCN[si].step, 1, true); }
  updateProg();
  document.body.classList.add('ready');
  const miss = ASSET.list.filter(x => !ASSET.has(x) && !ASSET.isAudio(x)).length;
  if (miss) { const n = $('#boothint'); n.innerHTML = `${miss} image${miss > 1 ? 's' : ''} not found — press <b>A</b> for the list`; n.classList.add('show'); setTimeout(() => n.classList.remove('show'), 4500); }
  requestAnimationFrame(loop);
}
