// First visit, account, backup and sharing.
window.redraw = () => render();
P.share = 'M8 12a3 3 0 1 0 .01 0M17 4a2.500 2.500 0 1 0 .01 0M17 15a2.500 2.500 0 1 0 .01 0M10.500 11l4.500-3M10.500 14.500l4.500 2';
Object.assign(P, { out: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9', down: 'M12 4v11M7 10l5 5 5-5M5 20h14', up: 'M12 15V4M7 9l5-5 5 5M5 20h14', copy: 'M9 9h11v11H9zM15 9V4H4v11h5', unlink: 'M10 6l2-2a4 4 0 0 1 6 6l-2 2M14 18l-2 2a4 4 0 0 1-6-6l2-2M4 4l16 16' });
const START = { profile: { kind: 'profile', motto: '', want: {}, later: [] }, people: { kind: 'people', list: [] }, habits: { kind: 'habits', list: [['steps', 'Steps goal', 7, 'A 15-minute walk', 1], ['workout', 'Workout', 3, '10 minutes at home', 1], ['learn', 'Reading or learning', 5, 'Two pages', 1], ['sleep', '7 to 8 hours of sleep', 7, 'Lights out 30 minutes earlier'], ['medit', 'Meditation', 7, 'Ten slow breaths'], ['eat', 'Ate well', 6, 'One balanced meal']].map(([id, n, target, small, c]) => ({ id, n, target, small, core: !!c })) } };
let waking = false;
function welcome() {
  document.body.classList.add('out'); if ($('dlg').open) $('dlg').close(); dress();
  $('view').innerHTML = `<section class="gate"><div class="gatebox"><h1>Welcome, ${E(cloud.name)}</h1><p class="say">${waking ? 'Setting things up…' : 'Choose a look to begin. Setting up takes about a minute.'}</p>${waking ? '' : `${skinPick()}<button class="b p" data-a="fresh">Start my planner</button><label class="b q">I have a backup to bring in<input type="file" accept="application/json,.json" id="restore"></label>`}</div></section>`;
}
const ok1 = (id, o) => /^[\w~-]{1,120}$/.test(id) && !isTheirs(id) && o && typeof o === 'object' && !Array.isArray(o) && /^(day|month|week|wheel|goal|habits|profile|people|inbox|seen|wins|rem|money|seva|hobby|review|learn|book|wear|look)$/.test(o.kind);
async function restore(file) {
  let d; try { d = JSON.parse(await file.text()); } catch { return toast('That file isn’t a planner backup.'); }
  const L = Object.entries(d || {}).filter(([id, o]) => ok1(id, o)); if (!L.length) return toast('That file isn’t a planner backup.');
  // Photos from another place can't be opened here, so those goals go back to their drawings
  const mine = x => typeof x === 'string' && x.includes('/') && Object.values(S).some(o => JSON.stringify(o).includes(x)); let lost = 0;
  L.forEach(([id, o]) => { if (o.photos) o.photos = o.photos.map(p => p && !mine(p) ? (lost++, null) : p); if (o.img && !mine(o.img)) { lost++; o.img = ''; } put(id, o, true); });
  if (!S.profile) put('profile', { ...clone(START.profile), theme: skin0 }, true); dlg = null; document.body.classList.remove('out'); render();
  toast(`${L.length} entries brought in${lost ? `. ${lost} ${lost === 1 ? 'photo needs' : 'photos need'} adding again` : ''}`);
}
const shareRow = id => { const p = cloud.partner(); if (isTheirs(id)) return `<p class="soft"><span class="badge">Shared by ${E(p?.name || 'your partner')}</span> You can both tick and edit this.</p>`; if (!p) return ''; const on = cloud.isShared(id); return `<div class="row sp" style="border-top:1px solid var(--line);padding-top:16px"><span><b>${on ? `Shared with ${E(p.name)}` : 'Only you can see this'}</b><br><span class="small soft">${on ? 'They can read, tick and edit it, including the letter and steps.' : 'Sharing shows the letter, steps, numbers and photos.'}</span></span><button class="b" data-a="share" data-i="${id}" data-n="${on ? '' : 1}">${on ? 'Stop sharing' : `Share with ${E(p.name)}`}</button></div>`; };
SM.push('account', 'join');
let link = '', sure = false;
Object.assign(D, {
  account: () => {
    const p = cloud.partner(), n = Object.keys(S).filter(id => cloud.isShared(id) && !isTheirs(id)).length, line = (t, s, b) => `<div class="acts"><span><b>${t}</b><br><span class="small soft">${s}</span></span>${b}</div>`;
    return `<div class="acts who"><i>${E(ini(cloud.name))}</i><span><h2>${E(cloud.name)}</h2><span class="small soft">${E(cloud.email)}</span></span>${ib('out', 'Sign out', 'data-a="signout"')}${ib('x', 'Close', 'data-a="close" autofocus')}</div>
    <section class="st s"><b>My look</b>${skinPick()}</section>
    <section class="st s"><b>Sound</b><div class="seg snds" role="group" aria-label="Choose a sound">${Sound.chips()}</div></section>
    <section>${p ? line(`Linked with ${E(p.name)}`, `${n ? `You share ${n} ${n === 1 ? 'goal' : 'goals'}.` : 'Nothing is shared yet. Open a goal and choose Share.'} Days, mood, habits, wins and ${ours() ? 'trading' : 'hobbies'} are never shared.`, sure ? '' : ib('unlink', `Unlink ${E(p.name)}`, 'data-a="unlink"')) + (sure ? '<button class="b" data-a="unlink">Tap again to stop sharing everything</button>' : '')
      : link ? `<div class="acts"><label>Send this link, it works once within 7 days<input id="ilink" readonly value="${E(link)}"></label>${ib('copy', 'Copy link', 'data-a="copylink"')}</div>`
      : line('Invite your partner', 'They get their own planner and see only the goals you choose.', ib('share', 'Create an invite link', 'data-a="invite"'))}
    ${line('Backup', `${prof().backup ? 'Last saved ' + fmt(prof().backup, { day: 'numeric', month: 'long' }) : 'Not saved yet'}. Photos aren’t included.`, `${ib('down', 'Save a backup', 'data-a="backup"')}<label class="i" title="Restore a backup">${ic('up')}<input type="file" accept="application/json,.json" id="restore" aria-label="Restore a backup"></label>`)}</section>`; },
  join: () => `<div class="row sp"><h2>Link your planners?</h2>${ib('x', 'Not now', 'data-a="nojoin"')}</div><p>Someone invited you to link planners. You’ll each see only the goals the other chooses to share. Your days, mood and notes stay private.</p><button class="b p" data-a="join">Link our planners</button>`
});
const tryit = async (fn, bad) => { try { await fn(); } catch (e) { console.error(e); toast(bad || e.message); } render(); };
Object.assign(A, {
  fresh: () => { waking = true; Object.entries(START).forEach(([k, v]) => put(k, k === 'profile' ? { ...clone(v), theme: skin0, setup: 1 } : clone(v), true)); waking = false; document.body.classList.remove('out'); greet(); render(); },
  invite: () => tryit(async () => { link = await cloud.invite(); }, 'The link wasn’t created. Try again.'), copylink: async () => { try { await navigator.clipboard.writeText(link); toast('Link copied'); } catch { $('ilink').select(); } },
  unlink: () => { if (!sure) { sure = true; return render(); } sure = false; tryit(() => cloud.unlink(), 'That didn’t work. Try again.'); }, join: () => { dlg = null; tryit(async () => toast(`You’re linked with ${await cloud.accept()}`)); }, nojoin: () => { cloud.skipJoin(); dlg = null; render(); },
  share: d => tryit(async () => { await cloud.share(d.i, !!d.n); toast(d.n ? `Shared with ${cloud.partner()?.name}` : 'No longer shared'); }, 'That wasn’t changed. Try again.'), signout: () => cloud.signOut()
});
function greet() { $('acct').innerHTML = `<i>${E(ini(cloud.name))}</i>`; wantSetup(); if (!su && cloud.join() && !cloud.partner() && S.profile) dlg = { k: 'join' }; }
document.addEventListener('change', e => { if (e.target.id === 'restore' && e.target.files[0]) restore(e.target.files[0]); });
window.cloudGate.then(() => { const t = setInterval(() => { if (!ready) return; clearInterval(t); greet(); render(); }, 60); });
start();
