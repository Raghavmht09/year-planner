// Helpers, saved data and calculations. Nothing here draws the page.
const $ = id => document.getElementById(id);
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dt = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const add = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
const mon = s => add(s, -((dt(s).getDay() + 6) % 7));
const days = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const fmt = (s, o) => dt(s).toLocaleDateString('en-GB', o);
const today = () => iso(new Date());
const uid = () => Math.random().toString(36).slice(2, 9);
const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const num = v => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };

// ---------- two looks share every screen: the mountain and the sea ----------
let skin0 = ''; try { skin0 = localStorage.getItem('skin') || ''; } catch { }
const sea = () => (S.profile ? S.profile.theme : skin0) === 'sea';
const tx = (mountain, shore) => sea() ? shore : mountain;
const ours = () => !!window.cloud?.ours; // everyone else sees Hobby and Helping others in place of Trading and Seva

// ---------- storage: one document per item, saved one write at a time ----------
const S = {};
let db = null, assets = null, dl = null, ready = false, failed = false;
const dirty = new Map(), busy = new Set();
const note = t => { $('note').textContent = t; };
const saved = t => { $('saved').textContent = t; };
async function flush(id) {
  if (!db || busy.has(id)) return;
  busy.add(id); saved('Saving');
  while (dirty.has(id)) {
    const v = dirty.get(id); dirty.delete(id);
    try { const r = db.doc('planner/' + id); await (v === null ? r.delete() : r.set(v)); }
    catch (e) {
      if (!dirty.has(id)) dirty.set(id, v);
      failed = true; saved('Not saved'); $('note').innerHTML = 'Your last change isn’t saved yet. <button class="b" data-a="retry">Try again</button>'; break;
    }
  }
  busy.delete(id);
  if (!dirty.size) { if (failed) { failed = false; note(''); } if (!busy.size) saved('Saved'); }
}
function put(id, doc, quiet) {
  if (!ready) return;
  if (doc === null) delete S[id]; else S[id] = doc;
  if (db) { dirty.set(id, doc === null ? null : clone(doc)); flush(id); }
  if (!quiet) render();
}
const all = k => Object.entries(S).filter(([, d]) => d.kind === k).map(([id, d]) => ({ id, ...d }));
const goals = () => all('goal').sort((a, b) => !!b.big - !!a.big || (a.o || 0) - (b.o || 0));
const habits = () => S.habits?.list || [];
const prof = () => S.profile || { kind: 'profile' };
// Default bodies for documents that don't exist until the first edit
function base(id) {
  if (S[id]) return clone(S[id]);
  const k = id.split('_')[0], r = id.slice(2);
  if (k === 'wk') return { kind: 'week', w: id.slice(3), three: [0, 1, 2].map(() => ({ t: '', done: false })), work: '', reset: false };
  if (k === 'wins') return { kind: 'wins', items: [] };
  if (id === 'people') return { kind: 'people', list: [] };
  if (id === 'inbox') return { kind: 'inbox', tasks: [] };
  if (id === 'seen') return { kind: 'seen', k: {} };
  if (k === 'd') return { kind: 'day', d: r, focus: '', fdone: false, tasks: [], h: {}, mood: 0, note: '', busy: false };
  if (k === 'm') return { kind: 'month', m: r, top: Array.from({ length: 5 }, () => ({ t: '', done: false })) };
  if (k === 'w') return { kind: 'wheel', q: r, a: {} };
  return id === 'profile' ? { kind: 'profile', want: {}, later: [] } : { kind: 'habits', list: [] };
}
function setPath(o, p, v) { const k = p.split('.'); let t = o; k.slice(0, -1).forEach(x => t = t[x] ??= {}); t[k.at(-1)] = v; }
const edit = (id, fn) => { const o = base(id); fn(o); put(id, o); };

// ---------- calculations ----------
const Y0 = '2027-01-01', Y1 = '2027-12-31', C0 = '2027-01-04';
const clampY = d => d < Y0 ? Y0 : d > Y1 ? Y1 : d;
const core = () => habits().filter(h => h.core);
const ticked = (d, h) => !!S['d_' + d]?.h?.[h];
const week = m => Array.from({ length: 7 }, (_, i) => add(m, i)).filter(d => d >= Y0 && d <= Y1);
function weekScore(m) {
  const w = week(m), c = core(); let got = 0, want = 0;
  c.forEach(h => { const t = Math.min(h.target, w.length); want += t; got += Math.min(t, w.filter(d => ticked(d, h.id)).length); });
  return { got, want, p: want ? Math.round(got / want * 100) : 0, any: w.some(d => c.some(h => ticked(d, h.id))) };
}
// A day is a climb (or a tide), and only the main habits, three at most, move it. On a low day any one of them fills it.
// Tasks, people and the other habits still count as showing up, and all is how many good things the day held. Rest days are never a failure.
const energy = d => S['d_' + d]?.energy || (S['d_' + d]?.busy ? 1 : 2);
function dayScore(d) {
  const D = S['d_' + d] || {}, C = core(), total = energy(d) === 1 ? 1 : Math.max(1, C.length), done = Math.min(total, C.filter(h => D.h?.[h.id]).length);
  const all = (D.focus && D.fdone ? 1 : 0) + (D.tasks || []).filter(t => t.done).length + Object.keys(D.h || {}).length + Object.keys(D.p || {}).length;
  return { done, total, p: Math.round(done / total * 100), all };
}
const cycleOf = d => { const n = days(C0, d); return n < 0 ? 0 : Math.min(5, 1 + Math.floor(n / 84)); };
const cycleLine = d => { const c = cycleOf(d); if (!c) return 'Warm-up days before your first 12 weeks'; if (c > 4) return 'December, time to enjoy what you built'; return `Cycle ${c}, week ${Math.floor((days(C0, d) % 84) / 7) + 1} of 12`; };
const gval = g => g.auto === 'reviews' ? all('review').length : g.auto === 'seva' ? all('seva').length : g.auto === 'books' ? all('book').filter(b => b.st === 'finished').length : g.ms ? g.ms.filter(x => x.done).length : num(g.value);
const gtar = g => g.ms ? Math.max(1, g.ms.length) : Math.max(.01, num(g.target) || 1);
const gp = g => Math.min(100, Math.round(gval(g) / gtar(g) * 100));
const gunit = g => g.ms ? 'milestones' : g.unit;
const nextStep = g => (g.steps || []).find(s => !s.done);
const curQ = d => Math.floor((+d.slice(5, 7) - 1) / 3) + 1;
const wid = () => `w_2027-Q${curQ(clampY(today()))}`;
const has = v => v !== null && v !== undefined;
const exact = (w, a) => (w?.a?.[a] || []).filter(has).length === 3;
const score = (w, a) => exact(w, a) ? 1 + w.a[a][0] + w.a[a][1] + w.a[a][2] : w?.est?.[a] ?? null;
