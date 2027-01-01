// The living mountain on Today. Light follows the clock; the climber, the sun or moon, and the glow follow the day's progress.
const LIGHT = {
  dawn: { sky: ['#a9bde3', '#e9c6d0', '#fde3bd'], orb: '#fff3cf', halo: '#ffdf9f', far: ['#b9bfdc', '#dcc9d6'], rock: ['#8792b8', '#a7a5c2'], dark: '#5f6b97', snow: '#fff4ec', snowd: '#b9bfdd', gold: '#ffb98a', wood: ['#5f7f86', '#3f6168'], land: ['#86a08a', '#5d7d70'], near: '#34535a', water: ['#f3d3cf', '#8fa9d0'], cl: ['#ffffff', '#e7cbd6'], win: '#ffe2a0' },
  noon: { sky: ['#8cc0ea', '#c3e0f2', '#eef5ee'], orb: '#fffbe3', halo: '#fff0b0', far: ['#b3cde0', '#d6e5ea'], rock: ['#7d99b4', '#9db6c6'], dark: '#567591', snow: '#ffffff', snowd: '#bdd2e3', gold: '#ffe0a3', wood: ['#5d9184', '#3f766d'], land: ['#9cc08b', '#6fa07c'], near: '#2f6259', water: ['#d4effa', '#62a6cf'], cl: ['#ffffff', '#cfe0ec'], win: '#fff1c4' },
  dusk: { sky: ['#9a9fd6', '#eba9ae', '#fdd093'], orb: '#ffeab2', halo: '#ffb76b', far: ['#b09cc4', '#e0aab2'], rock: ['#7b719f', '#a487a6'], dark: '#554f80', snow: '#ffe6d6', snowd: '#a79ac4', gold: '#ff9f6b', wood: ['#625c86', '#484670'], land: ['#77719a', '#544f7c'], near: '#34325c', water: ['#fbc39b', '#8479b0'], cl: ['#fff0e6', '#d99bb0'], win: '#ffd277' },
  night: { sky: ['#0c1330', '#222a5c', '#54497f'], orb: '#fdf6df', halo: '#cfd8ff', far: ['#333c70', '#4b4a80'], rock: ['#333e70', '#434b7e'], dark: '#1d2650', snow: '#a7b0dc', snowd: '#58629a', gold: '#e9edff', wood: ['#212b55', '#1a2347'], land: ['#232f58', '#1b2549'], near: '#111935', water: ['#4a5696', '#1f2b5b'], cl: ['#6a73ac', '#3b4379'], win: '#ffcf70' }
};
const lightNow = () => { if (look() === 'night') return 'night'; const h = new Date().getHours(); return h < 5 || h >= 20 ? 'night' : h < 10 ? 'dawn' : h < 16 ? 'noon' : 'dusk'; };
const TRAIL = 'M566 378C626 378 668 360 634 338S570 312 604 290S690 284 678 254S640 228 678 212S746 196 735 166S750 116 760 92';
// Pines along a line; the same seed always gives the same forest
const pines = (x0, x1, y, n, s, c) => Array.from({ length: n }, (_, i) => { const r = Math.abs(Math.sin(i * 12.9 + x0)), x = x0 + (x1 - x0) * (i + r * .7) / n, k = s * (.7 + r * .55); return `M${x.toFixed(0)} ${(y - 34 * k + r * 6).toFixed(0)}l${(9 * k).toFixed(1)} ${(15 * k).toFixed(1)}h${(-4 * k).toFixed(1)}l${(7 * k).toFixed(1)} ${(14 * k).toFixed(1)}h${(-24 * k).toFixed(1)}l${(7 * k).toFixed(1)} ${(-14 * k).toFixed(1)}h${(-4 * k).toFixed(1)}z`; }).join('');
const puff = [[-52, 6, 17], [-30, -7, 24], [-2, -19, 32], [30, -9, 26], [55, 5, 18]];
const cloudArt = (x, y, s, o, cls) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><g class="${cls}"><g fill="url(#lcs)">${puff.map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}"/>`).join('')}<rect x="-68" y="1" width="140" height="22" rx="11"/></g><g fill="url(#lcl)">${puff.map(([a, b, r]) => `<circle cx="${a - r * .12}" cy="${b - r * .16}" r="${r * .84}"/>`).join('')}</g></g></g>`;
const house = (x, y, s, L, k) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0v-22h44V0z" fill="${k === 'night' ? '#4a3f5c' : '#e9dcc8'}"/><path d="M4 0v-22h18V0z" fill="#1b2142" opacity=".18"/><path d="M-25-14h50v-10h-50z" fill="${k === 'night' ? '#35294a' : '#8a5a3e'}"/><path d="M-31-22L-2-42 31-22z" fill="${k === 'night' ? '#262f5a' : '#5b6a86'}"/><path d="M-2-42L31-22H6z" fill="#141a38" opacity=".25"/><path d="M-15-12h9v8h-9zM8-12h8v8H8z" fill="${L.win}"/><path d="M-4 0v-10h8V0z" fill="#5a3626"/></g>`;
// People are 30 units tall, standing on 0,0
const hiker = (coat, extra = '') => `<path class="leg a" d="M-1-11L-5 0" stroke="#27304f" stroke-width="4" stroke-linecap="round"/><path class="leg b" d="M1-11L5 0" stroke="#3a4670" stroke-width="4" stroke-linecap="round"/><path d="M-6-10c-1-11 1-14 6-14s7 3 6 14z" fill="${coat}"/>${extra}<circle cy="-28" r="4.600" fill="#b9784f"/><path d="M-5-28c0-7 10-7 10 0-3-2-7-2-10 0z" fill="#241c24"/>`;
function land(kind, sc) {
  const L = LIGHT[kind], N = kind === 'night', small = innerWidth < 700, n = Math.min(sc.total, 9);
  return `<svg id="land" class="${kind}" viewBox="${small ? '400 -200 420 742' : '0 0 1200 500'}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="lsky" x1="0" y1="${small ? -120 : -10}" x2="0" y2="360" gradientUnits="userSpaceOnUse"><stop stop-color="${L.sky[0]}"/><stop offset=".55" stop-color="${L.sky[1]}"/><stop offset="1" stop-color="${L.sky[2]}"/></linearGradient>
  <radialGradient id="lhalo"><stop stop-color="${L.halo}" stop-opacity=".95"/><stop offset=".28" stop-color="${L.halo}" stop-opacity=".42"/><stop offset=".62" stop-color="${L.halo}" stop-opacity=".12"/><stop offset="1" stop-color="${L.halo}" stop-opacity="0"/></radialGradient>
  ${[['lfar', L.far], ['lrock', L.rock], ['lwood', L.wood], ['lland', L.land], ['lwat', L.water]].map(([i, c]) => `<linearGradient id="${i}" x2="0" y2="1"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`).join('')}
  <linearGradient id="lcl" x2="0" y2="1"><stop stop-color="${L.cl[0]}"/><stop offset="1" stop-color="${L.cl[0]}" stop-opacity=".1"/></linearGradient><linearGradient id="lcs" x2="0" y2="1"><stop stop-color="${L.cl[0]}"/><stop offset="1" stop-color="${L.cl[1]}"/></linearGradient>
  <linearGradient id="lmist" x2="0" y2="1"><stop stop-color="${L.cl[0]}" stop-opacity="0"/><stop offset=".55" stop-color="${L.cl[0]}" stop-opacity="${N ? .2 : .6}"/><stop offset="1" stop-color="${L.cl[0]}" stop-opacity="0"/></linearGradient><linearGradient id="lgold" x2="0" y2="1"><stop stop-color="${L.gold}" stop-opacity=".95"/><stop offset="1" stop-color="${L.gold}" stop-opacity="0"/></linearGradient></defs>
  <path fill="url(#lsky)" d="M0-210h1200v760H0z"/>
  ${N ? [0, 1, 2].map(g => `<g class="tw t${g}" fill="#fff">${Array.from({ length: 16 }, (_, i) => { const a = Math.abs(Math.sin((i + 1) * 7.1 + g * 3.3)), b = Math.abs(Math.sin((i + 1) * 3.7 + g * 5.9)); return `<circle cx="${(a * 1190).toFixed(0)}" cy="${(-190 + b * 400).toFixed(0)}" r="${(.8 + ((i * 7 + g) % 5) * .3).toFixed(1)}"/>`; }).join('')}</g>`).join('') + '<path class="shoot" d="M500-20l-70 28" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' : ''}
  <g id="orb"><circle id="halo" r="210" fill="url(#lhalo)"/>${N ? '' : `<g id="rays"><g class="spin" fill="${L.orb}">${Array.from({ length: 12 }, (_, i) => `<path d="M-4-60L0-${i % 2 ? 104 : 128} 4-60z" transform="rotate(${i * 30})"/>`).join('')}</g></g>`}<g id="ball">${N ? `<circle r="34" fill="#8d97c9" opacity=".22"/><g transform="rotate(-24)"><path id="moon" fill="${L.orb}"/></g><g id="sea" fill="#d9cfb4"><circle cx="-10" cy="-9" r="7"/><circle cx="9" cy="-14" r="4"/><circle cx="12" cy="7" r="8"/><circle cx="-8" cy="14" r="5"/><circle cx="-20" cy="4" r="3.500"/></g>` : `<circle r="34" fill="${L.orb}"/>`}</g></g>
  ${cloudArt(1010, 92, 1, N ? .45 : .95, 'c1')}${cloudArt(560, 60, .62, N ? .35 : .8, 'c2')}${cloudArt(250, 250, .8, N ? .35 : .75, 'c3')}
  <path d="M0 320l70-66 44 26 88-92 52 46 46-26 86 96 78-58 60 36 90-84 84 90 120-60 90 50 70-56 92 92 60-32 70 44v60H0z" fill="url(#lfar)"/>
  <path d="M290 380L392 300 440 314 520 232 560 248 618 190 650 202 712 128 731 132 760 88 786 124 806 120 846 176 880 168 930 226 968 212 1060 300 1100 292 1190 380z" fill="url(#lrock)"/>
  <path d="M760 88L786 124 806 120 846 176 880 168 930 226 968 212 1060 300 1100 292 1190 380H836L814 322 834 272 792 224 804 178 770 140z" fill="${L.dark}" opacity=".72"/><path d="M846 176L880 168 930 226 968 212 1060 300 1000 290 960 330 930 286 900 300 880 240z" fill="${L.rock[1]}" opacity=".28"/><path d="M520 232L560 248 548 298 582 338 562 380H470L502 312 488 276zM650 202L672 230 656 268 690 312 676 380H640L650 320 622 268z" fill="${L.dark}" opacity=".28"/><path d="M712 128L731 132 724 182 750 230 716 290 736 380H700L690 300 712 236 690 190z" fill="#fff" opacity=".1"/>
  <path d="M760 88L731 132 712 128 664 184 682 186 676 212 700 192 705 228 724 196 738 218 746 180 758 200 770 140zM520 232L494 258 512 254 516 274 530 254 546 266 560 248z" fill="${L.snow}"/><path d="M760 88L786 124 806 120 840 168 822 166 828 196 806 170 800 200 786 164 777 184 770 140zM968 212L942 226 956 226 958 246 972 230 990 246 1002 244z" fill="${L.snowd}"/>
  <path id="gold" d="M760 88L786 124 806 120 846 176 880 168 930 226 834 272 792 224 750 230 716 290 622 268 560 248 618 190 650 202 712 128 731 132z" fill="url(#lgold)" opacity="0"/>
  <path class="mi" fill="url(#lmist)" d="M-120 236h1440v120H-120z"/>${cloudArt(930, 282, .9, N ? .4 : .85, 'c2')}${cloudArt(520, 300, .5, N ? .3 : .7, 'c1')}
  <path d="M0 344c110-34 210-36 320-16s170 22 270 6 220-26 330-6 190 12 280-12v240H0z" fill="url(#lwood)"/><path d="${pines(-10, 420, 346, 26, .9)}${pines(820, 1210, 342, 24, .95)}${pines(420, 560, 342, 8, .55)}" fill="${L.wood[1]}"/>
  <path d="M0 378c150-32 300-30 470-16s270-4 400-14 220-6 330 6v210H0z" fill="url(#lland)"/>
  <path d="M700 350c-26 8 44 12 26 24-22 14-70 16-82 42-16 40-40 80-60 150h330c-30-60-20-110-44-146-16-24-110-34-92-48 12-10-50-10-78-22z" fill="url(#lwat)"/><g id="gleam"><g class="rip" stroke="${N ? L.orb : '#fff'}" stroke-width="2.400" stroke-linecap="round">${[[726, 358, 16], [748, 370, 24], [740, 381, 26], [796, 386, 26], [730, 394, 34], [800, 400, 40], [740, 424, 70]].map(([x, y, w]) => `<path d="M${x - w / 2} ${y}h${w}"/>`).join('')}</g></g>
  ${house(468, 372, .92, L, kind)}${house(430, 378, .7, L, kind)}${house(516, 368, .62, L, kind)}<g class="smoke" fill="${L.cl[0]}"><circle cx="480" cy="326" r="5"/><circle cx="486" cy="316" r="7"/><circle cx="480" cy="304" r="9"/></g>
  <path d="${pines(-20, 400, 404, 15, 1.25)}${pines(930, 1220, 402, 12, 1.3)}" fill="${L.near}"/>
  <path id="trail" d="${TRAIL}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round" opacity=".9"/><path id="lit" d="${TRAIL}" fill="none" stroke="#ffc46b" stroke-width="4" stroke-linecap="round"/>
  <g transform="translate(762 389)"><g class="boat"><path d="M-30-5C-18 7 18 7 30-5 20-2-20-2-30-5z" fill="#a8472a"/><path d="M-30-5c12 5 48 5 60 0-12 12-48 12-60 0z" fill="#6f2b1b" opacity=".55"/><path d="M-5-4c-1-10 1-13 5-13s6 3 5 13z" fill="#f0b35a"/><circle cy="-21" r="4.200" fill="#b9784f"/><path d="M-9-25Q0-32 9-25z" fill="#f3e3bd"/><path class="oar" d="M-4-12L17 6" stroke="#5a3626" stroke-width="2.400" stroke-linecap="round"/></g></g>
  ${Array.from({ length: n }, (_, i) => `<g class="lan" data-n="${(i + 1) / n}"><circle r="14" fill="#ffc46b" opacity="0"/><circle r="5" fill="#fff" stroke="${L.near}" stroke-width="1.500"/></g>`).join('')}
  <g id="flags"><g transform="translate(23 9)"><path d="M762 62C800 112 842 130 888 140" stroke="#fff" stroke-width="1.300" fill="none"/>${['#3f83cc', '#ffffff', '#d9473f', '#3f9a6c', '#f2c14e', '#3f83cc', '#ffffff', '#d9473f'].map((c, i) => { const t = (i + .6) / 8, x = 762 + 126 * t, y = 62 + 78 * (1 - (1 - t) ** 1.8); return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(34 - 26 * t).toFixed(0)})"><path class="fl" style="animation-delay:${-i * .23}s" d="M0 0h11v14l-5-3-6 3z" fill="${c}"/></g>`; }).join('')}<path d="M762 90V56" stroke="#5a3626" stroke-width="2.600" stroke-linecap="round"/><path class="fl" d="M762 57c9-4 15 4 25 0v15c-10 4-16-4-25 0z" fill="#e5794b"/></g></g>
  <g id="her" transform="translate(746 95)">${hiker('#c23a55', '<path d="M-5-29c-2 8-1 12 0 14h10c1-3 1-8 0-14z" fill="#241c24"/>')}</g>
  <g id="me"><circle id="lamp" r="24" cy="-12" fill="#ffc46b" opacity=".35"/><g id="body">${hiker('#e5794b', '<rect x="-11" y="-23" width="7" height="12" rx="3" fill="#2f4a78"/>')}<path d="M4-18L11-13V-9" stroke="#b9784f" stroke-width="2.600" fill="none" stroke-linecap="round"/><circle cx="11" cy="-6" r="3.200" fill="#ffe08a"/></g></g>
  ${N ? '' : `<g class="birds" fill="none" stroke="${L.dark}" stroke-width="2.200" stroke-linecap="round"><path d="M0 0q6-7 11 0q6-7 11 0"/><path d="M26 13q5-6 9 0q5-6 9 0"/><path d="M-16 15q4-5 8 0q4-5 8 0"/></g>`}</svg><div id="party"></div>`;
}
let climbed = 0, climb = 0, heroEye = null;
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
// Lit part of a moon of radius r; f runs from thin crescent to 1, full
const phase = (r, f) => `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${(r * Math.abs(1 - 2 * f)).toFixed(2)} ${r} 0 0 ${f > .5 ? 1 : 0} 0 ${-r}`;
function pose(p, dir = 1) {
  const t = $('trail'); if (!t) return; const len = t.getTotalLength(), a = t.getPointAtLength(len * p), b = t.getPointAtLength(Math.min(len, len * p + 3)), svg = $('land'), small = innerWidth < 700, N = !!$('moon'), q = p * p * (3 - 2 * p);
  climbed = p; const x = p >= 1 ? 767 : a.x;
  $('me').setAttribute('transform', `translate(${x.toFixed(1)} ${a.y.toFixed(1)})`); $('body').setAttribute('transform', `scale(${(b.x - a.x) * dir < -.05 ? -1 : 1} 1)`);
  $('lit').style.strokeDasharray = `${len * p} ${len}`; $('lit').style.opacity = p ? 1 : 0;
  // The sun or moon travels to stand right behind the summit, growing as it goes
  const s = (small ? .9 : .95) + q * (small ? .5 : .88); $('orb').setAttribute('transform', `translate(${small ? 782 - 20 * q : 560 + 204 * q} ${small ? 74 * q : 170 - 88 * Math.sin(q * Math.PI / 2)})`); $('ball').setAttribute('transform', `scale(${s.toFixed(3)})`);
  $('halo').setAttribute('r', (110 + 190 * q).toFixed(0)); $('halo').style.opacity = (N ? .3 : .55) + (N ? .7 : .45) * q; $('gold').style.opacity = (q * (N ? .55 : .9)).toFixed(2); $('gleam').style.opacity = .35 + .65 * q;
  if (N) { $('moon').setAttribute('d', phase(34, .16 + .84 * p)); $('sea').style.opacity = Math.max(0, (p - .8) * 1.9); } else $('rays').style.opacity = Math.max(0, (p - .6) * 1.1);
  svg.classList.toggle('top', p >= .999);
  document.querySelectorAll('.lan').forEach(l => { const on = +l.dataset.n <= p + .01; l.firstChild.style.opacity = on ? .5 : 0; l.lastChild.setAttribute('fill', on ? '#ffc46b' : '#fff'); });
}
function walk(to, from = climbed, live = false) {
  const t = $('trail'); if (!t) return; const len = t.getTotalLength();
  document.querySelectorAll('.lan').forEach(l => { const a = t.getPointAtLength(len * l.dataset.n); l.setAttribute('transform', `translate(${a.x} ${a.y})`); });
  heroEye?.disconnect(); heroEye = new IntersectionObserver(([e]) => $('land')?.classList.toggle('still', !e.isIntersecting)); heroEye.observe($('land'));
  cancelAnimationFrame(climb); if (calm() || from === to) return pose(to);
  const t0 = performance.now(), far = Math.abs(to - from), T = 700 + 2600 * far + (to >= 1 && live ? 900 : 0), dir = to > from ? 1 : -1; $('land').classList.add('go');
  const go = n => { const k = Math.min(1, (n - t0) / T), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; if (!$('land')) return; pose(from + (to - from) * e, dir); if (k < 1) climb = requestAnimationFrame(go); else { $('land').classList.remove('go'); if (to >= 1 && live && from < .999) party(); } };
  pose(from, dir); climb = requestAnimationFrame(go);
}
// The arrival: one ring of light, then marigold petals by day or sky lanterns by night. Plays once.
function party() {
  const box = $('party'), N = !!$('moon'); if (!box) return;
  const svg = $('land'), m = svg.getScreenCTM(), h = svg.getBoundingClientRect(), x = 762 * m.a + m.e - h.left, y = 78 * m.d + m.f - h.top;
  box.innerHTML = `<b class="ringl" style="left:${x}px;top:${y}px"></b><b class="ringl two" style="left:${x}px;top:${y}px"></b>` + Array.from({ length: N ? 9 : 22 }, (_, i) => { const r = Math.abs(Math.sin(i * 5.3 + 1)); return N ? `<i class="sky" style="left:${(6 + 88 * r).toFixed(0)}%;--z:${(.6 + .7 * Math.abs(Math.sin(i * 2.1))).toFixed(2)};animation-delay:${(i * .28).toFixed(2)}s"></i>` : `<i class="pet" style="left:${(100 * r).toFixed(0)}%;--r:${(i * 47) % 360}deg;--w:${(i % 2 ? 1 : -1) * (20 + 40 * r)}px;background:${['#f08a24', '#f7b733', '#e5794b'][i % 3]};animation-delay:${(i * .11).toFixed(2)}s"></i>`; }).join('');
  setTimeout(() => { if (box.isConnected) box.innerHTML = ''; }, 9000);
}
// Small burst of light where something was ticked
function spark(x, y) {
  if (calm()) return; const b = document.createElement('div'); b.className = 'spark'; b.style.cssText = `left:${x}px;top:${y}px`;
  b.innerHTML = Array.from({ length: 10 }, (_, i) => `<i style="--a:${i * 36}deg;background:${['#ffc46b', '#e5794b', '#d58a94', '#86a9cf'][i % 4]}"></i>`).join(''); (document.querySelector('dialog[open]') || document.body).append(b); setTimeout(() => b.remove(), 700);
}
