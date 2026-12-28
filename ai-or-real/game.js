'use strict';
const $ = id => document.getElementById(id), PREFIX = 'aiorreal-v1-', PO = window.__peerOpts || { debug: 0 };
const AV = ['🦊','🐼','🐸','🦁','🐙','🦄','🐧','🐯','🐨','🦖','🐝','🦉','🐳','🦥','🐔','🤠','👽','🤖','👻','🧙','🥸','🍕','🌮','🚀'];
const RX = ['😂','🤯','😱','👏','🔥','🤔'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const img = h => 'img/' + h + '.jpg', L = 'ABCD', sleep = ms => new Promise(r => setTimeout(r, ms));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const show = id => { document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === id)); };
const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
let lockObj; const awake = async () => { try { lockObj = await navigator.wakeLock.request('screen'); } catch {} };
document.addEventListener('visibilitychange', () => { if (!document.hidden && lockObj) awake(); });

/* the host adds a small badge in the bottom right corner: keep buttons clear of it */
const badge = () => document.body.classList.toggle('nb', !!$('nl-badge-frame')); new MutationObserver(badge).observe(document.body, { childList: true }); badge();

/* ---------- sound: everything is synthesized, no files ---------- */
const S = (() => {
  let c, out, mus, nb, on = true, vol = store.get('aor_vol', 60) / 100, mode = null, step = 0, tmr, nt = 0;
  const init = () => { if (c) { if (c.state === 'suspended') c.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A(); const cp = c.createDynamicsCompressor(); out = c.createGain(); out.gain.value = on ? vol : 0; out.connect(cp).connect(c.destination); mus = c.createGain(); mus.gain.value = .5; mus.connect(out); nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; };
  const tone = (f, t, d, o = {}) => { if (!c) return; const { type = 'sine', g = .2, to, dst = out, a = .005 } = o; const s = c.createOscillator(), v = c.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (to) s.frequency.exponentialRampToValueAtTime(to, t + d); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(v).connect(dst); s.start(t); s.stop(t + d + .02); };
  const noise = (t, d, o = {}) => { if (!c) return; const { g = .2, f = 4000, q = .8, type = 'bandpass', to, dst = out } = o; const s = c.createBufferSource(), v = c.createGain(), b = c.createBiquadFilter(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(v).connect(dst); s.start(t, Math.random()); s.stop(t + d + .02); };
  const N = n => 440 * 2 ** ((n - 69) / 12);
  const CH = { lobby: [[50, 62, 65, 69, 72], [46, 58, 62, 65, 69], [53, 60, 65, 69, 72], [48, 60, 64, 67, 74]], think: [[45, 57, 60, 64, 67], [45, 57, 60, 65, 69], [41, 57, 60, 65, 67], [43, 55, 59, 62, 67]] };
  const tick = () => { if (!c || !mode) return; const bpm = mode === 'lobby' ? 112 : 92, sx = 60 / bpm / 4; while (nt < c.currentTime + .18) { const b = Math.floor(step / 16) % 4, k = step % 16, ch = CH[mode][b], t = nt, m = { dst: mus };
      if (mode === 'lobby') { if (k % 4 === 0) tone(130, t, .16, { ...m, to: 42, g: .5 }); if (k % 4 === 2) noise(t, .05, { ...m, f: 9000, g: .13, type: 'highpass' }); if (k === 4 || k === 12) noise(t, .13, { ...m, f: 1900, g: .2 }); if ([0, 3, 6, 10, 14].includes(k)) tone(N(ch[0] - 12), t, .2, { ...m, type: 'triangle', g: .42 }); if ([0, 2, 5, 7, 8, 11, 13].includes(k)) tone(N(ch[1 + (k * 3 + b) % 4] + 12), t, .24, { ...m, type: 'triangle', g: .13 }); }
      else { if (k === 0) { tone(N(ch[0] - 12), t, 1.9, { ...m, type: 'triangle', g: .36, a: .08 }); ch.slice(1).forEach(n => tone(N(n), t, 2.3, { ...m, g: .05, a: .5 })); } if (k % 4 === 0) noise(t, .03, { ...m, f: k % 8 ? 2100 : 2900, q: 9, g: .4 }); if ([2, 6, 9, 14].includes(k)) tone(N(ch[1 + (k + b) % 4] + 12), t, .42, { ...m, g: .1 }); }
      nt += sx; step++; } };
  const now = () => c ? c.currentTime + .01 : 0;
  return {
    init, vol(v) { vol = v; store.set('aor_vol', v * 100); if (out && on) out.gain.value = v; }, get v() { return vol; },
    toggle() { init(); on = !on; if (out) out.gain.value = on ? vol : 0; return on; },
    music(m) { if (mode === m) return; mode = m; clearInterval(tmr); if (m && c) { step = 0; nt = c.currentTime + .08; tmr = setInterval(tick, 60); } },
    kick() { const m = mode; mode = null; this.music(m); },
    join() { const t = now(); tone(523, t, .14, { type: 'triangle' }); tone(784, t + .08, .25, { type: 'triangle' }); },
    lock(n) { tone(N(72 + [0, 2, 4, 7, 9, 12, 14, 16][n % 8]), now(), .2, { type: 'triangle', g: .22 }); },
    whoosh() { noise(now(), .45, { f: 400, to: 5200, g: .22, q: 1.2 }); },
    shutter() { const t = now(); noise(t, .04, { f: 5200, g: .5 }); noise(t + .08, .06, { f: 2600, g: .4 }); },
    suspense(d) { if (!c) return; const t = now(); let x = 0, g = .2; while (x < d) { noise(t + x, .05, { f: 240, q: 1, g: .32 + x * .16, type: 'lowpass' }); tone(400 + x * 280, t + x, .035, { type: 'square', g: .035 }); x += g; g = Math.max(.045, g * .9); } tone(90, t, d, { type: 'sawtooth', to: 280, g: .06, a: d * .9 }); },
    ai() { if (!c) return; const t = now(); tone(75, t, .5, { to: 32, g: .7 }); for (let i = 0; i < 9; i++) tone(180 + Math.random() * 1900, t + i * .045, .06, { type: 'square', g: .075 }); noise(t, .4, { f: 6000, to: 500, g: .3 }); [57, 60, 63, 68].forEach((n, i) => tone(N(n), t + .1 + i * .02, .95, { type: 'sawtooth', g: .05 })); },
    real() { if (!c) return; const t = now(); this.shutter(); tone(95, t + .1, .3, { to: 42, g: .6 }); [60, 64, 67, 72, 76].forEach((n, i) => tone(N(n), t + .12 + i * .045, 1.1, { type: 'triangle', g: .13 })); },
    drop() { const t = now(); tone(110, t, .6, { to: 34, g: .75 }); noise(t, .5, { f: 900, to: 120, g: .35, type: 'lowpass' }); },
    fan() { if (!c) return; const t = now(); [[60, 0], [64, .13], [67, .26], [72, .4], [67, .62], [72, .76], [76, .76], [79, .76]].forEach(([n, d]) => { tone(N(n), t + d, d > .7 ? 1.6 : .3, { type: 'triangle', g: .2 }); tone(N(n), t + d, d > .7 ? 1.4 : .2, { type: 'sawtooth', g: .04 }); }); },
    tick() { tone(900, now(), .06, { type: 'square', g: .06 }); }, good() { const t = now(); [72, 76, 79].forEach((n, i) => tone(N(n), t + i * .07, .3, { type: 'triangle', g: .2 })); }
  };
})();

/* ---------- confetti ---------- */
const boom = (() => { const cv = $('conf'), x = cv.getContext('2d'); let ps = [], run = 0; const loop = () => { x.clearRect(0, 0, cv.width, cv.height); ps = ps.filter(p => p.y < cv.height + 40 && p.l-- > 0); for (const p of ps) { p.vy += .2; p.vx *= .988; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s * .3 * Math.abs(Math.cos(p.r * 2)), p.s, p.s * .6 * Math.abs(Math.cos(p.r * 2)) + 1); x.restore(); } if (ps.length) requestAnimationFrame(loop); else { run = 0; x.clearRect(0, 0, cv.width, cv.height); } };
  return (n = 120, X = .5, Y = .5, P = 13) => { if (calm) n = Math.min(n, 30); if (!run) { cv.width = innerWidth; cv.height = innerHeight; } for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = P * (.3 + Math.random()); ps.push({ x: X * cv.width, y: Y * cv.height, vx: Math.cos(a) * v, vy: Math.sin(a) * v - P * .55, r: a, vr: (Math.random() - .5) * .35, s: 7 + Math.random() * 9, l: 260, c: ['#ffb938', '#45d9ff', '#fff', '#3ddc84', '#ff7a59'][i % 5] }); } if (!run) { run = 1; loop(); } }; })();

/* ---------- full-screen photo with pinch, drag and double tap ---------- */
function zoom(src) {
  closeZoom(); const z = document.createElement('div'); z.className = 'zoom'; z.id = 'zoom'; z.innerHTML = `<img alt="" src="${src}"><button class="btn g">Close</button><p>Pinch or double tap to zoom</p>`; document.body.append(z);
  const im = z.querySelector('img'); let s = 1, x = 0, y = 0, last = 0, moved = 0; const pt = new Map();
  const draw = () => { if (s <= 1) { s = 1; x = y = 0; } const w = innerWidth * (s - 1), h = innerHeight * (s - 1); x = Math.min(0, Math.max(-w, x)); y = Math.min(0, Math.max(-h, y)); im.style.transform = `translate(${x}px,${y}px) scale(${s})`; };
  const at = (cx, cy, n) => { n = Math.min(7, Math.max(1, n)); x = cx - (cx - x) * n / s; y = cy - (cy - y) * n / s; s = n; draw(); };
  z.onpointerdown = e => { if (e.target.closest('button')) return; z.setPointerCapture(e.pointerId); pt.set(e.pointerId, e); moved = 0; };
  z.onpointermove = e => { const o = pt.get(e.pointerId); if (!o) return; if (pt.size === 1) { x += e.clientX - o.clientX; y += e.clientY - o.clientY; moved += Math.abs(e.clientX - o.clientX) + Math.abs(e.clientY - o.clientY); draw(); } else { const q = [...pt.entries()].find(k => k[0] !== e.pointerId)[1]; const d0 = Math.hypot(o.clientX - q.clientX, o.clientY - q.clientY), d1 = Math.hypot(e.clientX - q.clientX, e.clientY - q.clientY); moved = 99; if (d0 > 5) at((e.clientX + q.clientX) / 2, (e.clientY + q.clientY) / 2, s * d1 / d0); } pt.set(e.pointerId, e); };
  z.onpointerup = z.onpointercancel = e => { if (!pt.delete(e.pointerId) || moved > 8) return; const n = Date.now(); if (n - last < 320) { at(e.clientX, e.clientY, s > 1 ? 1 : 3); last = 0; } else last = n; };
  z.onwheel = e => at(e.clientX, e.clientY, s * (e.deltaY < 0 ? 1.2 : .83)); z.querySelector('button').onclick = closeZoom;
}
const closeZoom = () => $('zoom') && $('zoom').remove();

/* =====================================================================  HOST  ===================================================================== */
function host() {
  const T = window.THEMES, set = Object.assign({ time: 0, auto: true }, store.get('aor_set', {}));
  let peer, code = '', theme = null, qs = [], qi = -1, phase = 'home', token = 0, tmr = [], loops = [], ready = null, skip = null, holdT = null, nextT = null, endT = 0;
  const P = new Map(), all = () => [...P.values()], live = () => all().filter(p => p.on);
  const later = (f, ms) => { const t = setTimeout(f, ms); tmr.push(t); return t; }, clear = () => { tmr.forEach(clearTimeout); tmr = []; loops.forEach(f => f()); loops = []; };
  const send = (p, m) => { if (p.conn && p.conn.open) try { p.conn.send(m); } catch {} }, cast = m => all().forEach(p => send(p, m));
  const rank = () => all().sort((a, b) => b.score - a.score || a.tm - b.tm);
  const kind = () => qs[qi].p.length, dbl = () => qi > 7;

  /* home */
  $('split').innerHTML = `<img alt="" src="hero.jpg"><img class="px" alt="" id="spx">`;
  const pi = new Image(); pi.onload = () => { const c = document.createElement('canvas'); c.width = 48; c.height = 36; c.getContext('2d').drawImage(pi, 0, 0, 48, 36); $('spx').src = c.toDataURL(); }; pi.src = 'hero.jpg';
  function home() { phase = 'home'; clear(); token++; S.music(null); const done = store.get('aor_done', []); $('cards').innerHTML = T.map((t, i) => `<button class="card" data-i="${i}" style="animation-delay:${i * 55}ms"><i style="background-image:url(${img(t.q[8].p[i % 4][0])})"></i><em>${t.icon}</em>${done.includes(t.id) ? '<u>Played</u>' : ''}<span><b>${esc(t.name)}</b><small>${esc(t.sub)}</small></span></button>`).join(''); show('home'); if (P.size) cast({ t: 'lobby', th: '', n: '' }); }
  $('cards').onclick = e => { const b = e.target.closest('.card'); if (b) { S.init(); awake(); lobby(T[+b.dataset.i]); } };
  $('jf').onsubmit = e => { e.preventDefault(); const c = $('jc').value.replace(/\D/g, ''); if (c.length === 6) location.search = '?join=' + c; else $('jc').focus(); };

  /* lobby */
  function lobby(t) {
    theme = t; phase = 'lobby'; clear(); token++; show('lobby'); S.music('lobby'); $('lt').textContent = t.icon + ' ' + t.name;
    for (const p of all()) if (!p.on) P.delete(p.pid);
    for (const p of all()) Object.assign(p, { score: 0, tm: 0, streak: 0, ans: {}, st: { ok: 0, fool: 0, sus: 0, best: 0 } });
    qs = t.q.map(q => ({ s: q.s, p: shuffle(q.p).map(x => [x[0], x[1], x[2].replace(/^(AI|Real)[:,!]\s*/, '').replace(/^./, c => c.toUpperCase())]) })); qi = -1;
    ready = Promise.all(qs.flatMap(q => q.p).map(p => new Promise(r => { const m = new Image(); m.onload = m.onerror = r; m.src = img(p[0]); })));
    names(); all().forEach(sync); if (!peer) open();
  }
  function open(n = 0) {
    if (typeof Peer === 'undefined') { $('url').textContent = 'Could not load the connection library. Check the internet and reload.'; return; }
    const c = String(Math.floor(1e5 + Math.random() * 9e5)); const bad = 'The room could not open. Use the web link in Chrome or Safari, not inside an app preview.';
    try { peer = new Peer(PREFIX + c, PO); } catch { $('url').textContent = bad; return; }
    const g = setTimeout(() => { if (!peer.open) $('url').textContent = bad; }, 12000);
    peer.on('open', () => { clearTimeout(g); code = c; const u = location.origin + location.pathname.replace(/index\.html$/, '') + '?join=' + c; $('code').textContent = c; $('url').textContent = u.replace(/^https?:\/\//, ''); qr(u); });
    peer.on('error', e => { if (e.type === 'unavailable-id' && n < 5) { peer.destroy(); open(n + 1); } else if (e.type !== 'peer-unavailable' && !code) $('url').textContent = bad; });
    peer.on('disconnected', () => { if (!peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch {} }, 1500); });
    peer.on('connection', k => { k.on('data', d => data(k, d)); k.on('close', () => { const p = all().find(p => p.conn === k); if (p) { p.on = false; pres(); } }); });
  }
  function qr(u) { if (typeof qrcode === 'undefined') { $('qr').textContent = ''; return; } const q = qrcode(0, 'M'); q.addData(u); q.make(); const n = q.getModuleCount(); let d = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c},${r}h1v1h-1z`; $('qr').innerHTML = `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR code to join"><path d="${d}" fill="#07080d"/></svg>`; }
  function names() {
    const box = $('pl'); const seen = new Set();
    for (const p of all()) { let el = box.querySelector(`[data-p="${p.pid}"]`); if (!el) { el = document.createElement('button'); el.dataset.p = p.pid; el.innerHTML = `<b>${p.av}</b><span></span>`; box.append(el); } el.className = 'chip' + (p.on ? '' : ' off') + (p.ctl ? ' ctl' : ''); el.lastChild.textContent = p.name + (p.wins ? ' ' + '🏆'.repeat(Math.min(p.wins, 5)) : '') + (p.ctl ? ' · clicker' : ''); seen.add(p.pid); }
    [...box.children].forEach(e => seen.has(e.dataset.p) || e.remove());
    const n = live().length; $('start').disabled = !n; $('start').textContent = n ? `Start with ${n} player${n > 1 ? 's' : ''}` : 'Waiting for players';
  }
  $('pl').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; const p = P.get(b.dataset.p); p.ctl = !p.ctl; names(); clicker(); };
  const pres = () => { names(); pips(); if (phase === 'question') check(); };
  setInterval(() => { const n = Date.now(); for (const p of all()) { if (p.on && n - p.seen > 11000) { p.on = false; pres(); } send(p, { t: 'pong' }); } }, 3000);

  /* messages from phones */
  function data(k, d) {
    if (!d || typeof d !== 'object') return;
    if (d.t === 'join') {
      const pid = String(d.pid || '').replace(/[^a-z0-9]/gi, '').slice(0, 40); if (!pid) return; let p = P.get(pid); const av = AV.includes(d.av) ? d.av : AV[P.size % AV.length];
      if (p) { if (p.conn !== k) { const o = p.conn; p.conn = k; try { o && o.close(); } catch {} } }
      else { if (P.size >= 40) return; let nm = String(d.name || '').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Player', b = nm, i = 2; while (all().some(x => x.name.toLowerCase() === nm.toLowerCase())) nm = b.slice(0, 11) + ' ' + i++; p = { pid, name: nm, av, conn: k, score: 0, tm: 0, streak: 0, ans: {}, wins: 0, ctl: false, st: { ok: 0, fool: 0, sus: 0, best: 0 } }; P.set(pid, p); S.join(); if (phase === 'lobby') boom(18, .35 + Math.random() * .5, .55, 7); }
      p.on = true; p.seen = Date.now(); send(p, { t: 'hi', name: p.name, av: p.av }); if (qs.length) send(p, { t: 'pre', im: shuffle(qs.flatMap(q => q.p.map(x => x[0]))) }); sync(p); pres(); return;
    }
    const p = all().find(p => p.conn === k); if (!p) return; p.seen = Date.now(); if (!p.on) { p.on = true; pres(); }
    if (d.t === 'rx' && RX.includes(d.e)) { if (Date.now() - (p.lr || 0) > 300) { p.lr = Date.now(); float(d.e, p); } }
    else if (d.t === 'go' && p.ctl) go();
    else if (d.t === 'ans' && phase === 'question' && d.i === qi) {
      const n = kind(); let v = d.v;
      if (v === null) { delete p.ans[qi]; }
      else { if (n === 1 ? !(v === 0 || v === 1) : n === 3 ? ![0, 1, 2].includes(v) : !(Array.isArray(v) && v.length === 4 && v.every(x => x === 0 || x === 1))) return; const first = !(qi in p.ans); p.ans[qi] = { v, at: performance.now() - endT }; if (first) S.lock(live().filter(x => qi in x.ans).length - 1); }
      send(p, { t: 'ack', i: qi, v }); pips(); check();
    }
  }
  function float(e, p) { const f = document.createElement('div'); f.className = 'fl'; f.innerHTML = `${e}<small>${esc(p.name)}</small>`; f.style.left = 5 + Math.random() * 86 + 'vw'; f.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); f.style.setProperty('--rz', (Math.random() * 40 - 20) + 'deg'); document.body.append(f); setTimeout(() => f.remove(), 3500); }
  const label = () => ({ lobby: 'Start the game', intro: 'Skip', question: 'Reveal now', reveal: 'Next', scores: 'Next' }[phase] || ''), clicker = () => all().forEach(p => send(p, { t: 'ctl', l: p.ctl ? label() : '' }));
  const qm = p => ({ t: 'q', i: qi, n: qs.length, s: qs[qi].s, im: qs[qi].p.map(x => x[0]), d: dbl(), v: p.ans[qi] ? p.ans[qi].v : null });
  function sync(p) { if (phase === 'lobby') send(p, { t: 'lobby', th: theme.icon + ' ' + theme.name, n: P.size }); else if (phase === 'question') send(p, qm(p)); else if ((phase === 'reveal' || phase === 'scores') && p.res) send(p, p.res); else if (phase === 'end' && p.fin) send(p, p.fin); else send(p, { t: 'wait' }); send(p, { t: 'ctl', l: p.ctl ? label() : '' }); }

  /* flow */
  const ROUND = { 0: ['Round 1', 'AI or Real?', 'One photo at a time. Decide if it really happened.'], 5: ['Round 2', 'Spot the fake', 'Three photos. Exactly one was made by AI.'], 8: ['Round 3', 'Sort all four', 'Double points. None could be AI, or every single one.'] };
  async function start() { if (!live().length) return; const t = ++token; $('start').disabled = true; $('start').textContent = 'Loading photos...'; await Promise.race([ready, sleep(12000)]); if (t !== token) return; cast({ t: 'pre', im: shuffle(qs.flatMap(q => q.p.map(x => x[0]))) }); step(0); }
  function step(i) {
    clear(); closeZoom(); const t = ++token; qi = i; if (i >= qs.length) return finish(); if (!ROUND[i]) return ask();
    phase = 'intro'; S.music(null); S.drop(); const [a, b, c] = ROUND[i]; $('irn').textContent = a; $('ip').textContent = c; $('ih').innerHTML = b.split(' ').map((w, k) => `<span style="animation-delay:${.15 + k * .14}s" class="${w === 'AI' || w === 'fake' ? 'a' : w === 'Real?' ? 'r' : ''}">${w}</span>`).join(' '); show('intro'); cast({ t: 'intro', a, b, c }); clicker(); later(() => S.whoosh(), 250); later(() => t === token && ask(), i ? 4200 : 3900);
  }
  const shotHTML = (p, k, n) => `<div class="cell"><div class="shot enter" data-k="${k}" style="animation-delay:${k * .14}s"><div class="ph"><img alt="Photo ${n > 1 ? L[k] : ''}" src="${img(p[0])}" style="animation-delay:${k * .14}s"></div><canvas class="fx"></canvas><div class="bk"><i></i><i></i><i></i><i></i></div>${n > 1 ? `<div class="lt">${L[k]}</div>` : ''}<div class="stamp">${''}</div></div>${n === 3 ? '<div class="cap"></div>' : ''}</div>`;
  function ask() {
    clear(); ++token; phase = 'question'; const q = qs[qi], n = kind(); for (const p of all()) p.res = null; endT = performance.now();
    $('gt').textContent = theme.icon + ' ' + theme.name; $('gx').hidden = !dbl(); $('dots').innerHTML = qs.map((_, k) => `<i class="${k < qi ? 'd' : k === qi ? 'c' : ''} ${k === 5 || k === 8 ? 'br' : ''}"></i>`).join('');
    const shots = `<div class="shots">${q.p.map((p, k) => shotHTML(p, k, n)).join('')}</div>`, st = $('stage'); st.className = 'stage k' + n;
    st.innerHTML = n === 3 ? `<div id="head"><h1>${esc(q.s)}</h1></div>${shots}<div id="info"></div>` : shots + `<div class="side" id="info"><h1 class="verdict">${esc(q.s)}</h1><p class="sub verdict" style="animation-delay:.15s">${n === 1 ? 'Did a camera take this, or did AI make it?' : 'Mark each photo AI or Real. It could be none of them. It could be all of them.'}</p></div>`;
    st.querySelectorAll('.shot').forEach(e => e.addEventListener('click', () => zoom(e.querySelector('img').src))); show('game'); S.whoosh(); later(() => S.shutter(), 200); S.music('think');
    btn('Reveal now', false); $('next').className = 'btn g'; cast0(); pips(); clicker();
    if (set.time) { const end = performance.now() + set.time * 1000; let last = 99; const iv = setInterval(() => { const s = Math.ceil((end - performance.now()) / 1000); if (s !== last) { last = s; if (s <= 5 && s > 0) S.tick(); pips(s); } if (s <= 0) { clearInterval(iv); reveal(); } }, 200); loops.push(() => clearInterval(iv)); }
  }
  const cast0 = () => all().forEach(p => send(p, qm(p)));
  let secs = null;
  function pips(s) { if (s !== undefined) secs = s; if (phase !== 'question') secs = null; if (!['question', 'hold', 'reveal'].includes(phase)) return; const w = $('who'); for (const p of all()) { let e = w.querySelector(`[data-p="${p.pid}"]`); if (!e) { e = document.createElement('div'); e.dataset.p = p.pid; e.textContent = p.av; e.title = p.name; w.append(e); } e.className = 'pip' + (qi in p.ans ? ' in' : '') + (p.on ? '' : ' off'); } [...w.children].forEach(e => P.has(e.dataset.p) || e.remove()); const a = live(), n = a.filter(p => qi in p.ans).length; $('cnt').textContent = phase === 'question' ? `${n} of ${a.length} locked in${secs ? ' · ' + secs + 's' : ''}` : ''; }
  function check() { clearTimeout(holdT); const a = live(); if (phase === 'question' && a.length && a.every(p => qi in p.ans)) { const t = token; holdT = setTimeout(() => { if (t === token && phase === 'question' && live().every(p => qi in p.ans)) reveal(); }, 1400); tmr.push(holdT); } }
  function btn(l, fill) { $('nl').textContent = l; const f = $('nf2'); f.classList.remove('go'); if (fill) { void f.offsetWidth; f.style.animationDuration = fill + 'ms'; f.classList.add('go'); } }

  /* the verdict effects */
  const flash = () => { const f = $('flash'); f.classList.remove('go'); void f.offsetWidth; if (!calm) f.classList.add('go'); };
  function glitch(el) {
    const cv = el.querySelector('.fx'), im = el.querySelector('img'), w = cv.width = 640, h = cv.height = 480, x = cv.getContext('2d'), sm = document.createElement('canvas'), sx = sm.getContext('2d'), t0 = performance.now(), D = calm ? 1 : 1050; let go = true; loops.push(() => go = false);
    (function f(now) { if (!go) return; const t = (now - t0) / D; if (t >= 1) { x.clearRect(0, 0, w, h); return; } const k = 1 - Math.max(0, t), b = Math.max(1, Math.round(56 * k * k)); sm.width = Math.max(8, w / b | 0); sm.height = Math.max(6, h / b | 0); sx.drawImage(im, 0, 0, sm.width, sm.height); x.globalAlpha = Math.min(1, k * 2.4); x.globalCompositeOperation = 'source-over'; x.imageSmoothingEnabled = false; x.drawImage(sm, 0, 0, w, h); for (let i = 0; i < 11 * k; i++) { const y = Math.random() * h, hh = 6 + Math.random() * 46, dx = (Math.random() - .5) * 170 * k; x.drawImage(sm, 0, y / h * sm.height, sm.width, Math.max(1, hh / h * sm.height), dx, y, w, hh); } x.globalCompositeOperation = 'screen'; x.fillStyle = Math.random() < .5 ? 'rgba(0,190,255,.35)' : 'rgba(255,40,140,.22)'; x.fillRect(0, Math.random() * h, w, h * .3 * k); requestAnimationFrame(f); })(t0);
  }
  function pixelFrame(el) {
    const r = el.getBoundingClientRect(), c = document.createElement('canvas'); c.className = 'fr'; el.append(c); const W = c.width = Math.round(r.width + 28), H = c.height = Math.round(r.height + 28), x = c.getContext('2d'), z = Math.max(7, Math.round(r.width / 62)), pts = [];
    for (let i = 0; i < W; i += z) for (let k = 0; k < 2; k++) { pts.push([i, k * z, i, k], [i, H - z - k * z, W + H + W - i, k]); } for (let j = 2 * z; j < H - 2 * z; j += z) for (let k = 0; k < 2; k++) { pts.push([W - z - k * z, j, W + j, k], [k * z, j, 2 * W + H + H - j, k]); }
    const per = 2 * (W + H), t0 = performance.now(), sd = pts.map(() => Math.random()); let go = true; loops.push(() => go = false);
    (function f(n) { if (!go) return; const t = Math.max(0, n - t0) / 1000, grow = Math.min(1, t / .7) * per / 2; x.clearRect(0, 0, W, H); pts.forEach((p, i) => { const d = Math.min(p[2], per - p[2]); if (d > grow) return; const wv = .5 + .5 * Math.sin(p[2] / per * 6.283 * 5 - t * 5 + sd[i] * 1.5), a = p[3] ? wv * .75 : .45 + wv * .55; if (a < .28) return; x.globalAlpha = a; x.fillStyle = sd[i] > .93 ? '#fff' : sd[i] > .6 ? '#8beaff' : '#45d9ff'; x.fillRect(p[0], p[1], z - 1, z - 1); }); if (!calm || t < 1) setTimeout(() => requestAnimationFrame(f), 28); })(t0);
  }
  function verdict(el, ai, big) { el.classList.remove('sus', 'enter', 'dim'); el.querySelector('.stamp').textContent = ai ? 'AI' : 'REAL'; el.classList.add(ai ? 'ai' : 'real'); const r = el.getBoundingClientRect(); if (ai) { S.ai(); glitch(el); pixelFrame(el); } else { S.real(); if (big) flash(); if (!calm) boom(big ? 46 : 14, (r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight, big ? 11 : 7); } }
  function suspend(els, ms) { els.forEach(e => { e.classList.remove('enter'); e.classList.add('sus'); }); S.suspense(ms / 1000); let g = 230, on = 0, t0 = performance.now(), go = true; loops.push(() => go = false); (function f() { if (!go || performance.now() - t0 > ms) return; on ^= 1; els.forEach((e, i) => e.style.setProperty('--c', (on ^ (i & 1)) ? '#ffb938' : '#45d9ff')); g = Math.max(55, g * .88); setTimeout(f, g); })(); return sleep(ms); }

  function score() {
    const q = qs[qi], n = kind(), truth = q.p.map(x => x[1]); const good = [];
    for (const p of all()) {
      const a = p.ans[qi]; let pts = 0, ok = false, right = [];
      if (a) { p.tm += a.at; const g = n === 3 ? truth.map((_, k) => +(k === a.v)) : n === 1 ? [a.v] : a.v; right = truth.map((t, k) => t === g[k]);
        if (n === 4) { const c = right.filter(Boolean).length; ok = c === 4; pts = c * 500; } else { ok = n === 3 ? truth[a.v] === 1 : right[0]; pts = ok ? 1000 : 0; }
        if (n !== 3) truth.forEach((t, k) => { if (right[k]) p.st.ok++; else if (t) p.st.fool++; else p.st.sus++; }); else if (ok) p.st.ok++; }
      else p.tm += performance.now() - endT;
      p.streak = ok ? p.streak + 1 : 0; p.st.best = Math.max(p.st.best, p.streak); const bonus = ok ? Math.min(500, (p.streak - 1) * 100) : 0; p.prev = p.score; p.score += pts + bonus; p.last = { ok, pts: pts + bonus, right, a: a ? a.v : null }; if (ok) good.push(p);
    }
    rank().forEach((p, i, o) => { p.res = { t: 'res', ok: p.last.ok, pts: p.last.pts, right: p.last.right, a: p.last.a, truth, im: q.p.map(x => x[0]), score: p.score, rank: i + 1, of: o.length, streak: p.streak }; }); return good;
  }
  const avs = l => l.length ? `<div class="av">${l.map((p, i) => `<span style="animation-delay:${.35 + i * .06}s">${p.av} ${esc(p.name)}</span>`).join('')}</div>` : '<div class="mute">Nobody</div>';
  async function reveal() {
    if (phase !== 'question') return; phase = 'hold'; const t = ++token; clear(); closeZoom(); const live2 = () => t === token; const q = qs[qi], n = kind(); $('next').style.visibility = 'hidden'; pips(); S.music(null); cast({ t: 'hold' }); clicker();
    const els = [...$('stage').querySelectorAll('.shot')]; score();
    const tell = () => { all().forEach(p => p.res && send(p, p.res)); };
    if (n === 1) {
      await suspend(els, 2000); if (!live2()) return; const [, ai, cap] = q.p[0]; verdict(els[0], ai, true); tell(); await sleep(420); if (!live2()) return;
      const v = x => all().filter(p => p.last.a === x);
      $('info').innerHTML = `<div class="verdict"><h1 class="${ai ? 'a' : 'r'}">${ai ? "It's AI" : "It's real"}</h1><p>${esc(cap)}</p></div><div class="votes"><div class="${ai ? '' : 'w'}"><h3>Said real</h3>${avs(v(0))}</div><div class="${ai ? 'w' : ''}"><h3>Said AI</h3>${avs(v(1))}</div></div>`;
      if (!v(1 - ai).length && v(ai).length > 1) boom(120, .75, .4);
    } else if (n === 3) {
      const o = [0, 1, 2].sort((a, b) => q.p[a][1] - q.p[b][1]), cap = k => { const c = els[k].parentNode.querySelector('.cap'); c.textContent = q.p[k][2]; c.classList.add('on'); };
      await suspend(els, 1900); if (!live2()) return; $('head').innerHTML = '<h1>&nbsp;</h1>';
      verdict(els[o[0]], 0); cap(o[0]); await sleep(1100); if (!live2()) return;
      els[o[1]].classList.remove('sus'); els[o[2]].classList.remove('sus'); await suspend([els[o[1]], els[o[2]]], 1300); if (!live2()) return;
      verdict(els[o[1]], 0); cap(o[1]); verdict(els[o[2]], 1); cap(o[2]); tell(); $('head').innerHTML = `<h1 class="verdict"><span class="a">${L[o[2]]}</span> was the fake</h1>`;
      $('info').innerHTML = `<div class="votes">${q.p.map((x, k) => `<div class="${x[1] ? 'w' : ''}"><h3>Picked ${L[k]}</h3>${avs(all().filter(p => p.last.a === k))}</div>`).join('')}</div>`;
    } else {
      $('info').innerHTML = '<div class="rows" id="rows"></div>';
      for (let k = 0; k < 4; k++) { els.forEach((e, i) => i > k && e.classList.add('dim')); await suspend([els[k]], k ? 1050 : 1700); if (!live2()) return; const [, ai, cap] = q.p[k]; verdict(els[k], ai); const got = all().filter(p => p.last.right[k]).length, d = document.createElement('div'); d.innerHTML = `<b class="t ${ai ? 'a' : 'r'}">${L[k]}</b><span>${esc(cap)}</span><small>${got} of ${all().length} right</small>`; $('rows').append(d); await sleep(750); if (!live2()) return; }
      tell(); const c = q.p.filter(x => x[1]).length, pf = all().filter(p => p.last.ok); const d = document.createElement('div'); d.className = 'verdict'; d.innerHTML = `<h1 style="font-size:clamp(30px,3.6vw,66px)">${c === 0 ? 'All four were <span class="r">real</span>' : c === 4 ? 'All four were <span class="a">AI</span>' : `${c} ${c > 1 ? 'were' : 'was'} <span class="a">AI</span>`}</h1><p style="margin-bottom:1vh">${pf.length ? 'Perfect score:' : 'Nobody got all four this time.'}</p>${pf.length ? avs(pf) : ''}`; $('info').prepend(d); if (pf.length) { boom(110, .75, .35); S.good(); } else if (c === 0 || c === 4) boom(60, .4, .4);
    }
    if (!live2()) return; phase = 'reveal'; $('next').style.visibility = ''; $('next').className = 'btn'; clicker(); const ms = n === 1 ? 6500 : n === 3 ? 10000 : 11000; btn('Next', set.auto ? ms : 0); if (set.auto) nextT = later(go, ms);
  }
  function standings() {
    clear(); const t = ++token; phase = 'scores'; show('scores'); clicker(); S.whoosh(); const now = rank(), was = all().sort((a, b) => a.prev0 - b.prev0 === 0 ? 0 : (b.prev0 || 0) - (a.prev0 || 0)), n = Math.min(10, now.length), bx = $('sb'), H = Math.min(innerHeight * .13, (innerHeight * .78) / n), mx = Math.max(1, now[0].score); $('sh').textContent = qi === 8 ? 'One question left' : 'Standings'; bx.innerHTML = '';
    now.slice(0, n).forEach((p, i) => { const w = Math.min(n - 1, was.indexOf(p)), e = document.createElement('div'); e.className = 'row'; e.style.cssText = `height:${H - 9}px;top:${w * H}px`; e.innerHTML = `<div class="fillb"></div><span class="n">${w + 1}</span><span>${p.av}</span><span class="nm">${esc(p.name)}</span><span class="up"></span><span class="s">${p.prev0 || 0}</span>`; bx.append(e);
      later(() => { e.style.top = i * H + 'px'; e.querySelector('.n').textContent = i + 1; e.querySelector('.fillb').style.width = p.score / mx * 100 + '%'; if (i < w) { e.querySelector('.up').textContent = '▲ ' + (w - i); } const s = e.querySelector('.s'), a = p.prev0 || 0, t0 = performance.now(); let go = true; loops.push(() => go = false); (function f(x) { if (!go) return; const k = Math.min(1, Math.max(0, x - t0) / 900); s.textContent = Math.round(a + (p.score - a) * (1 - (1 - k) ** 3)).toLocaleString(); if (k < 1) requestAnimationFrame(f); else p.prev0 = p.score; })(t0); }, 650); });
    later(() => now.length > 1 && S.good(), 1300); if (set.auto) later(() => t === token && go(), 5600);
  }
  async function finish() {
    clear(); const t = ++token; phase = 'end'; show('end'); const o = rank(), [a, b, c] = o; $('et').textContent = theme.icon + ' ' + theme.name; $('aw').innerHTML = ''; $('again').style.visibility = 'hidden';
    const dn = store.get('aor_done', []); if (!dn.includes(theme.id)) store.set('aor_done', [...dn, theme.id]);
    const col = (p, n) => `<div class="pc" style="${p ? '' : 'visibility:hidden'}"><div class="who"><div class="e">${p ? p.av : ''}</div><div class="nm">${p ? esc(p.name) : ''}</div><div class="s">${p ? p.score.toLocaleString() : ''}</div></div><div class="blk">${n}</div></div>`; $('pod').innerHTML = col(b, 2) + col(a, 1) + col(c, 3); const pc = $('pod').children;
    const W = [], used = new Set(), top = (f, min) => { const s = o.filter(p => f(p) >= min).sort((x, y) => f(y) - f(x) || used.has(x) - used.has(y)); if (s[0]) used.add(s[0]); return s[0]; }, add = (p, h, d) => { if (p) { W.push([p, h, d]); (p.aw = p.aw || []).push(h); } }; o.forEach(p => p.aw = []);
    if (o.length > 1) { let p; p = top(p => p.st.ok, 1); add(p, 'Human lie detector', p && `${p.st.ok} photos called right`); p = top(p => p.st.fool, 1); add(p, 'Fooled by the robots', p && `Believed ${p.st.fool} fake${p.st.fool > 1 ? 's' : ''}`); p = top(p => p.st.sus, 1); add(p, 'Trust issues', p && `Called ${p.st.sus} real photo${p.st.sus > 1 ? 's' : ''} fake`); p = top(p => p.st.best, 3); add(p, 'On fire', p && `${p.st.best} in a row`); }
    a.wins++; o.forEach((p, i) => { p.fin = { t: 'end', rank: i + 1, of: o.length, score: p.score, aw: p.aw }; }); cast({ t: 'hold', m: 'Who won?' }); clicker();
    await sleep(900); for (const [k, p] of [[2, c], [0, b], [1, a]]) { if (t !== token) return; if (!p) continue; S.suspense(k === 1 ? 2 : 1); await sleep(k === 1 ? 2050 : 1050); if (t !== token) return; pc[k].classList.add('on'); S.drop(); send(p, p.fin); boom(k === 1 ? 260 : 50, k === 1 ? .5 : k ? .73 : .27, .45, k === 1 ? 18 : 10); if (k === 1) { S.fan(); later(() => boom(160, .2, .5, 16), 500); later(() => boom(160, .8, .5, 16), 900); } await sleep(700); }
    if (t !== token) return; o.slice(3).forEach(p => send(p, p.fin)); $('aw').innerHTML = W.map(([p, h, d], i) => `<div style="animation-delay:${i * .25}s"><b>${p.av} ${esc(p.name)}: ${h}</b><span class="mute">${d}</span></div>`).join(''); $('again').style.visibility = ''; later(() => S.music('lobby'), 2200);
  }
  function go() { if (phase === 'lobby') start(); else if (phase === 'intro') ask(); else if (phase === 'question') reveal(); else if (phase === 'reveal') { if ([2, 4, 7, 8].includes(qi) && P.size > 1) standings(); else step(qi + 1); } else if (phase === 'scores') step(qi + 1); }
  $('start').onclick = start; $('next').onclick = go; $('scores').onclick = go; $('intro').onclick = go; $('lbBack').onclick = home; $('again').onclick = () => { for (const p of all()) p.prev0 = 0; home(); };
  let sure = 0; $('quit').onclick = () => { if (Date.now() - sure < 3000) { $('quit').textContent = 'End'; sure = 0; for (const p of all()) p.prev0 = 0; $('next').style.visibility = ''; home(); } else { sure = Date.now(); $('quit').textContent = 'End for sure?'; setTimeout(() => $('quit').textContent = 'End', 3000); } };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeZoom(); if ((e.key === ' ' || e.key === 'ArrowRight') && !/INPUT|SELECT|BUTTON/.test(e.target.tagName) && ['question', 'reveal', 'scores', 'intro'].includes(phase)) { e.preventDefault(); go(); } });
  document.querySelectorAll('[data-snd]').forEach(b => b.onclick = () => { const o = S.toggle(); document.querySelectorAll('[data-snd]').forEach(x => x.textContent = o ? 'Sound on' : 'Sound off'); });
  document.querySelector('[data-fs]').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch {} };
  $('otime').value = set.time; $('oauto').checked = set.auto; $('ovol').value = S.v * 100; $('otime').onchange = e => { set.time = +e.target.value; store.set('aor_set', set); }; $('oauto').onchange = e => { set.auto = e.target.checked; store.set('aor_set', set); }; $('ovol').oninput = e => S.vol(e.target.value / 100);
  addEventListener('beforeunload', e => { if (P.size && phase !== 'home') e.preventDefault(); });
  home();
}

/* =====================================================================  PHONE  ===================================================================== */
function phone(code) {
  show('phone'); let peer, conn, joined = false, name = store.get('aor_name', ''), av = store.get('aor_av', '') || AV[Math.floor(Math.random() * AV.length)], pid = store.get('aor_pid_' + code, ''), q = null, v = null, sent = false, seen = 0, rt = null, tries = 0;
  const m = $('pm'), ph = $('phone'), set = (h, cls = '') => { closeZoom(); ph.className = 'view on ' + cls; m.innerHTML = h; m.scrollTop = 0; };
  const card = h => `<div class="pc1">${h}</div>`, send = d => { if (conn && conn.open) try { conn.send(d); return true; } catch {} return false; };
  $('rb').innerHTML = RX.map(e => `<button data-e="${e}" aria-label="React ${e}">${e}</button>`).join(''); $('rb').onclick = e => { const b = e.target.closest('button'); if (b) send({ t: 'rx', e: b.dataset.e }); }; $('pk').onclick = () => send({ t: 'go' });
  function form(err) { set(card(`<h1><span class="a">AI</span> or <span class="r">Real?</span></h1><p>Game ${esc(code)}</p><form style="display:grid;gap:14px"><input maxlength="14" placeholder="Your name" autocomplete="nickname" value="${esc(name)}" aria-label="Your name"><div class="avs">${AV.map(a => `<button type="button" class="${a === av ? 's' : ''}" data-a="${a}">${a}</button>`).join('')}</div><button class="btn" style="font-size:20px">Join the game</button></form>${err ? `<p>${esc(err)}</p>` : ''}`));
    m.querySelector('.avs').onclick = e => { const b = e.target.closest('[data-a]'); if (b) { av = b.dataset.a; m.querySelectorAll('.avs button').forEach(x => x.classList.toggle('s', x === b)); } };
    m.querySelector('form').onsubmit = e => { e.preventDefault(); name = m.querySelector('input').value.trim(); if (!name) return m.querySelector('input').focus(); store.set('aor_name', name); store.set('aor_av', av); if (!pid) { pid = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('aor_pid_' + code, pid); } S.init(); awake(); connect(); }; }
  function connect() { set(card(`<div class="ico">${av}</div><h1>${joined ? 'Reconnecting' : 'Connecting'}</h1><p>${joined ? 'Your score is safe.' : 'One second.'}</p>`)); if (typeof Peer === 'undefined') return form('Check your internet, then reload.'); if (!peer || peer.destroyed) { try { peer = new Peer(PO); } catch { return form('Open the link in Safari or Chrome.'); } peer.on('open', dial); peer.on('error', e => { if (e.type === 'peer-unavailable' && !joined) { form('No game with that code. Scan the QR code again.'); } else retry(); }); peer.on('disconnected', () => { try { peer.reconnect(); } catch {} }); } else if (peer.open) dial(); else retry(); }
  function dial() { if (conn && conn.open) return; const c = conn = peer.connect(PREFIX + code, { reliable: true }); const g = setTimeout(() => { if (c === conn && !c.open) retry(); }, 9000); c.on('open', () => { clearTimeout(g); seen = Date.now(); tries = 0; c.send({ t: 'join', pid, name, av }); }); c.on('data', d => { if (c === conn) { seen = Date.now(); msg(d); } }); c.on('close', () => { if (c === conn && joined) retry(); }); c.on('error', () => { if (c === conn) retry(); }); }
  function retry() { if (rt) return; const o = conn; conn = null; try { o && o.close(); } catch {} if (joined) connecting(); if (++tries % 3 === 0 && peer) { try { peer.destroy(); } catch {} } rt = setTimeout(() => { rt = null; connect(); }, 1800); }
  const connecting = () => set(card(`<div class="ico">${av}</div><h1>Reconnecting</h1><p>Your score is safe.</p>`));
  setInterval(() => { if (!joined) return; if (conn && conn.open) { send({ t: 'ping' }); if (Date.now() - seen > 12000) retry(); } else if (!rt) retry(); }, 3000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && joined) { if (!conn || !conn.open) retry(); else { seen = Math.max(seen, Date.now() - 6000); send({ t: 'ping' }); } } });
  const pts = s => $('ps').textContent = s == null ? '' : s.toLocaleString() + ' pts';
  const pimg = (h, c = '') => `<button class="pimg ${c}" data-z="${h}" aria-label="Zoom photo"><img alt="" src="${img(h)}"></button>`;

  function ask(d) {
    q = d; v = d.v; sent = v !== null; const n = d.im.length, h = `<h2>${esc(d.s)}<small>${n === 1 ? 'Tap the photo to zoom in' : n === 3 ? 'Which one did AI make? Tap a photo to zoom.' : 'Double points. Any number could be AI.'}</small></h2>`;
    if (n === 4 && !v) v = [null, null, null, null];
    set(`<div class="pq">${h}${n === 1 ? pimg(d.im[0], 'one') + '<div class="two"><button class="ans re" data-v="0">Real</button><button class="ans im" data-v="1">AI</button></div>' : n === 3 ? '<div class="tri">' + d.im.map((x, k) => `<div>${pimg(x)}<button class="pick" data-v="${k}"><b>${L[k]}</b>is the AI</button></div>`).join('') + '</div>' : '<div class="quad">' + d.im.map((x, k) => `<div>${pimg(x)}<div class="seg"><button class="re" data-k="${k}" data-v="0">Real</button><button class="im" data-k="${k}" data-v="1">AI</button></div></div>`).join('') + '</div>'}<div class="lk" id="lk"></div></div>`); paint();
  }
  function paint() {
    if (!q || !$('lk')) return; const n = q.im.length;
    if (n < 4) { m.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('s', v === +b.dataset.v)); const t = m.querySelector('.two'); if (t) t.classList.toggle('picked', v !== null); $('lk').textContent = v === null ? '' : sent ? 'Locked in. You can switch until everyone is done.' : 'Sending...'; }
    else { m.querySelectorAll('.seg button').forEach(b => b.classList.toggle('s', v[+b.dataset.k] === +b.dataset.v)); const left = v.filter(x => x === null).length; $('lk').innerHTML = sent ? 'Locked in. You can switch until everyone is done.' : `<button class="btn" ${left ? 'disabled' : ''} data-lock>${left ? left + ' left to mark' : 'Lock it in'}</button>`; }
  }
  m.addEventListener('click', e => {
    const z = e.target.closest('[data-z]'); if (z) return zoom(img(z.dataset.z)); if (!q) return;
    if (e.target.closest('[data-lock]')) { sent = true; send({ t: 'ans', i: q.i, v }); buzz(); return paint(); }
    const b = e.target.closest('[data-v]'); if (!b) return; buzz(); if (q.im.length === 4) { v = [...v]; v[+b.dataset.k] = +b.dataset.v; if (sent) send({ t: 'ans', i: q.i, v }); } else { v = +b.dataset.v; sent = false; send({ t: 'ans', i: q.i, v }); } paint();
  });
  const buzz = () => { try { navigator.vibrate && navigator.vibrate(18); } catch {} };

  function msg(d) {
    if (!d || typeof d !== 'object' || d.t === 'pong') return;
    if (d.t === 'hi') { joined = true; $('pn').textContent = d.av + ' ' + d.name; av = d.av; $('rb').hidden = false; }
    else if (d.t === 'pre') d.im.forEach((h, i) => setTimeout(() => { new Image().src = img(h); }, i * 130));
    else if (d.t === 'ctl') { $('pk').hidden = !d.l; $('pk').firstChild.textContent = d.l; }
    else if (d.t === 'lobby') { q = null; pts(null); set(card(`<div class="ico">${av}</div><h1>You're in!</h1><p>${d.th ? 'Next up: ' + esc(d.th) : 'Waiting for the next theme.'}</p><p class="mute">Look for your name on the big screen.</p>`)); }
    else if (d.t === 'wait') { q = null; set(card(`<div class="ico">${av}</div><h1>You're in!</h1><p>Jump in on the next photo.</p>`)); }
    else if (d.t === 'intro') { q = null; set(card(`<p class="mute">${esc(d.a)}</p><h1>${esc(d.b)}</h1><p>${esc(d.c)}</p>`)); }
    else if (d.t === 'q') ask(d);
    else if (d.t === 'ack') { if (q && q.i === d.i) { if (q.im.length < 4) { if (v === d.v) sent = true; } paint(); } }
    else if (d.t === 'hold') { q = null; set(card(`<div class="ico">👀</div><h1>${esc(d.m || 'Look up!')}</h1><p>${d.m ? 'Watch the big screen.' : 'Answers are in.'}</p>`)); }
    else if (d.t === 'res') { q = null; pts(d.score); const n = d.im.length, c = d.right.filter(Boolean).length; const good = d.ok || (n === 4 && c > 2); if (d.ok) { boom(70, .5, .35, 10); S.good(); } buzz();
      set(card(`<h1>${d.a === null ? 'No answer' : d.ok ? (n === 4 ? 'All four!' : 'Got it!') : n === 4 ? `${c} of 4 right` : 'Fooled!'}</h1><div class="mini m${n}">${d.im.map((h, k) => `<div style="--c:${d.truth[k] ? 'var(--ai)' : 'var(--real)'};animation-delay:${k * .1}s"><img alt="" src="${img(h)}"><b>${d.truth[k] ? 'AI' : 'Real'}</b>${n === 4 && d.a ? `<em style="background:${d.right[k] ? 'var(--ok)' : 'var(--no)'}">${d.right[k] ? '✓' : '✕'}</em>` : n === 3 && d.a === k ? `<em style="background:${d.ok ? 'var(--ok)' : 'var(--no)'}">${d.ok ? '✓' : '✕'}</em>` : ''}</div>`).join('')}</div><h1 style="font-size:32px">+${d.pts.toLocaleString()}</h1><p>You're in ${ord(d.rank)} place${d.streak > 1 ? ` · ${d.streak} in a row` : ''}</p>`), good ? 'good' : 'bad'); }
    else if (d.t === 'end') { q = null; pts(d.score); set(card(`<div class="ico">${['🥇', '🥈', '🥉'][d.rank - 1] || '🎉'}</div><h1>${d.rank === 1 ? 'You won!' : ord(d.rank) + ' place'}</h1><p>${d.score.toLocaleString()} points</p>${d.aw.map(a => `<p><b style="color:#fff">${esc(a)}</b></p>`).join('')}`), d.rank === 1 ? 'good' : ''); if (d.rank < 4) { boom(d.rank === 1 ? 200 : 80, .5, .4, 14); S.fan(); } }
  }
  if (pid && name) connect(); else form();
}

const jc = (new URLSearchParams(location.search).get('join') || '').replace(/\D/g, '');
if (jc) phone(jc); else { const s = document.createElement('script'); s.src = 'themes.js'; s.onload = host; document.head.append(s); }
