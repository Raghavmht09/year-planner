// The sea look: what changes when someone chooses Moontide instead of the mountain.
Object.assign(P, { wave: 'M2 12c3-4 6-4 9 0s6 4 11-1M2 17c3-4 6-4 9 0s6 4 11-1', letter: 'M4 6h16v12H4zM4 7l8 6 8-6' });
const SHELLS = ['scallop', 'whelk', 'spire', 'cockle', 'urchin', 'star', 'glass', 'moon'];
const HAB = { medit: 'moon', move: 'scallop', workout: 'scallop', steps: 'scallop', fun: 'whelk', learn: 'spire' };
const shellOf = (g, i = 0) => g.shell || SHELLS[Math.max(0, goals().findIndex(x => x.id === g.id)) % 8];
const shellImg = (n, c = '') => `<img class="${c}" src="/sea/${n}.webp" alt="" draggable="false">`;
// A goal without a photo shows its shell lying on her own beach
const shellPic = (g, i = 0) => { const k = shellOf(g); return `<span class="shp ${(SHELLS.indexOf(k) + i) % 3 === 1 ? 'water' : ''}" style="--x:${(SHELLS.indexOf(k) * 7 + 45 + i * 9) % 100}%">${shellImg(k)}</span>`; };

// ---------- words she can say to herself ----------
const LINES = ['I don’t need the whole map. I can float from here.', 'Not knowing yet is not the same as not being ready.', 'A hard talk is a small wave, and I know how to stand.', 'I may wobble. Surfers do. I still ride.', 'Two truths can share one table, and I can keep my seat.', 'Waves don’t check who’s watching. They arrive, and so do I.', 'Their storm isn’t my weather.', 'Soft voice, steady feet, clear words.', 'My worth doesn’t rise and fall with the tide.', 'No plan, no panic. One small paddle.', 'I can be kind, be clear, and be done by dinner.', 'Maybe is a place I can rest in.', 'Uncertain is only the sea before I know its name.', 'I can say no with a warm heart and mean it.'];
const TINY = ['Drink a glass of water, slowly', 'Put your feet on the floor and breathe out longer than you breathe in', 'Step outside and look at the sky', 'Wash your face with cool water', 'Water one plant', 'Send one person a heart'];
let lineN = 0;
const myLines = () => { const L = (prof().letter || '').split(/(?<=[.!?।])\s+|\n+/).map(s => s.trim()).filter(s => s.length > 12 && s.length < 130); return [...(prof().lines || []), ...LINES.flatMap((x, i) => L[i] ? [x, L[i]] : [x]), ...L.slice(LINES.length)]; };
const lineNow = () => { const L = myLines(); return L[(Math.abs(days(Y0, day)) * 5 + lineN) % L.length]; };
const seaLine = big => `<section class="seal pane ${big ? 'big' : ''}"><p aria-live="polite">${E(lineNow())}</p><div class="row"><button class="b q" data-a="line">Another line</button><button class="b q" data-a="dlg" data-k="lines">Add my own</button></div></section>`;

// ---------- Today ----------
let shoreEl = null, shore = null, shoreKey = '';
// Page and picture always share one light. It follows the clock, and a manual switch lasts until the next dawn or dusk.
const darkOut = () => { const n = new Date(), h = n.getHours() + n.getMinutes() / 60; return h >= 18.5 || h < 5.5; };
const stretch = () => { const n = new Date(); if (n.getHours() < 6) n.setDate(n.getDate() - 1); return iso(n) + (darkOut() ? 'n' : 'd'); };
let chose = ''; try { chose = localStorage.getItem('sealight') || ''; } catch { }
const seaLook = () => { const [v, s] = chose.split('|'); return s === stretch() ? v : darkOut() ? 'night' : 'day'; };
const setSeaLook = v => { chose = v + '|' + stretch(); try { localStorage.setItem('sealight', chose); } catch { } };
const seaNight = () => seaLook() === 'night';
function seaSay(sc, en, N) {
  if (sc.p >= 100) return en === 1 ? 'You came, even on a heavy day. That is the whole tide.' : N ? 'Your day is full. The moon is yours.' : 'Your day is full. This wave is for you.';
  if (en === 1) return 'Nothing to prove today. One small habit is a full day.';
  return [darkOut() ? 'A quiet evening by the sea. Begin whenever you’re ready.' : 'The shore is quiet. Begin whenever you’re ready.', 'One done. There is plenty of time.', 'Two done. The sea is coming closer.'][sc.done] || 'The sea is coming closer.';
}
const V0 = V.today;
V.today = () => {
  if (!sea()) return V0();
  const id = 'd_' + day, T = base(id), sc = dayScore(day), en = energy(day), now = day === today(), hr = new Date().getHours(), low = en === 1, N = seaNight(), all0 = showAll || !now, w = week(mon(day)), R = now && !low ? reminders() : [], W = S['wk_' + mon(day)], three = (W?.three || []).filter(t => t.t), idea = ideas(), one = idea[hint % (idea.length || 1)], ex = habits().filter(h => !h.core);
  const hello = now ? `Good ${hr < 12 ? 'morning' : hr < 17 ? 'afternoon' : 'evening'}, ${E(cloud.name)}` : fmt(day, { weekday: 'long' });
  const hab = core().map((h, i) => { const c = w.filter(x => ticked(x, h.id)).length, on = ticked(day, h.id); return `<button class="sh" id="t-${h.id}" data-a="habit" data-h="${h.id}" aria-pressed="${on}">${shellImg(HAB[h.id] || SHELLS[i])}<span><b>${E(low && h.small ? h.small : h.n)}</b><small>${low && h.small ? 'Counts in full' : c >= h.target ? 'Week complete' : `${c} of ${h.target} this week`}</small></span><i>${shellImg('pearl')}</i></button>`; }).join('');
  return `<section class="seah"><div class="st s"><h1>${hello}</h1><p class="soft">${fmt(day, { weekday: now ? 'long' : undefined, day: 'numeric', month: 'long' })}. <span aria-live="polite">${seaSay(sc, en, N)}</span></p></div><div class="seg" role="group" aria-label="My energy today">${['Heavy', 'Steady', 'Bright'].map((x, i) => `<button data-a="energy" data-n="${i + 1}" aria-pressed="${en === i + 1}">${x}</button>`).join('')}</div></section>
  <div id="shore" class="shore"></div>
  <div class="shs" role="group" aria-label="Three pearls">${hab}</div>
  ${low ? `${seaLine(true)}<section class="tiny pane"><span class="soft">Or just this</span><p>${TINY[dt(day).getDate() % TINY.length]}</p></section>` : `
  ${R.length ? `<section class="pane thin" aria-label="Reminders">${remRow(R[0])}</section>` : ''}
  <div class="pair"><section class="st s pane"><h2>One thing for today</h2><div class="ln">${tick(T.fdone, 'Main thing done', 'data-a="focus"', 'fd')}<textarea rows="1" class="bare one" id="${id}-focus" data-d="${id}" data-p="focus" aria-label="The one thing that matters today" placeholder="Something that matters">${E(T.focus)}</textarea></div>${!T.focus && one ? `<div class="row"><span class="soft">From “${E(one[0].title)}”:</span><button class="b q" data-a="usefocus" data-n="${E(one[1].t)}">${E(one[1].t)}</button></div>` : ''}</section>
  ${seaLine()}</div>`}
  ${now ? `<button class="b q more" data-a="more" aria-expanded="${!!showAll}">${showAll ? 'Show less' : 'Show the rest of my day'}</button>` : ''}
  ${all0 ? `<nav class="wk pane" aria-label="Days of this week">${ib('left', 'Previous week', `data-a="wk" data-n="-7" ${mon(day) <= Y0 ? 'disabled' : ''}`)}${Array.from({ length: 7 }, (_, i) => add(mon(day), i)).map(d => `<button class="d" data-a="go" data-d0="${d}" aria-pressed="${d === day}" ${d < Y0 || d > Y1 ? 'disabled' : ''} aria-label="${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}, ${dayScore(d).p}% full">${fmt(d, { weekday: 'short' })}<span class="dayp" style="--p:${dayScore(d).p / 100}"><b>${+d.slice(8)}</b></span></button>`).join('')}${ib('right', 'Next week', `data-a="wk" data-n="7" ${add(mon(day), 7) > Y1 ? 'disabled' : ''}`)}</nav>
  <div class="pair"><section class="st s pane"><h2>Other tasks</h2><div>${T.tasks.map(t => dayTask(t)).join('')}<form class="ln" data-f="task"><span class="i" style="margin-left:-8px;color:var(--soft)">${ic('plus')}</span><input class="bare" id="newtask" name="t" aria-label="Add a task" placeholder="Add a task" enterkeyhint="done" autocomplete="off" style="margin:0"></form></div>${three.length ? `<h3 style="margin-top:16px">My three for this week</h3><div>${W.three.map((t, i) => t.t ? `<div class="ln">${tick(t.done, t.t, `data-a="three" data-i="${i}"`, 'th' + i)}<span class="${t.done ? 'done' : ''}">${E(t.t)}</span></div>` : '').join('')}</div>` : ''}</section>
  <section class="st s pane"><div class="row sp"><h2>Looking after myself</h2>${ib('pen', 'Edit habits', 'data-a="dlg" data-k="habits"')}</div><div>${ex.map(h => `<div class="ln">${tick(ticked(day, h.id), h.n, `data-a="habit" data-h="${h.id}"`, 't-' + h.id)}<span>${E(h.n)}</span></div>`).join('')}</div></section></div>
  ${now && people().length ? `<section class="st pane"><h2>Stay in touch</h2><div class="faces">${[...people()].map((p, i) => [p, i]).sort((a, b) => owed(b[0]) - owed(a[0])).slice(0, 8).map(([p, i]) => face(p, i)).join('')}</div></section>` : ''}
  <section class="st pane"><h2>How did ${now ? 'today' : 'the day'} feel?</h2>${moods(T)}<textarea class="bare" id="${id}-note" data-d="${id}" data-p="note" aria-label="A line about today" placeholder="One line about today…" style="min-height:70px">${E(T.note)}</textarea></section>` : ''}`;
};
// The shore is one lasting element, so the water never restarts when something is ticked
function tide(p, live) {
  const host = $('shore'); if (!host) return; const t = seaNight() ? 'night' : 'day', k = day + p;
  if (!shoreEl) { shoreEl = document.createElement('div'); shoreEl.className = 'shore-in'; host.append(shoreEl); shore = Shore.make(shoreEl, { level: p, time: t }); shoreKey = k; return; }
  host.append(shoreEl); shore.time(t, live); if (k !== shoreKey) shore.set(p, live); else shore.time(t, live); shoreKey = k;
}

// ---------- Vision ----------
const seaWays = G => `<section class="st s letter pane"><h2>A letter to myself</h2><p class="soft">Not goals, and never scored. This is who you already are, for the days you forget.</p>${prof().letter ? `<p class="lt">${E(prof().letter)}</p>` : ''}<button class="b" style="justify-self:start" data-a="dlg" data-k="letter">${ic('pen')}${prof().letter ? 'Edit my letter' : 'Write my letter'}</button></section>
  <section class="st pane"><div class="row sp"><h2>My shells this year</h2><a class="b q" href="#seasons">See them by season</a></div><div class="shelf">${G.map(g => `<button data-a="dlg" data-k="goal" data-g="${g.id}"><span class="pl">${shellImg(shellOf(g))}${gp(g) >= 100 ? shellImg('pearl', 'got') : ''}</span><b>${E(g.short || g.title)}</b>${bar(gp(g))}</button>`).join('')}</div></section>`;

// ---------- Seva: a quiet record, with no amounts and no totals to chase ----------
const SEVA = { Tan: 'With my hands and time', Man: 'With my mind and heart', Dhan: 'With what I have' };
LAB.seva = 'Seva';
V.seva = () => { const L = all('seva').sort((a, b) => a.d < b.d ? 1 : -1); return `${title('Tan, man, dhan seva', 'Offered quietly. Nobody else needs to count it.')}<section class="st s pane"><form class="sevaf" data-f="seva"><input id="sv" name="t" required autocomplete="off" aria-label="What did you offer?" placeholder="What did you offer?"><select id="svk" name="k" aria-label="Kind of seva">${Object.keys(SEVA).map(k => `<option>${k}</option>`).join('')}</select><button class="b p">Add</button></form></section><div class="three">${Object.entries(SEVA).map(([k, s]) => `<section class="st s pane"><h2>${k}</h2><p class="small soft">${s}</p><div>${L.filter(x => x.k === k).map(x => `<div class="ln"><span>${E(x.t)}<br><span class="small soft">${fmt(x.d, { day: 'numeric', month: 'long' })}</span></span>${ib('x', 'Remove ' + x.t, `data-a="del" data-i="${x.id}"`)}</div>`).join('') || '<p class="soft" style="padding:12px 0">Open, whenever it comes.</p>'}</div></section>`).join('')}</div>`; };
F.seva = x => { if (x.t) put('seva_' + uid(), { kind: 'seva', d: clampY(today()), t: x.t, k: x.k }); };

// ---------- sheets ----------
SM.push('letter', 'lines');
const D0 = { streak: D.streak };
Object.assign(D, {
  letter: () => `<div class="row sp"><h2>A letter to myself</h2><button class="b p" data-a="close">Done</button></div>${fld('profile', 'letter', prof().letter, 'In your own words', { area: 1 })}<p class="small soft">On heavy days, one line from here may come back to you.</p>`,
  lines: () => { const L = prof().lines || []; return `<div class="row sp"><h2>My own lines</h2>${ib('x', 'Close', 'data-a="close"')}</div>${L.map((t, i) => `<div class="ln"><span>${E(t)}</span>${ib('x', 'Remove this line', `data-a="delline" data-i="${i}"`)}</div>`).join('') || '<p class="soft">Something short that feels good to say out loud.</p>'}<form class="addln" data-f="line"><input id="nl" name="t" autocomplete="off" aria-label="A new line" placeholder="I am at home in not knowing"><button class="b p">Add</button></form>`; },
  streak: a => { if (!sea()) return D0.streak(a); const s = streak(), w = Array.from({ length: 7 }, (_, i) => add(mon(today()), i)); return `<div class="row sp"><h2>My string of pearls</h2>${ib('x', 'Close', 'data-a="close"')}</div><p class="say" style="text-align:center">${s.n === 1 ? 'One day you showed up' : `${s.n} days you showed up`}</p><div class="string">${w.map(d => `<span>${good(d) ? shellImg('pearl') : `<i class="${d < today() && d >= Y0 ? 'rest' : ''}"></i>`}<small>${d < today() && d >= Y0 && !good(d) ? 'Rest' : fmt(d, { weekday: 'short' })}</small></span>`).join('')}</div><p class="soft">Any one good thing adds a pearl. Two rest days a week belong on the string too.</p><a class="b" href="#wins" data-a="close">See my wins</a>`; }
});
const skinPick = () => `<div class="skins" role="group" aria-label="Choose a look">${[['', 'Mountain', 'Climb towards the light'], ['sea', 'Sea', 'Let the tide come in']].map(([k, n, s]) => `<button data-a="skin" data-n="${k}" aria-pressed="${sea() === !!k}"><i class="${k || 'hill'}"></i><b>${n}</b><span class="small">${s}</span></button>`).join('')}</div>`;
Object.assign(A, {
  more: () => { showAll = !showAll; render(); }, line: () => { lineN++; render(); }, usefocus: d => edit(dd(), o => { o.focus = d.n; }),
  delline: d => edit('profile', o => { o.lines.splice(d.i, 1); }),
  skin: d => { skin0 = d.n; try { localStorage.setItem('skin', d.n); } catch { } wearSkin(); if (S.profile) edit('profile', o => { o.theme = d.n; }); else { dress(); render(); } }
});
F.line = x => { if (x.t) edit('profile', o => { (o.lines ??= []).push(x.t); }); };

// ---------- the air around every page: water light, a palm in the breeze, and the sea at the foot ----------
// Each of the five places has its own hour of the day. Everything moves by transform alone, so it stays light.
let airView = '';
function air() {
  let a = $('air'), e = $('foot'); if (!sea()) { a?.remove(); e?.remove(); airView = ''; return; }
  if (!a) { a = document.createElement('div'); a.id = 'air'; a.setAttribute('aria-hidden', 'true'); a.innerHTML = '<i class="lt"></i><i class="lt two"></i><i class="palm"></i>'; document.body.prepend(a); e = document.createElement('div'); e.id = 'foot'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<i></i>'; $('view').after(e); }
  const t = TABS.find(x => x[2].includes(view))?.[0] || 'today'; document.documentElement.dataset.place = t;
  if (airView && airView !== view) $('view').classList.add('arrive'); airView = view;
}
function ripple(x, y) { if (calm()) return; const b = document.createElement('div'); b.className = 'ripl'; b.style.cssText = `left:${x}px;top:${y}px`; b.innerHTML = '<i></i><i></i><i></i>'; (document.querySelector('dialog[open]') || document.body).append(b); setTimeout(() => b.remove(), 2200); }

// ---------- the signed-out page, in the look this device last used ----------
function front() {
  if (!sea()) { const k = lightNow(); return { cls: k, art: land(k, { total: 3 }), go: () => walk1(.66, 0) }; }
  const k = seaLook(), top = k === 'night' ? .9 : .66;
  return { cls: 'beach' + (k === 'night' ? ' night' : ''), art: `<div class="tidef"></div><i class="palmf"></i><div class="wash" aria-hidden="true">${['scallop', 'star', 'spire'].map(n => shellImg(n)).join('')}</div>`, go: () => {
    const h = document.querySelector('.tidef'), s = Shore.make(h, { time: k }); if (calm()) return s.set(top, false);
    // Two waves come in, as the climber passes two lanterns, then a small one now and then
    const wave = n => { if (!h.isConnected) return; if (n > 2) s.set(top - .015, false); s.set(n > 1 ? top : top / 2); setTimeout(wave, n > 1 ? 13000 : 6500, n + 1); }; setTimeout(wave, 700, 1);
  } };
}

// ---------- the parts of the planner that differ ----------
const AREAS_M = [...AREAS], MOOD_M = MOOD.map(m => [...m]), MOOD_S = [['Heavy', '#8d87a8'], ['Low', '#b5b6cf'], ['Okay', '#c5dedb'], ['Good', '#f6cfc8'], ['Bright', '#e8949c']];
const AREAS_S = AREAS_M.map(a => a.id === 'health' ? { ...a, q: [['On how many days in a typical week do you move for 30 minutes or more?', a.q[0][1]], ...a.q.slice(1)] } : a.id === 'learning' ? {
  id: 'spirit', n: 'Spirit', why: 'Time in practice, time in service and a calmer return after hard moments are things you can notice.',
  band: ['Practice is squeezed out. Start with ten quiet minutes.', 'It’s alive, but busy weeks still push it aside.', 'It holds you, even on hard days. Protect it.'],
  q: [['On how many days in a typical week do you meditate?', ['0 to 1 day', '2 to 3 days', '4 to 5 days', '6 to 7 days']], ['How often did you offer seva in the last month?', ['Not yet', 'Once', 'Most weeks', 'Every week']], ['After something upsetting, how soon do you find calm again?', ['Days later', 'The next day', 'The same day', 'Within an hour']]] } : a.id === 'work' ? { ...a, q: [a.q[0], ['How often do you say what you really think in important meetings?', ['Rarely', 'Sometimes', 'Often', 'Almost always']], a.q[2]] } : a);
const SHELF_M = ['money', 'trading', 'learning', 'wardrobe'], SHELF_S = ['money', 'seva', 'learning', 'wardrobe'];
let worn = null;
function wearSkin() {
  const s = sea(); if (worn === s) return; worn = s; document.documentElement.dataset.skin = s ? 'sea' : ''; if (S.profile) { skin0 = s ? 'sea' : ''; try { localStorage.setItem('skin', skin0); } catch { } }
  AREAS.splice(0, 8, ...(s ? AREAS_S : AREAS_M)); MOOD.splice(0, 5, ...(s ? MOOD_S : MOOD_M)); TABS.at(-1)[2] = s ? SHELF_S : SHELF_M; P.today = s ? P.wave : TODAY_ICON; if (s ? view === 'trading' : view === 'seva') view = 'money'; if (!AREAS.some(a => a.id === area)) area = 'health';
  document.querySelector('meta[name=theme-color]').content = s ? '#fbf4f2' : '#dfe7f4';
}
const TODAY_ICON = P.today, dress1 = dress, walk1 = walk, spark1 = spark;
dress = () => { wearSkin(); dress1(); air(); }; walk = (to, from, live) => sea() ? tide(to, live) : walk1(to, from, live); spark = (x, y) => { if (!sea()) return spark1(x, y); if (shore && $('shore') && inSight($('shore'))) shore.drop(x); else ripple(x, y); };
const inSight = e => { const r = e.getBoundingClientRect(); return r.bottom > 90 && r.top < innerHeight - 60; };
let light0 = ''; setInterval(() => { if (!sea() || !ready) return; const l = seaLook(); if (light0 && l !== light0 && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) render(); light0 = l; }, 30000);
