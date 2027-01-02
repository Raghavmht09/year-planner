// The first minute: four short steps, then a map of the five places. Nothing is written until the steps are done,
// so going back, reloading or leaving halfway never makes anything twice.
let su = null; // { s: step, goals, own, core, name, amt, est }
const IDEAS = [
  ['Get fitter', 'run', 'workouts', 100, 'Pick a day and time for the first one'],
  ['Read more books', 'books', 'books', 12, 'Choose the first book'],
  ['Learn a new skill', 'build', 'sessions', 40, 'Decide which skill, and block one hour'],
  ['Grow at work or in studies', 'senior', 'steps forward', 10, 'Write down what better looks like'],
  ['See more of the people I love', 'friends', 'meet-ups', 24, 'Message one person today'],
  ['Travel somewhere new', 'abroad', 'trips', 2, 'List three places']
];
const SAVE = ['Emergency money', 'A holiday', 'A home', 'Something for family'], FEEL = [['Low', 3], ['Okay', 6], ['Good', 9]];
const keepDraft = () => { try { su ? sessionStorage.setItem('setup', JSON.stringify({ who: cloud.email, ...su })) : sessionStorage.removeItem('setup'); } catch { } };
// Asked once, as the planner opens: a new person, or someone who started before this existed and has added nothing yet
function wantSetup() {
  if (su || !S.profile || !(prof().setup === 1 || (prof().setup === undefined && !ours() && !['goal', 'money', 'wheel', 'day'].some(k => all(k).length)))) return;
  let d = null; try { d = JSON.parse(sessionStorage.getItem('setup')); } catch { }
  su = { s: 0, goals: [], own: '', core: core().map(h => h.id).slice(0, 3), name: '', amt: '', est: {} };
  if (d?.who === cloud.email && d.s < 4) { const { who, ...x } = d; Object.assign(su, x); }
}
const STEPS = [
  () => ['What would make this a good year?', 'Pick up to three, or write your own. You can change them any time.',
    `<div class="picks">${IDEAS.map(([t, k], i) => `<button data-a="setup" data-k="goal" data-n="${i}">${sea() ? shellImg(SHELLS[i]) : thing(k)}<span>${t}</span></button>`).join('')}</div><label>My own goal<input id="suown" data-su="own" maxlength="80" autocomplete="off" enterkeyhint="next" placeholder="In your own words"></label>`],
  () => ['Which habits matter most?', `Keep up to three, and tap one to swap it out. Ticking them each day ${tx('lights up your mountain', 'brings your tide in')}.`,
    `<div class="picks">${habits().map((h, i) => `<button data-a="setup" data-k="core" data-n="${E(h.id)}">${sea() ? shellImg(HAB[h.id] || SHELLS[i % SHELLS.length]) : thing(h.id, i)}<span>${E(h.n)}<small>${h.target === 7 ? 'Every day' : `${h.target} ${h.target === 1 ? 'day' : 'days'} a week`}</small></span></button>`).join('')}</div>`],
  () => ['Are you saving for something?', 'We’ll keep track of how close you are. Only you can see this.',
    `<div class="chips2">${SAVE.map(t => `<button class="b" data-a="setup" data-k="name" data-n="${t}">${t}</button>`).join('')}</div><label>Saving for<input id="suname" data-su="name" maxlength="80" autocomplete="off" enterkeyhint="next" placeholder="Or type your own"></label><label>How much do you need? (₹)<input id="suamt" data-su="amt" type="number" inputmode="numeric" min="0" autocomplete="off" enterkeyhint="next" placeholder="You can add this later"></label>`],
  () => ['How is life right now?', 'One quick tap each, just your first feeling. This draws your life wheel.',
    `<div class="feel">${AREAS.map(a => `<div role="group" aria-label="${a.n}"><b>${a.n}</b><div class="seg">${FEEL.map(([t, v]) => `<button data-a="setup" data-k="est" data-i="${a.id}" data-n="${v}">${t}</button>`).join('')}</div></div>`).join('')}</div>`],
  () => [`You’re all set, ${cloud.name}`, 'Five places. That’s the whole planner.',
    `<div class="map">${[['Start here each day. Tick your habits and do one main thing.'], ['Your goals as pictures. Add your own photos.'], ['Your goals, seasons and the month ahead.'], ['Your life wheel, mood and wins.'], [`Money, ${LAB[TABS[4][2][1]].toLowerCase()}, learning and wardrobe.`]].map(([t], i) => `<div>${ic(TABS[i][0])}<span><b>${TABS[i][1]}</b><br>${t}</span></div>`).join('')}<div>${ic('plus')}<span><b>The plus button</b><br>Add a task or reminder from anywhere.</span></div></div>`]
];
// Choices change in place, so nothing flickers and the keyboard keeps its spot
function suSync() {
  const full = su.goals.length + !!su.own.trim() >= 3, on = { goal: n => su.goals.includes(+n), core: n => su.core.includes(n), name: n => su.name === n, est: (n, i) => su.est[i] === +n };
  $('view').querySelectorAll('[data-a=setup][data-k]').forEach(b => { const { k, n, i } = b.dataset; if (!on[k]) return; const y = on[k](n, i); b.setAttribute('aria-pressed', y); b.disabled = !y && (k === 'goal' ? full : k === 'core' && su.core.length >= 3); });
  const own = $('suown'); if (own) own.disabled = su.goals.length >= 3;
  const any = [su.goals.length || su.own.trim(), su.core.length, su.name.trim() || num(su.amt), Object.keys(su.est).length, 1][su.s], go = $('sugo'); if (go) go.textContent = su.s === 4 ? 'Open my planner' : !any ? 'Skip this' : su.s === 3 ? 'Finish' : 'Next';
}
let suShown = '';
function setup() {
  document.body.classList.add('out'); dress(); const k = su.s + '|' + sea(); if (suShown === k && $('sugo')) return; suShown = k;
  const [h, p, body] = STEPS[su.s](), last = su.s === 4;
  $('view').innerHTML = `<section class="setup"><div class="top">${last ? '' : `<span class="dots4" role="img" aria-label="Step ${su.s + 1} of 4">${[0, 1, 2, 3].map(i => `<i class="${i <= su.s ? 'on' : ''}"></i>`).join('')}</span><button class="b q" data-a="setup" data-k="skip">Skip setup</button>`}</div><div class="st step"><h1 tabindex="-1">${E(h)}</h1><p class="say">${p}</p>${body}</div><div class="go">${su.s && !last ? '<button class="b" data-a="setup" data-k="back">Back</button>' : ''}<button class="b p" id="sugo" data-a="setup" data-k="next"></button></div></section>`;
  $('view').querySelectorAll('[data-su]').forEach(i => { i.value = su[i.dataset.su]; }); suSync(); scrollTo(0, 0); $('view').querySelector('h1').focus({ preventScroll: true });
  if (!calm()) $('view').querySelector('.step').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.22,1,.36,1)' });
}
function suSave() {
  const at = Date.now(), goal = (t, i, x) => put('g_' + uid(), { kind: 'goal', o: at + i, title: t, done: '', letter: '', small: '', unit: 'times', target: 10, value: 0, q: [], scene: 'mountains', steps: [], photos: [], big: true, ...x }, true);
  const own = su.own.trim(), name = su.name.trim(), amt = Math.max(0, num(su.amt));
  su.goals.forEach((n, i) => { const [t, scene, unit, target, step] = IDEAS[n]; goal(t, i, { scene, unit, target, steps: [{ t: step, done: false }], ...(scene === 'books' ? { auto: 'books' } : {}) }); });
  if (own) goal(own, 5, {});
  if (su.core.length) { const o = base('habits'); o.list.forEach(h => { h.core = su.core.includes(h.id); }); put('habits', o, true); }
  if (name || amt) put('money_' + uid(), { kind: 'money', o: at, n: name || 'My savings', target: amt, saved: 0, by: '', end: '' }, true);
  if (Object.keys(su.est).length) { const o = base(wid()); o.est = { ...o.est, ...su.est }; o.d = today(); put(wid(), o, true); }
  const o = base('profile'); o.setup = 0; put('profile', o, true);
}
const suTo = s => { su.s = s; keepDraft(); render(); };
let suAt = 0;
A.setup = ({ k, n, i }) => {
  if (!su) return; const flip = (L, x) => L.includes(x) ? L.filter(y => y !== x) : L.length < 3 ? [...L, x] : L;
  if (k === 'goal') su.goals = flip(su.goals, +n);
  else if (k === 'core') su.core = flip(su.core, n);
  else if (k === 'name') { su.name = su.name === n ? '' : n; $('suname').value = su.name; }
  else if (k === 'est') { if (su.est[i] === +n) delete su.est[i]; else su.est[i] = +n; }
  else {
    const now = performance.now(); if (now - suAt < 350) return; suAt = now; // a double tap must not jump two steps
    if (k === 'back') return history.state?.su ? history.back() : suTo(Math.max(0, su.s - 1));
    if (su.s === 4) { su = null; suShown = ''; keepDraft(); document.body.classList.remove('out'); location.hash = ''; view = 'today'; greet(); render(); scrollTo(0, 0); return; }
    if (k === 'skip' || su.s === 3) { suSave(); const back = history.state?.su || 0; su.s = 4; try { sessionStorage.removeItem('setup'); } catch { } render(); if (back) history.go(-back); return; }
    history.pushState({ su: su.s + 1 }, ''); return suTo(su.s + 1);
  }
  suSync(); keepDraft();
};
// The phone's own back gesture goes one step back
addEventListener('popstate', e => { if (su && su.s < 4) suTo(Math.min(3, e.state?.su || 0)); });
document.addEventListener('input', e => { const k = e.target.dataset?.su; if (k && su) { su[k] = e.target.value; suSync(); keepDraft(); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && su && e.target.dataset?.su) { e.preventDefault(); e.target.blur(); A.setup({ k: 'next' }); } });
