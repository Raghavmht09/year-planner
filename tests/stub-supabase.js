// Behaves like the real rules in schema.sql, kept in localStorage so two people can share it
const L = () => JSON.parse(localStorage.getItem('db') || '{"docs":[],"pairs":[],"inv":{}}'), W = d => localStorage.setItem('db', JSON.stringify(d)), me = () => localStorage.getItem('as');
const res = (data, error = null) => Promise.resolve({ data, error });
export const createClient = () => ({
  from: t => ({
    select: () => t === 'pairs' ? { maybeSingle: () => res(L().pairs.find(p => p.owner === me()) || null) } : { order() { return this; }, range: (a, b) => { const d = L(), p = d.pairs.find(x => x.owner === me())?.partner; return res(d.docs.filter(x => x.owner === me() || (x.shared && x.owner === p)).slice(a, b + 1)); } },
    upsert: r => { const d = L(), i = d.docs.find(x => x.owner === r.owner && x.id === r.id); i ? i.data = r.data : d.docs.push({ ...r, shared: false }); W(d); return res(null); },
    update: v => { const f = {}; const q = { eq: (k, x) => { f[k] = x; return q; }, select: () => q, then: (a, b) => { const d = L(), r = d.docs.filter(x => x.owner === f.owner && x.id === f.id && (x.owner === me() || x.shared)); r.forEach(x => Object.assign(x, v)); W(d); return res(r).then(a, b); } }; return q; },
    delete: () => { const f = {}; const q = { eq: (k, x) => { f[k] = x; return q; }, then: (a, b) => { const d = L(); d.docs = d.docs.filter(x => !(x.owner === f.owner && x.id === f.id)); W(d); return res(null).then(a, b); } }; return q; }
  }),
  rpc: (n, a) => { const d = L(); if (n === 'make_invite') { d.inv.code1 = { o: me(), n: a.my_name }; W(d); return res('code1'); } if (n === 'accept_invite') { const i = d.inv[a.invite]; if (!i) return res(null, { message: 'This link has expired or was already used' }); delete d.inv[a.invite]; d.pairs.push({ owner: me(), partner: i.o, partner_name: i.n }, { owner: i.o, partner: me(), partner_name: a.my_name }); W(d); return res(i.n); } d.pairs = []; W(d); return res(null); },
  channel: () => ({ on() { return this; }, subscribe() { } }),
  storage: { from: () => ({ upload: (id, b) => { window.__ph = id; return res({}); }, createSignedUrls: ids => res(ids.map(() => ({ signedUrl: '/icon-192.png' }))) }) }
});
