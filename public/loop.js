// The daily loop: quick add, reminders, streak, wins, people, weekly reset and the microphone.
Object.assign(P, { bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', lamp: 'M9 8h6l2 4-1 7H8l-1-7zM12 8V5M9.500 5h5M12 12v4', mic: 'M12 4a2.500 2.500 0 0 1 2.500 2.500v5a2.500 2.500 0 0 1-5 0v-5A2.500 2.500 0 0 1 12 4zM6 11a6 6 0 0 0 12 0M12 17v3', star: 'M12 4l2.400 5 5.600.600-4 3.800 1 5.600-5-2.800L7 19l1-5.600L4 9.600l5.600-.600z', check: 'M5 13l4.500 4.500L19 7', people: 'M9 6a3 3 0 1 0 .01 0M3 19c0-7 12-7 12 0M16 7a2.500 2.500 0 1 1 1 5M18 14c2 .500 3 2 3 5' });
const clock = () => { const n = new Date(); return pad(n.getHours()) + ':' + pad(n.getMinutes()); };
const nice = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + pad(m) : ''} ${h < 12 ? 'am' : 'pm'}`; };
const when = d => d === today() ? 'Today' : d === add(today(), 1) ? 'Tomorrow' : fmt(d, { weekday: 'long', day: 'numeric', month: 'long' });

// ---------- plain-language dates: "call the jeweller tomorrow at 5pm", "water plants every sunday" ----------
const WD = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], MN = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function parse(s) {
  let t = ' ' + s.trim() + ' ', d = null, at = '', rep = null; const T = today(), E0 = '(?=[\\s.,!?])';
  const cut = (re, fn) => { const m = t.match(new RegExp(re + E0, 'i')); if (m && fn(m) !== false) { t = t.replace(m[0], ' '); return true; } };
  const time = m => { let h = +m[1]; const n = +(m[2] || 0), ap = (m[3] || '').toLowerCase().replace(/[^apm]/g, ''); if (h > 23 || n > 59) return false; if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; if (!ap && h > 0 && h < 8) h += 12; at = pad(h) + ':' + pad(n); };
  const nextWd = w => add(T, ((w - dt(T).getDay() + 7) % 7) || 7), AP = '(am|pm|a\\.m\\.|p\\.m\\.)';
  cut('\\s(?:at|by|@)\\s?(\\d{1,2})(?:[:.](\\d{2}))?\\s?' + AP + '?', time) || cut('\\s(\\d{1,2})(?:[:.](\\d{2}))?\\s?' + AP, time);
  cut(`\\severy\\s(day|morning|evening|night|week|month|${WD.join('|')})`, m => { const k = m[1].toLowerCase(), w = WD.indexOf(k); rep = w >= 0 ? { rep: 'week', wd: w } : k === 'week' ? { rep: 'week', wd: dt(T).getDay() } : k === 'month' ? { rep: 'month', md: dt(T).getDate() } : { rep: 'day' }; if (!at) at = { morning: '08:00', evening: '19:00', night: '21:00' }[k] || ''; });
  if (!rep) cut('\\sday after tomorrow', () => { d = add(T, 2); }) || cut('\\s(?:by )?tomorrow', () => { d = add(T, 1); }) || cut('\\stonight', () => { d = T; at = at || '20:00'; }) || cut('\\stoday', () => { d = T; }) || cut('\\snext week', () => { d = add(mon(T), 7); }) || cut('\\s(?:this |on the |at the )?weekend', () => { d = nextWd(6); }) || cut('\\sin (\\d{1,3}) days?', m => { d = add(T, +m[1]); })
    || cut(`\\s(?:on |by )?(\\d{1,2})(?:st|nd|rd|th)?\\s(?:of )?(${MN.join('|')})[a-z]*`, m => md(+m[1], m[2])) || cut(`\\s(?:on |by )?(${MN.join('|')})[a-z]*\\s(\\d{1,2})(?:st|nd|rd|th)?`, m => md(+m[2], m[1]))
    || cut(`\\s(?:on |by |this |next )?(${WD.join('|')})`, m => { d = nextWd(WD.indexOf(m[1].toLowerCase())); }) || cut(`\\s(?:on|by|this|next) (${WD.map(w => w.slice(0, 3)).join('|')})`, m => { d = nextWd(WD.findIndex(w => w.startsWith(m[1].toLowerCase()))); });
  function md(n, k) { const x = new Date(2027, MN.indexOf(k.toLowerCase()), n); if (x.getDate() !== n) return false; d = iso(x); }
  t = t.replace(/^\s*(please )?remind me (to|about|that) /i, '').replace(/\s+/g, ' ').replace(/^[\s.,]+|[\s.,]+$/g, '').trim(); t = t ? t[0].toUpperCase() + t.slice(1) : '';
  return { t, d: d && clampY(d < T ? T : d), at, rep };
}
const repSay = r => `Every ${r.rep === 'day' ? 'day' : r.rep === 'month' ? 'month on day ' + r.md : WD[r.wd][0].toUpperCase() + WD[r.wd].slice(1)}${r.at ? ' at ' + nice(r.at) : ''}`;
const quickSay = () => { const p = parse(dlg.txt || ''), w = dlg.w || (p.rep ? '' : p.d || today()); return p.rep && !dlg.w ? `${repSay({ ...p.rep, at: p.at })}, as a reminder` : w === 'later' ? 'Kept in Someday, no date' : when(w) + (p.at ? ' at ' + nice(p.at) : ''); };

// ---------- streak: any one good thing keeps it, with two rest days a week ----------
const good = d => { const D0 = S['d_' + d]; return !!D0 && (Object.keys(D0.h || {}).length > 0 || Object.keys(D0.p || {}).length > 0 || (D0.tasks || []).some(t => t.done) || !!(D0.focus && D0.fdone)); };
function streak() {
  const T = clampY(today()); let n = good(T) ? 1 : 0; const rest = {};
  for (let d = add(T, -1); d >= Y0; d = add(d, -1)) { if (good(d)) n++; else { const w = mon(d); rest[w] = (rest[w] || 0) + 1; if (rest[w] > 2) break; } }
  return { n, left: Math.max(0, 2 - week(mon(T)).filter(d => d < T && !good(d)).length) };
}

// ---------- wins: every finished thing is kept ----------
const winId = d => 'wins_' + d.slice(0, 7);
const wins = () => all('wins').flatMap(w => w.items.map(i => ({ ...i, doc: w.id }))).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0);
function win(key, t, on, k = 'did', d = clampY(today())) { edit0(winId(d), o => { o.items = o.items.filter(i => i.id !== key); if (on) o.items.push({ id: key, d, t, k }); }); }
const edit0 = (id, fn) => { const o = base(id); fn(o); put(id, o, true); };

// ---------- leftovers and people ----------
const carry = (n = 14) => { const L = []; for (let i = 1; i <= n; i++) { const d = add(today(), -i); if (d < Y0) break; (S['d_' + d]?.tasks || []).forEach(t => t.done || L.push({ ...t, d })); } return L; };
const people = () => S.people?.list || [];
const since = p => p.last ? days(p.last, today()) : null;
const owed = p => { const s = since(p); return s === null || s >= p.every; };
const sinceSay = p => { const s = since(p); return s === null ? 'Not yet' : s === 0 ? 'Today' : s === 1 ? 'Yesterday' : `${s} days ago`; };
const ini = n => n.trim().split(/\s+/).slice(0, 2).map(x => x[0] || '').join('').toUpperCase();
const TONE = ['#f3c9b0', '#c5d6ec', '#cfe3d4', '#f6dca6', '#dccdec', '#f1c8d1'];
const face = (p, i) => `<button class="face ${owed(p) ? 'owed' : ''}" data-a="touch" data-i="${p.id}" aria-pressed="${since(p) === 0}" aria-label="${E(p.n)}, last in touch: ${sinceSay(p)}"><i style="background:${TONE[i % 6]}">${since(p) === 0 ? ic('check') : E(ini(p.n))}</i>${E(p.n)}<span class="soft">${sinceSay(p)}</span></button>`;

// ---------- reminders: worked out from the plan, so nothing has to be set up ----------
const resetWeek = () => { const T = today(); return dt(T).getDay() === 0 ? add(T, 1) : mon(T); };
const hush = k => (S.seen?.k?.[k] || '') > today();
function remDue(r) {
  const T = today(); let o = T;
  if (r.rep === 'week') { const b = (dt(T).getDay() - r.wd + 7) % 7; if (b > 2) return false; o = add(T, -b); }
  if (r.rep === 'month') { const x = dt(T), l = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(), b = x.getDate() - Math.min(r.md, l); if (b < 0 || b > 3) return false; o = add(T, -b); }
  return o >= r.from && (r.last || '') < o && (o < T || !r.at || clock() >= r.at);
}
function reminders() {
  const T = today(), n = clock(), L = [], push = (k, icon, t, s, go, at) => hush(k) || L.push({ k, icon, t, s, go, at }); if (T < Y0 || T > Y1) return L;
  (S['d_' + T]?.tasks || []).filter(t => t.at && !t.done && t.at <= n).forEach(t => push('t' + t.id, 'bell', t.t, 'Set for ' + nice(t.at), 'Done', `data-a="remtask" data-i="${t.id}"`));
  all('rem').filter(remDue).forEach(r => push(r.id, 'bell', r.t, repSay(r), 'Done', `data-a="remdone" data-i="${r.id}"`));
  const c = carry(); if (c.length) push('carry', 'plan', c.length === 1 ? `Still open: ${c[0].t}` : `${c.length} things are still open`, 'Today, someday, or let it go?', 'Sort', 'data-a="dlg" data-k="carry"');
  const w = resetWeek(), wd = dt(T).getDay(); if ((wd === 0 || wd === 1 || wd === 2) && !S['wk_' + w]?.reset && T >= '2027-01-03') push('reset' + w, 'star', wd === 0 ? 'Time for your Sunday reset' : 'Your weekly reset is waiting', 'Five minutes to close one week and choose the next', 'Start', 'data-a="reset"');
  const P0 = people().filter(owed).sort((a, b) => (since(b) ?? 999) - (since(a) ?? 999)); if (P0.length && n >= '10:00') push('p' + P0[0].id, 'people', `Say hello to ${P0[0].n}`, P0[0].last ? 'Last in touch ' + sinceSay(P0[0]).toLowerCase() : 'A short message is enough', 'Done', `data-a="touch" data-i="${P0[0].id}"`);
  const mday = dt(T).getDate(), end = new Date(2027, dt(T).getMonth() + 1, 0).getDate(), m = mday <= 5 ? add(T.slice(0, 8) + '01', -1).slice(0, 7) : T.slice(0, 7); if ((mday <= 5 || mday >= end - 2) && m >= '2027-03' && !sea() && !S['r_' + m]) push('rev' + m, 'smos', 'Time for your trading review', `Five minutes for ${fmt(m + '-01', { month: 'long' })}`, 'Start', 'data-a="dlg" data-k="review"');
  if (n >= '20:00' && !S['d_' + T]?.mood) push('eve', 'moon', 'Close the day', 'How did it feel?', 'Choose', 'data-a="dlg" data-k="evening"');
  if (!AREAS.some(a => exact(S[wid()], a.id))) push('wheel', 'reflect', 'Make your life wheel exact', '24 quick taps, about 3 minutes', 'Start', 'data-a="check"');
  if (Object.keys(S).length > 25 && days(prof().backup || T.slice(0, 8) + '01', T) >= 30) push('bak', 'shelf', 'Time for a backup', 'One file with everything you’ve written', 'Save', 'data-a="backup"');
  return L;
}
const remRow = r => `<div class="nud"><span class="ic">${ic(r.icon)}</span><span class="tx2"><b>${E(r.t)}</b><span class="small soft">${E(r.s)}</span></span><button class="b" ${r.at}>${r.go}</button>${ib('x', 'Not today: ' + r.t, `data-a="hush" data-i="${r.k}"`)}</div>`;

// ---------- Today ----------
const QUICKN = { steps: 'Steps', workout: 'Workout', learn: 'Learn' };
const dayTask = (t, d = day) => `<div class="ln">${tick(t.done, t.t, `data-a="task" data-i="${t.id}"`, 'k-' + t.id)}<span class="${t.done ? 'done' : ''}">${E(t.t)}${t.at ? ` <span class="small soft">${nice(t.at)}</span>` : ''}</span>${ib('x', 'Remove ' + t.t, `data-a="deltask" data-i="${t.id}"`)}</div>`;
V.today = () => {
  const id = 'd_' + day, T = base(id), sc = dayScore(day), en = energy(day), ex = habits().filter(h => !h.core), now = day === today(), hr = new Date().getHours(), kind = lightNow(), low = en === 1 && !showAll, W = S['wk_' + mon(day)], three = (W?.three || []).filter(t => t.t), idea = ideas(), one = idea[hint % (idea.length || 1)], R = now ? reminders() : [], w = week(mon(day)), old = low ? wins().filter(x => x.d < day) : [], mem = old[dt(day).getDate() % (old.length || 1)];
  const hello = now ? `Good ${hr < 12 ? 'morning' : hr < 17 ? 'afternoon' : 'evening'}, ${E(cloud.name)}` : fmt(day, { weekday: 'long' });
  return `<section class="land ${kind}" id="hero">${land(kind, sc)}<div class="tx"><h1>${hello}</h1><p><b>${fmt(day, { weekday: now ? 'long' : undefined, day: 'numeric', month: 'long' })}</b><br>${line(sc, en)}</p>${sc.p >= 100 ? `<span class="sum">Summit ${all('day').filter(x => dayScore(x.d).p >= 100).length} of the year</span>` : ''}<div class="seg" role="group" aria-label="My energy today">${['Low', 'Steady', 'Full'].map((x, i) => `<button data-a="energy" data-n="${i + 1}" aria-pressed="${en === i + 1}">${x}</button>`).join('')}</div></div>
    <div class="first" role="group" aria-label="Core habits">${core().map(h => { const c = w.filter(x => ticked(x, h.id)).length; return `<button id="t-${h.id}" data-a="habit" data-h="${h.id}" aria-pressed="${ticked(day, h.id)}" aria-label="${E(h.n)}, ${c} of ${h.target} this week"><span class="ic">${ic(ticked(day, h.id) ? 'check' : P[h.id] ? h.id : 'other')}</span><span><b>${E(en === 1 && h.small ? h.small : QUICKN[h.id] || h.n)}</b><small>${en === 1 && h.small ? 'Counts in full' : c >= h.target ? 'Week done' : `${c} of ${h.target} this week`}</small></span></button>`; }).join('')}</div></section>
  ${R.length ? `<section class="pile ${R.length > 1 ? 'more' : ''}" aria-label="Reminders">${remRow(R[0])}</section>${R.length > 1 ? `<button class="b" style="justify-self:center;background:none;margin-top:-18px" data-a="dlg" data-k="rems">${R.length - 1} more ${R.length === 2 ? 'reminder' : 'reminders'}</button>` : ''}` : ''}
  <nav class="wk" aria-label="Days of this week">${ib('left', 'Previous week', `data-a="wk" data-n="-7" ${mon(day) <= Y0 ? 'disabled' : ''}`)}${Array.from({ length: 7 }, (_, i) => add(mon(day), i)).map(d => `<button class="d" data-a="go" data-d0="${d}" aria-pressed="${d === day}" ${d < Y0 || d > Y1 ? 'disabled' : ''} aria-label="${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}, ${dayScore(d).p}% full">${fmt(d, { weekday: 'short' })}<span class="ring" style="--p:${dayScore(d).p}">${+d.slice(8)}</span></button>`).join('')}${ib('right', 'Next week', `data-a="wk" data-n="7" ${add(mon(day), 7) > Y1 ? 'disabled' : ''}`)}</nav>
  ${low ? `${mem ? `<section class="card st s" style="text-align:center;justify-items:center"><span class="soft">You did this on ${fmt(mem.d, { day: 'numeric', month: 'long' })}</span><p class="say" style="color:var(--ink);font-size:24px">${E(mem.t)}</p></section>` : ''}<button class="b" style="justify-self:center" data-a="showall">Show the whole day</button>` : `<div class="day"><section class="card st"><div class="ln" style="min-height:60px">${tick(T.fdone, 'Main thing done', 'data-a="focus"', 'fd')}<textarea rows="1" class="bare one focus" id="${id}-focus" data-d="${id}" data-p="focus" aria-label="The one thing that matters today" placeholder="One thing that matters">${E(T.focus)}</textarea></div>
      <div>${T.tasks.map(t => dayTask(t)).join('')}<form class="ln" data-f="task"><span class="i" style="margin-left:-8px;color:var(--soft)">${ic('plus')}</span><input class="bare" id="newtask" name="t" aria-label="Add a task" placeholder="Add a task" enterkeyhint="done" autocomplete="off" style="margin:0"></form></div>
      ${three.length ? `<div><h3>My three for this week</h3>${W.three.map((t, i) => t.t ? `<div class="ln">${tick(t.done, t.t, `data-a="three" data-i="${i}"`, 'th' + i)}<span class="${t.done ? 'done' : ''}">${E(t.t)}</span></div>` : '').join('')}</div>` : one ? `<div class="hint"><span><span class="small soft">A next step for “${E(one[0].title)}”</span><br><b>${E(one[1].t)}</b></span>${idea.length > 1 ? ib('right', 'Show another step', 'data-a="hint"') : ''}<button class="b" data-a="addstep" data-g="${one[0].id}">Add</button></div>` : ''}</section>
    <section class="card st"><div class="row sp"><h2>Looking after myself</h2>${ib('pen', 'Edit habits', 'data-a="dlg" data-k="habits"')}</div><div class="toks">${ex.map(h => `<button class="tok" id="t-${h.id}" data-a="habit" data-h="${h.id}" aria-pressed="${ticked(day, h.id)}"><span>${ic(P[h.id] ? h.id : 'other')}</span>${E(h.n)}</button>`).join('')}</div></section></div>`}
  <div class="day">${!low && now ? `<section class="card st"><div class="row sp"><h2>Stay in touch</h2><a class="i" href="#people" aria-label="Edit my people" title="Edit my people">${ic('pen')}</a></div>${people().length ? `<div class="faces">${[...people()].map((p, i) => [p, i]).sort((a, b) => owed(b[0]) - owed(a[0])).slice(0, 8).map(([p, i]) => face(p, i)).join('')}</div><p class="small soft">Tap someone after you’ve talked, met or messaged.</p>` : '<a class="b" href="#people">Add your people</a>'}</section>` : ''}
    <section class="card st" ${low || !now ? 'style="grid-column:1/-1"' : ''}><h2>How did ${now ? 'today' : 'the day'} feel?</h2>${moods(T)}<textarea class="bare" id="${id}-note" data-d="${id}" data-p="note" aria-label="A line about today" placeholder="One line about today…" style="min-height:70px">${E(T.note)}</textarea></section></div>`;
};

// ---------- Wins and People ----------
V.wins = () => {
  const L = wins(), K = L.filter(w => !wk0 || w.k === 'work'), by = {}; K.forEach(w => (by[w.d.slice(0, 7)] ??= []).push(w));
  return `${title('Wins', L.length ? `${L.length} ${L.length === 1 ? 'thing' : 'things'} finished so far this year.` : 'Everything you finish is kept here for the days you forget.', `<button class="b p" data-a="reset">Weekly reset</button>`)}<div class="row sp"><div class="seg"><button data-a="wf" data-n="" aria-pressed="${!wk0}">All wins</button><button data-a="wf" data-n="1" aria-pressed="${wk0}">Work results</button></div>${wk0 && K.length ? '<button class="b" data-a="copywork">Copy for my review</button>' : ''}</div>
  <section class="card st"><form class="addln" data-f="win"><input id="wnew" name="t" autocomplete="off" aria-label="Add a win" placeholder="${wk0 ? 'A result with a number, e.g. cut setup time by 30%' : 'Something you’re proud of'}"><button class="b">Add</button></form>${Object.entries(by).map(([m, I]) => `<div><h3>${fmt(m + '-01', { month: 'long' })}</h3>${I.map(w => `<div class="ln"><span style="flex:none;color:var(--sun);width:30px" class="wi">${ic('star')}</span><span>${E(w.t)}<br><span class="small soft">${fmt(w.d, { weekday: 'short', day: 'numeric', month: 'short' })}${w.k === 'work' && !wk0 ? ', work result' : ''}</span></span>${ib('x', 'Remove this win', `data-a="delwin" data-i="${w.id}" data-g="${w.doc}"`)}</div>`).join('')}</div>`).join('') || `<p class="soft">${wk0 ? `Add one result a week and your ${tx('April ', '')}review writes itself.` : 'Finish a task or a goal step and it lands here by itself.'}</p>`}</section>`;
};
V.people = () => `${title('My people', 'The ones you want to show up for.')}<section class="card st s">${people().map((p, i) => `<div class="ln pr"><i class="av" style="background:${TONE[i % 6]}">${E(ini(p.n))}</i><input class="bare" style="margin:0" id="pn${p.id}" data-d="people" data-p="list.${i}.n" value="${E(p.n)}" aria-label="Name"><select id="pe${p.id}" data-pe="${i}" aria-label="How often for ${E(p.n)}">${[[3, 'Every few days'], [7, 'Weekly'], [14, 'Every 2 weeks'], [30, 'Monthly']].map(([v, t]) => `<option value="${v}" ${p.every === v ? 'selected' : ''}>${t}</option>`).join('')}</select>${ib('x', 'Remove ' + p.n, `data-a="delperson" data-i="${i}"`)}</div>`).join('')}<form class="ln" data-f="person"><span class="i" style="color:var(--soft)">${ic('plus')}</span><input class="bare" id="pnew" name="n" autocomplete="off" aria-label="Add a person" placeholder="Add a name" style="margin:0"></form></section>`;
let wk0 = false;

// ---------- sheets ----------
SM.push('quick', 'rems', 'carry', 'evening', 'streak', 'reset');
const openRow = t => `<div class="op"><b>${E(t.t)}</b><span class="small soft">${when(t.d)}</span><div class="seg"><button data-a="move" data-i="${t.id}" data-d0="${t.d}" data-to="today">Today</button><button data-a="move" data-i="${t.id}" data-d0="${t.d}" data-to="later">Someday</button><button data-a="move" data-i="${t.id}" data-d0="${t.d}" data-to="">Let go</button></div></div>`;
Object.assign(D, {
  quick: () => { const I = S.inbox?.tasks || [], on = dlg.w || ''; return `<div class="row sp"><h2>Quick add</h2>${ib('x', 'Close', 'data-a="close"')}</div><form class="st" data-f="quick"><input id="qt" name="t" required autocomplete="off" enterkeyhint="done" value="${E(dlg.txt || '')}" aria-label="What do you need to do?" placeholder="Call the jeweller tomorrow at 5pm"><p id="qs" class="soft" aria-live="polite">${quickSay()}</p><div class="chips2">${[['Today', today()], ['Tomorrow', add(today(), 1)], ['Saturday', add(today(), ((6 - dt(today()).getDay() + 7) % 7) || 7)], ['Someday', 'later']].map(([t, v]) => `<button type="button" class="b" data-a="qw" data-n="${v}" aria-pressed="${on === v}">${t}</button>`).join('')}<label class="b">Pick a date<input type="date" id="qd" min="${clampY(today())}" max="${Y1}"></label></div><button class="b p">Add</button></form>${I.length ? `<div><h3>Someday</h3>${I.map((t, i) => `<div class="ln"><span>${E(t.t)}</span><button class="b" data-a="pull" data-i="${i}">Do today</button>${ib('x', 'Remove ' + t.t, `data-a="delin" data-i="${i}"`)}</div>`).join('')}</div>` : '<p class="small soft">Try “pay the caterer on 12 July” or “call home every Sunday at 7pm”.</p>'}`; },
  rems: () => { const R = reminders(), A0 = all('rem'); return `<div class="row sp"><h2>Reminders</h2>${ib('x', 'Close', 'data-a="close"')}</div>${R.map(remRow).join('') || '<div class="st s" style="text-align:center;justify-items:center;padding:18px 0"><p class="say">All clear. Nothing needs you right now.</p></div>'}${A0.length ? `<div><h3>Repeating</h3>${A0.map(r => `<div class="ln"><span>${E(r.t)}<br><span class="small soft">${repSay(r)}</span></span>${ib('x', 'Delete ' + r.t, `data-a="del" data-i="${r.id}"`)}</div>`).join('')}</div>` : ''}<button class="b p" data-a="dlg" data-k="quick">${ic('plus')}Add a reminder</button><p class="small soft">Reminders appear when this planner is open.</p>`; },
  carry: () => { const C = carry(); return `<div class="row sp"><h2>Still open</h2>${ib('x', 'Close', 'data-a="close"')}</div>${C.map(openRow).join('') || '<p class="say">All sorted.</p><button class="b p" data-a="close">Back to today</button>'}`; },
  evening: () => { const id = 'd_' + clampY(today()), T = base(id), s = dayScore(today()); return `<div class="row sp"><h2>Close the day</h2>${ib('x', 'Close', 'data-a="close"')}</div><p class="say">${s.done ? `${s.done} good ${s.done === 1 ? 'thing' : 'things'} today.` : 'Some days are for resting.'}</p>${moods(T, 1)}${fld(id, 'note', T.note, 'One line about today', { area: 1 })}<button class="b p" data-a="close">Good night</button>`; },
  streak: () => { const s = streak(), w = Array.from({ length: 7 }, (_, i) => add(mon(today()), i)); return `<div class="row sp"><h2>Showing up</h2>${ib('x', 'Close', 'data-a="close"')}</div><div class="st s" style="text-align:center;justify-items:center"><span class="big">${s.n}</span><p class="say">${s.n === 1 ? 'day you showed up' : 'days you showed up'}</p></div><div class="lampw">${w.map(d => `<span class="${good(d) ? 'on' : ''}">${ic(good(d) ? 'lamp' : d < today() && d >= Y0 ? 'moon' : 'lamp')}<small>${fmt(d, { weekday: 'short' })}</small></span>`).join('')}</div><p class="soft">Any one good thing lights the day. You have ${s.left} rest ${s.left === 1 ? 'day' : 'days'} left this week, and using them doesn’t break anything.</p><a class="b" href="#wins" data-a="close">See my wins</a>`; },
  reset: () => {
    const s = dlg.s || 0, w = resetWeek(), p = add(w, -7), pw = week(p), id = 'wk_' + w, W = base(id), L = wins().filter(x => x.d >= p && x.d < w), up = pw.filter(good).length, C = carry(7), head = `<div class="row sp"><span class="soft">Weekly reset, ${s + 1} of 4</span>${ib('x', 'Close', 'data-a="close"')}</div>${bar((s + 1) * 25)}`, nav = t => `<div class="row sp">${s ? `<button class="b" style="background:none" data-a="rs" data-n="${s - 1}">${ic('left')}Back</button>` : '<span></span>'}<button class="b p" data-a="rs" data-n="${s + 1}">${t}</button></div>`;
    if (s === 0) return `${head}<h2 style="font-size:32px">${up ? `You showed up ${up} ${up === 1 ? 'day' : 'days'}` : 'A fresh week starts here'}</h2><p class="soft">${weekScore(p).p}% of your core habits${L.length ? ` and ${L.length} ${L.length === 1 ? 'win' : 'wins'}` : ''}.</p>${L.slice(0, 6).map(x => `<div class="ln"><span class="wi" style="flex:none;color:var(--sun);width:30px">${ic('star')}</span><span>${E(x.t)}</span></div>`).join('')}${nav('Next')}`;
    if (s === 1) return `${head}<h2>${C.length ? 'What’s still open?' : 'Nothing left open'}</h2>${C.length ? '' : '<p class="say">A clear desk. Well done.</p>'}${C.map(openRow).join('')}${nav('Next')}`;
    if (s === 2) return `${head}<h2>One result from work this week</h2><p class="soft">With a number if you can. These build your case for the next role.</p>${fld(id, 'work', W.work, 'What changed because of me', { area: 1, ph: 'For example, cut onboarding time from 5 days to 3' })}${nav(W.work ? 'Save and go on' : 'Next')}`;
    return `${head}<h2>Three things for the week ahead</h2><div>${[0, 1, 2].map(i => `<div class="ln"><span style="flex:none;width:26px" class="soft">${i + 1}</span><input class="bare" style="margin:0" id="${id}-three${i}" data-d="${id}" data-p="three.${i}.t" value="${E(W.three[i].t)}" aria-label="Thing ${i + 1}" placeholder="Something that matters"></div>`).join('')}</div><div class="st s"><span class="small soft">From your goals, tap to use</span><div class="chips2">${ideas().filter(([, n]) => !W.three.some(t => t.t === n.t)).slice(0, 4).map(([, n]) => `<button class="b" data-a="use3" data-n="${E(n.t)}">${E(n.t)}</button>`).join('')}</div></div><div class="row sp"><button class="b" style="background:none" data-a="rs" data-n="2">${ic('left')}Back</button><button class="b p" data-a="rdone">Start the week</button></div>`;
  }
});

// ---------- actions ----------
const takeTask = (d, i) => { let t; edit0('d_' + d, o => { t = o.tasks.find(x => x.id === i); o.tasks = o.tasks.filter(x => x.id !== i); }); return t; };
const oldA = { ...A };
const firstGood = fn => { const was = good(today()), sum = dayScore(day).p; fn(); if (day === today() && !was && good(today())) { const n = streak().n; toast(tx(n > 1 ? `Your lantern is lit. ${n} days of showing up.` : 'Your lantern is lit. Day one.', n > 1 ? `A pearl for today. ${n} on your string.` : 'Your first pearl. The string begins.')); } else if (sum < 100 && dayScore(day).p >= 100 && !sea()) toast('You reached the top today.'); };
Object.assign(A, {
  habit: d => firstGood(() => edit(dd(), o => { o.h[d.h] ? delete o.h[d.h] : o.h[d.h] = 1; })),
  focus: () => firstGood(() => { edit(dd(), o => { o.fdone = !o.fdone; }); const o = S[dd()]; if (o.focus.trim()) win('f' + day, o.focus.trim(), o.fdone, 'did', day); }),
  task: d => firstGood(() => { oldA.task(d); const t = S[dd()].tasks.find(x => x.id === d.i); win('t' + t.id, t.t, t.done, 'did', day); render(); }),
  three: d => { const id = 'wk_' + mon(day); edit(id, o => { o.three[d.i].done = !o.three[d.i].done; }); const t = S[id].three[d.i]; win(id + d.i, t.t, t.done); },
  gtick: d => { oldA.gtick(d); const s = S[d.g][d.k][d.i]; if (d.k !== 'pool') win(d.g + d.k + s.t, s.t, s.done); },
  book: d => { oldA.book(d); const b = S[d.i]; win('b' + d.i, `Finished “${b.t}”`, b.st === 'finished'); },
  touch: d => firstGood(() => { const T = clampY(today()); let on; edit0('people', o => { const p = o.list.find(x => x.id === d.i); on = p.last !== T; if (on) { p.prev = p.last || ''; p.last = T; } else p.last = p.prev || ''; }); edit('d_' + T, o => { o.p ??= {}; on ? o.p[d.i] = 1 : delete o.p[d.i]; }); }),
  delperson: d => { const was = clone(S.people); edit('people', o => { o.list.splice(d.i, 1); }); toast('Removed', () => put('people', was)); },
  hush: d => { edit('seen', o => { o.k = Object.fromEntries(Object.entries(o.k).filter(([, v]) => v > today())); o.k[d.i] = add(today(), d.i === 'wheel' ? 7 : 1); }); },
  remtask: d => { const was = day; day = today(); A.task(d); day = was; render(); }, remdone: d => edit(d.i, o => { o.last = today(); }),
  move: d => { const t = takeTask(d.d0, d.i), was = t && clone(t); if (!t) return; if (d.to === 'today') edit0('d_' + clampY(today()), o => { o.tasks.push({ ...t, at: '' }); }); if (d.to === 'later') edit0('inbox', o => { o.tasks.push(t); }); render(); if (!d.to) toast('Let go', () => edit('d_' + d.d0, o => { o.tasks.push(was); })); },
  qw: d => { dlg.w = dlg.w === d.n ? '' : d.n; render(); $('qt').focus(); }, pull: d => { let t; edit0('inbox', o => { t = o.tasks.splice(d.i, 1)[0]; }); edit('d_' + clampY(today()), o => { o.tasks.push(t); }); toast('Moved to today'); },
  delin: d => { const was = clone(S.inbox); edit('inbox', o => { o.tasks.splice(d.i, 1); }); toast('Removed', () => put('inbox', was)); },
  quick: () => { $('toast').innerHTML = ''; dlg = { k: 'quick' }; render(); $('qt').focus(); }, wf: d => { wk0 = !!d.n; render(); },
  delwin: d => { const was = clone(S[d.g]); edit(d.g, o => { o.items = o.items.filter(i => i.id !== d.i); }); toast('Removed', () => put(d.g, was)); },
  copywork: async () => { try { await navigator.clipboard.writeText(wins().filter(w => w.k === 'work').reverse().map(w => `${fmt(w.d, { day: 'numeric', month: 'short' })}: ${w.t}`).join('\n')); toast('Copied. Paste it into your review.'); } catch { toast('Copying was blocked by the browser.'); } },
  reset: () => { $('toast').innerHTML = ''; dlg = { k: 'reset', s: 0 }; render(); },
  rs: d => { if (dlg.s === 2) { const id = 'wk_' + resetWeek(), t = (S[id]?.work || '').trim(); win(id + 'work', t, !!t, 'work'); } dlg.s = +d.n; render(); $('dlg').scrollTop = 0; },
  use3: d => edit('wk_' + resetWeek(), o => { const i = o.three.findIndex(t => !t.t); if (i >= 0) o.three[i].t = d.n; else toast('You already have three.'); }),
  rdone: () => { const id = 'wk_' + resetWeek(); dlg = null; edit(id, o => { o.reset = true; }); toast(tx('Your week is set. See you on the trail.', 'Your week is set. Go gently.')); }
});
const addParsed = (x, w) => { const p = parse(x); if (!p.t) return false; if (p.rep && !w) { const id = 'rm_' + uid(); put(id, { kind: 'rem', t: p.t, ...p.rep, at: p.at, from: today(), last: '' }); toast(`${repSay({ ...p.rep, at: p.at })}`, () => put(id, null)); return; } const d = w || p.d || day, id = uid(), doc = d === 'later' ? 'inbox' : 'd_' + d; edit(doc, o => { o.tasks.push({ id, t: p.t, done: false, ...(p.at ? { at: p.at } : {}) }); }); if (doc !== dd() || view !== 'today') toast(d === 'later' ? 'Kept in Someday' : 'Added to ' + when(d).toLowerCase().replace(/^\w/, c => d <= add(today(), 1) ? c : c.toUpperCase()), () => edit(doc, o => { o.tasks = o.tasks.filter(t => t.id !== id); })); };
Object.assign(F, {
  task: x => addParsed(x.t),
  quick: x => { const w = dlg.w || parse(x.t).d || (parse(x.t).rep ? '' : clampY(today())); dlg = null; render(); return addParsed(x.t, w); },
  person: x => x.n && edit('people', o => { o.list.push({ id: uid(), n: x.n, every: 14, last: '' }); }),
  win: x => { if (x.t) { win('m' + uid(), x.t, true, wk0 ? 'work' : 'did'); render(); } }
});
document.addEventListener('input', e => { if (e.target.id === 'qt' && dlg) { dlg.txt = e.target.value; $('qs').textContent = quickSay(); } });
document.addEventListener('change', e => { if (e.target.id === 'qd' && e.target.value) { dlg.w = clampY(e.target.value); render(); } if (e.target.dataset.pe) edit('people', o => { o.list[e.target.dataset.pe].every = +e.target.value; }); });
document.addEventListener('keydown', e => { if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !dlg && ready && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); A.quick(); } });

// ---------- header badges, and a quiet look each minute for reminders that came due ----------
function badges() {
  const n = reminders().length, s = streak().n;
  $('bell').innerHTML = ic('bell') + (n ? `<b>${n}</b>` : ''); $('bell').setAttribute('aria-label', n ? `${n} reminders` : 'Reminders, all clear');
  $('strk').innerHTML = tx(ic('lamp'), '<img src="/sea/pearl.webp" alt="" width="22" height="22">') + s; $('strk').setAttribute('aria-label', `${s} days of showing up`);
}
let lastDue = '', lastDay = today();
setInterval(() => { if (!ready) return; if (today() !== lastDay) { if (day === lastDay) day = clampY(today()); lastDay = today(); } const R = reminders(), k = R.map(r => r.k).join(); if (k !== lastDue) { const fresh = R.find(r => !lastDue.split(',').includes(r.k)); lastDue = k; if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) badges(); else render(); if (fresh && view !== 'today') toast(fresh.t); } }, 30000);

// ---------- microphone: Claude's own dictation, on whichever text field is in use ----------
let talk = null, micFor = null, micText = '', micOn = false; const MIC = document.createElement('button');
MIC.type = 'button'; MIC.id = 'mic'; MIC.hidden = true; MIC.innerHTML = ic('mic'); MIC.setAttribute('aria-label', 'Speak instead of typing');
const canTalk = el => !!el && !el.disabled && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && el.type === 'text'));
function placeMic() {
  const host = document.querySelector('dialog[open]') || document.body; if ($('toast') !== TOAST || TOAST.parentNode !== host) host.append(TOAST); if (!talk) return; if (MIC.parentNode !== host) host.append(MIC);
  const el = micOn ? $(micFor) : document.activeElement; if (!canTalk(el)) { MIC.hidden = true; return; }
  const r = el.getBoundingClientRect(); MIC.hidden = r.bottom < 60 || r.top > innerHeight; MIC.style.left = r.right - 46 + 'px'; MIC.style.top = (r.height > 64 ? r.bottom - 46 : r.top + r.height / 2 - 20) + 'px';
}
const TOAST = $('toast');
function hear(text, settle) { const el = $(micFor); if (!el) return; const join = micText ? text : text.trimStart(); el.value = micText + join; if (settle) micText = el.value; el.dispatchEvent(new Event('input', { bubbles: true })); }
MIC.addEventListener('pointerdown', e => e.preventDefault());
MIC.addEventListener('click', () => {
  if (micOn) { talk.stop(); return; } const el = document.activeElement; if (!canTalk(el) || !el.id) return;
  micFor = el.id; micText = el.value; if (micText && !/\s$/.test(micText)) micText += ' ';
  talk.start().catch(x => { const m = { not_granted: 'The microphone is off for this planner. You can keep typing.', unavailable: 'Dictation isn’t available here. You can keep typing.', rate_limited: 'Dictation is busy. Try again in a moment.', upstream_error: 'The microphone didn’t start. Try again.' }[x.code]; if (m) toast(m); if (/not_granted|unavailable/.test(x.code)) { talk = null; MIC.hidden = true; document.body.classList.remove('mic'); } });
});
document.addEventListener('input', e => { if (e.isTrusted && micOn && e.target.id === micFor) micText = e.target.value; }, true);
document.addEventListener('focusin', e => { if (micOn && canTalk(e.target) && e.target.id !== micFor) talk.stop(); placeMic(); }); document.addEventListener('focusout', () => setTimeout(placeMic, 0));
document.addEventListener('submit', () => { if (micOn) talk.stop(); }, true);
addEventListener('scroll', placeMic, { passive: true, capture: true }); addEventListener('resize', placeMic);
function setupMic() {
  (window.claude?.use ? window.claude.use('dictation').catch(() => null) : Promise.resolve(null)).then(d => { if (!d) return; talk = d; document.body.classList.add('mic'); d.onPartial(e => e.text && hear(e.text)); d.onFinal(e => hear(e.text, true)); d.onState(e => { micOn = e.state !== 'idle'; MIC.classList.toggle('on', micOn); MIC.setAttribute('aria-label', micOn ? 'Stop listening' : 'Speak instead of typing'); placeMic(); }); placeMic(); });
}
setupMic();
