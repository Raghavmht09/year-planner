// One clock for the waves, and the sounds of each look. Every sound is made here by the browser: no audio files.
// The picture (sea.js) and the sound read the same clock, so a wave is heard as it reaches the sand.
const Swell = (() => {
  const r = k => { const s = Math.sin(k * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const lands = k => (k + .5 + (r(k) - .5) * .22) * 11.6, size = k => .55 + .45 * r(k + 40); // seconds, and how big
  const COME = 6.2, UP = 3.3, REST = .35, BACK = 6.1, clamp = x => Math.max(0, Math.min(1, x));
  // pos: how far out the swell still is. out: how visible. run: how far up the sand, 0 to 1. wet: what it leaves behind
  const at = ms => {
    const t = ms / 1000, k0 = Math.floor(t / 11.6); let pos = 1, out = 0, run = 0, wet = 0, seed = 0;
    for (let k = k0 - 2; k <= k0 + 1; k++) {
      const s = t - lands(k), h = size(k);
      if (s > -COME && s < .5) { pos = s < 0 ? .60 * (-s / COME) ** .86 : 0; out = h * clamp((s + COME) / 2) * clamp((.5 - s) / .5); seed = k; }
      if (s >= 0) { const f = s < UP ? 1 - (1 - s / UP) ** 2.3 : s < UP + REST ? 1 : clamp(1 - (s - UP - REST) / BACK); run = Math.max(run, h * (f * f * (3 - 2 * f) * .4 + f * .6)); if (s < 15) wet = Math.max(wet, h * clamp(s / UP) * clamp((15 - s) / 9)); }
    }
    return { pos, out, run, wet, seed };
  };
  return { at, lands, size, next: ms => { let k = Math.floor(ms / 11600) - 1; while (lands(k) * 1000 < ms) k++; return k; } };
})();

const Sound = (() => {
  const KINDS = { sea: [['shore', 'Calm shore'], ['edge', 'Water’s edge'], ['shell', 'Inside a shell']], peak: [['wind', 'Wind'], ['stream', 'Stream'], ['fire', 'Campfire']] };
  const side = () => sea() ? 'sea' : 'peak';
  let ctx = null, out = null, bed = null, on = false, timer = 0, heard = -1, kindNow = ''; const cache = {};
  const kind = () => { let k = ''; try { k = localStorage.getItem('sound-' + side()); } catch { } const L = KINDS[side()]; return L.some(x => x[0] === k) ? k : L[0][0]; };

  // ---------- raw material: noise, and two small scenes painted sample by sample ----------
  const RATE = 32000;
  const paint = (secs, fn) => { const n = secs * RATE, over = RATE, b = ctx.createBuffer(2, n, RATE); for (let c = 0; c < 2; c++) { const x = fn(n + over, c), d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = x[i]; for (let i = 0; i < over; i++) { const k = i / over; d[i] = x[i] * Math.sqrt(k) + x[n + i] * Math.sqrt(1 - k); } } return b; }; // the end melts into the start, so a loop has no seam
  const pink = n => { const x = new Float32Array(n); let a = 0, b = 0, c = 0, d = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; a = .99765 * a + w * .099046; b = .963 * b + w * .2965164; c = .57 * c + w * 1.0526913; d = w * .1848; x[i] = (a + b + c + d) * .22; } return x; };
  const brown = n => { const x = new Float32Array(n); let a = 0; for (let i = 0; i < n; i++) { a = .996 * a + (Math.random() * 2 - 1) * .09; x[i] = a; } return x; };
  const made = {
    pink: () => paint(9, pink), brown: () => paint(9, brown),
    fizz: () => paint(7, n => { const x = new Float32Array(n); let y = 0; for (let i = 0; i < n; i++) { if (Math.random() < .035) y += Math.random() ** 3 * (Math.random() < .5 ? -1 : 1); x[i] = y * .8; y *= .42; } return x; }), // foam: thousands of tiny bubbles bursting
    drops: () => paint(13, n => { const x = new Float32Array(n); for (let k = 0; k < n / RATE * 30; k++) { const s = Math.random() * n | 0, f = 420 + 1500 * Math.random() ** 1.7, L = (.018 + .07 * Math.random()) * RATE, a = .05 + .20 * Math.random() ** 3, up = .25 + Math.random() * .9; let p = 0; for (let i = 0; i < L * 4 && s + i < n; i++) { p += 2 * Math.PI * f * (1 + up * i / (L * 4)) / RATE; x[s + i] += Math.sin(p) * a * Math.exp(-i / L) * Math.min(1, i / 40); } } return x; }),
    crackle: () => paint(13, n => { const x = new Float32Array(n); let calmFor = 0; for (let s = 0; s < n;) { s += (calmFor ? .05 : .28) * RATE * -Math.log(Math.random()) | 0; calmFor = calmFor ? calmFor - 1 : Math.random() < .25 ? 6 : 0; const big = Math.random() < .07, L = (big ? .011 : .0016 + .004 * Math.random()) * RATE, a = big ? .55 : .10 + .32 * Math.random() ** 2; let y = 0, z = 0; for (let i = 0; i < L * 6 && s + i < n; i++) { const w = Math.random() * 2 - 1; y += .55 * (w - y); z += .08 * (w - z); x[s + i] += (y - z) * a * Math.exp(-i / L); } } return x; })
  };
  const buf = k => cache[k] ??= made[k]();

  // ---------- building blocks ----------
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  const filt = (type, f, q, to) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
  const play = (b, to, rate = 1, until = 0) => { const s = ctx.createBufferSource(); s.buffer = buf(b); s.loop = true; s.playbackRate.value = rate; s.connect(to); s.start(ctx.currentTime, Math.random() * 6); if (until) s.stop(until); return s; };
  const sway = (param, depth, secs) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 1 / secs; g.gain.value = depth; o.connect(g); g.connect(param); o.start(); return o; };

  // ---------- the six places ----------
  const PLACE = {
    shore: o => { play('brown', filt('lowpass', 260, .3, gain(.09, o)), .8); play('pink', filt('bandpass', 520, .5, gain(.055, o)), .9); },
    edge: o => { play('brown', filt('lowpass', 320, .3, gain(.05, o))); play('pink', filt('bandpass', 700, .5, gain(.04, o))); play('fizz', filt('highpass', 2600, .3, gain(.07, o))); },
    shell: o => { [[215, 5, .60], [455, 7, .62], [880, 9, .36], [1420, 10, .16]].forEach(([f, q, v], i) => { const g = gain(v, o), b = filt('bandpass', f, q, g); sway(b.frequency, f * .05, 9 + i * 4); sway(g.gain, v * .30, 7 + i * 3); play('pink', b, .8 + i * .07); }); play('brown', filt('lowpass', 150, .3, gain(.04, o))); },
    wind: o => { [[260, .8, .50, 17], [500, 2.2, .42, 11], [880, 5, .20, 7.3]].forEach(([f, q, v, t], i) => { const g = gain(v, o), b = filt('bandpass', f, q, g); sway(b.frequency, f * .32, t); sway(b.frequency, f * .14, t * .37); sway(g.gain, v * .46, t * 1.3); sway(g.gain, v * .25, t * .53); play('pink', b, .7 + i * .12); }); play('brown', filt('lowpass', 130, .3, gain(.04, o))); },
    stream: o => { const w = gain(.11, o); play('pink', filt('bandpass', 1500, .45, w)); sway(w.gain, .02, 5.3); play('pink', filt('bandpass', 420, .8, gain(.2, o)), .9); play('drops', filt('lowpass', 2600, .3, gain(.95, o))); play('drops', filt('lowpass', 1500, .3, gain(.8, o)), .71); },
    fire: o => { const r = gain(.18, o); play('brown', filt('lowpass', 260, .4, r)); sway(r.gain, .03, 4.3); sway(r.gain, .02, 7.1); play('pink', filt('bandpass', 700, .5, gain(.075, o))); play('crackle', filt('highpass', 500, .3, gain(2.6, o))); play('crackle', filt('bandpass', 1500, .7, gain(2.2, o)), .62); }
  };
  // One wave: it gathers, folds onto the sand, and draws back with a hiss of foam
  function wave(o, k, T, h) {
    const near = k === 'edge', far = k === 'shell' ? .35 : 1, end = T + 11, now = ctx.currentTime, a = Math.max(now + .02, T - 4.5), ramp = (p, L) => { p.setValueAtTime(L[0][1], L[0][0]); for (const [t, v] of L.slice(1)) p.exponentialRampToValueAtTime(Math.max(1e-4, v), Math.max(a + .01, t)); };
    const pan = ctx.createStereoPanner?.(); if (pan) { pan.pan.value = -.25; pan.pan.linearRampToValueAtTime(.25, end); pan.connect(o); } const to = pan || o;
    const body = gain(0, to), lp = filt('lowpass', 300, .4, body); ramp(body.gain, [[a, 1e-4], [T - 2.6, .11 * h * far], [T - .5, .36 * h * far], [T + 1.4, (near ? 1.05 : .95) * h * far], [T + 3.4, .30 * h * far], [end, 1e-4]]); ramp(lp.frequency, [[a, 190], [T - 2.4, 300], [T - .3, 620], [T + 1.3, near ? 3800 : 2100], [T + 3.6, near ? 1500 : 800], [end, 260]]); play('pink', lp, .85 + Math.random() * .2, end);
    if (k === 'shell') return; const foam = gain(0, to), hp = filt('highpass', near ? 1900 : 2500, .3, foam); ramp(foam.gain, [[Math.max(a, T - .6), 1e-4], [T + 1.3, (near ? .24 : .085) * h], [T + 4.6, (near ? .15 : .040) * h], [end, 1e-4]]); play('pink', hp, 1, end);
    if (near) { const fz = gain(0, to); ramp(fz.gain, [[Math.max(a, T), 1e-4], [T + 2.4, .60 * h], [T + 6, .42 * h], [end, 1e-4]]); play('fizz', filt('highpass', 2200, .3, fz), 1, end); }
  }
  const plan = () => { if (!on || !ctx || !sea()) return; const ms = performance.now(), k = Swell.next(ms), lead = Swell.lands(k) - ms / 1000; if (k === heard || lead > 5.2) return; heard = k; wave(bed, kindNow, ctx.currentTime + lead, Swell.size(k)); };

  // ---------- on, off, and changing place: always a fade, never a cut ----------
  const fade = (g, v, s) => { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, s / 3); };
  function room() { if (bed) { const b = bed; fade(b, 0, 1.2); setTimeout(() => b.disconnect(), 2500); } bed = gain(0, out); kindNow = kind(); PLACE[kindNow](bed); fade(bed, 1, 2); heard = -1; plan(); }
  function start() {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; ctx = new C(); const c = ctx.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 4; c.connect(ctx.destination); out = gain(0, filt('highpass', 85, .5, c)); /* small speakers can’t play the deepest rumble, and it only muddies the rest */ }
    ctx.resume(); on = true; fade(out, .8, 1.5); room(); clearInterval(timer); timer = setInterval(plan, 700); return true;
  }
  function stop() { on = false; clearInterval(timer); if (!ctx) return; fade(out, 0, 1); setTimeout(() => { if (!on) { bed?.disconnect(); bed = null; ctx.suspend(); } }, 1600); }
  document.addEventListener('visibilitychange', () => { if (!on || !ctx) return; document.hidden ? ctx.suspend() : ctx.resume(); heard = -1; });
  addEventListener('pagehide', () => ctx?.suspend());

  // ---------- a small answer to each good thing, only while sound is on ----------
  function touch() {
    if (!on || !ctx) return; const t = ctx.currentTime + .03, ping = (f, s, d, v) => { const o = ctx.createOscillator(), g = gain(0, out); o.frequency.value = f; g.gain.setValueAtTime(1e-4, t + s); g.gain.exponentialRampToValueAtTime(v, t + s + .004); g.gain.exponentialRampToValueAtTime(1e-4, t + s + d); o.connect(g); o.start(t + s); o.stop(t + s + d + .05); };
    if (sea()) [0, .07, .17, .31].forEach((s, i) => { const f = 2050 * (1 + .22 * Math.random()) * (1 + (i % 2) * .31); ping(f, s, .10, .045 / (1 + i * .5)); ping(f * 1.83, s, .05, .022 / (1 + i * .5)); }); // shells touching
    else { ping(392, 0, 3.2, .06); ping(394.2, 0, 3.0, .04); ping(1078, 0, 1.6, .016); } // one soft note from a bowl
  }

  // ---------- the button, and the strip that appears beneath it ----------
  const ICON = { on: 'M4 9.5v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11', off: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5' };
  let away = 0;
  const chips = () => KINDS[side()].map(([k, n]) => `<button data-a="soundkind" data-n="${k}" aria-pressed="${kind() === k}">${n}</button>`).join('');
  function paintUi(show) {
    const b = document.getElementById('snd'); if (!b) return; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${on ? ICON.on : ICON.off}"/></svg>`; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Turn sound off' : `Turn on ${tx('mountain', 'sea')} sounds`); b.title = on ? 'Sound is on' : 'Sound is off';
    const s = document.getElementById('sndp'); s.innerHTML = `<div class="seg" role="group" aria-label="Choose a sound">${chips()}</div>`; if (show !== undefined) { s.classList.toggle('open', show); s.inert = !show; clearTimeout(away); if (show) away = setTimeout(() => paintUi(false), 7000); }
  }
  const change = k => { try { localStorage.setItem('sound-' + side(), k); } catch { } if (!on) start(); else if (kindNow !== kind()) room(); paintUi(document.getElementById('sndp')?.classList.contains('open') || undefined); };
  return { touch, change, chips, on: () => on, toggle: () => { on ? (stop(), paintUi(false)) : paintUi(start()); }, look: () => { if (on && !KINDS[side()].some(x => x[0] === kindNow)) room(); paintUi(); }, _: { PLACE, wave, use: c => { ctx = c; for (const k in cache) delete cache[k]; } } };
})();
