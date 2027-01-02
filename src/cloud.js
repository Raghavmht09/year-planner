// Sign-in (Clerk), saving, photos and sharing (Supabase). The planner itself talks to this through window.claude.use(...).
import { Clerk } from '@clerk/clerk-js'; // the full build: /no-rhc leaves out Clerk's bot protection, and new people are then refused
import { createClient } from '@supabase/supabase-js';

const env = import.meta.env, KEY = env.VITE_CLERK_PUBLISHABLE_KEY, URL_ = env.VITE_SUPABASE_URL, ANON = env.VITE_SUPABASE_PUBLISHABLE_KEY;
const view = document.getElementById('view'), SH = 'shared_';
const page = (h, p, b = '') => { view.innerHTML = `<section class="gate"><div class="gatebox"><h1></h1><p class="say"></p>${b}</div></section>`; view.querySelector('h1').textContent = h; view.querySelector('.say').textContent = p; };

const GOOGLE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.100-.4-4.500H24v8.500h11.800a10.100 10.100 0 0 1-4.400 6.600v5.500h7.100c4.200-3.800 6.600-9.500 6.600-16.100z"/><path fill="#34A853" d="M24 46c5.900 0 10.900-2 14.600-5.400l-7.100-5.500a13.300 13.300 0 0 1-19.800-7H4.300v5.700A22 22 0 0 0 24 46z"/><path fill="#FBBC05" d="M11.700 28.100a13.200 13.200 0 0 1 0-8.300v-5.700H4.300a22 22 0 0 0 0 19.800z"/><path fill="#EA4335" d="M24 10.800c3.200 0 6.100 1.100 8.400 3.300l6.300-6.300A22 22 0 0 0 4.300 14.100l7.400 5.700A13.100 13.100 0 0 1 24 10.800z"/></svg>';
// The signed-out page: the mountain or the beach (front, in moontide.js) with the sign-in panel over it
function landing(join, problem, go) {
  document.body.classList.add('out'); const F0 = front();
  view.innerHTML = `<section class="front ${F0.cls}">${F0.art}<div class="tx"><b class="logo">My 2027</b><h1>${join ? 'You’ve been invited' : 'Your year, one good day at a time'}</h1><p>${join ? 'Two planners, side by side. You each choose what to share.' : 'Goals, habits and small steps, all in one calm place.'}</p></div>
    <div class="panel"><div class="st"><h2>${join ? 'Join the planner' : 'Welcome'}</h2><p class="soft">${join ? 'Sign in to open the shared planner.' : 'Sign in to open your planner.'}</p><p id="problem" role="alert"></p><button class="b google" id="signin">${GOOGLE}<span>Continue with Google</span></button><p class="small soft">New here? This sets up your planner too. It stays private unless you share a goal.</p><div class="views" role="group" aria-label="Choose a view">${[['', 'Mountain'], ['sea', 'Sea']].map(([k, n]) => `<button data-view="${k}" aria-pressed="${sea() === !!k}"><i class="${k || 'hill'}"></i>${n}</button>`).join('')}</div></div></div></section>`;
  const say = t => { document.getElementById('problem').textContent = t; }, b = document.getElementById('signin'); say(problem); F0.go();
  view.querySelectorAll('[data-view]').forEach(x => x.onclick = () => { if (sea() === !!x.dataset.view) return; wearLook(x.dataset.view); landing(join, '', go); view.querySelector(`[data-view="${x.dataset.view}"]`).focus(); });
  b.onclick = async () => { b.disabled = true; say(''); try { await go(); } catch (e) { console.error(e); b.disabled = false; say('Google didn’t open. Check your connection and try again.'); } };
}

async function boot() {
  const missing = [['VITE_CLERK_PUBLISHABLE_KEY', KEY], ['VITE_SUPABASE_URL', URL_], ['VITE_SUPABASE_PUBLISHABLE_KEY', ANON]].filter(x => !x[1]).map(x => x[0]);
  if (missing.length) return page('Almost there', `Add ${missing.join(', ')} to the project settings, then deploy again.`);
  if (/^sk_/.test(KEY) || /^sb_secret_/.test(ANON)) return page('Wrong key', 'A secret key was added where a publishable key belongs. Replace it, and roll the secret key, because it has been exposed.');
  const join = new URLSearchParams(location.search).get('join'); if (join) sessionStorage.setItem('join', join);
  const clerk = new Clerk(KEY); await clerk.load();
  const back = location.origin + '/' + (join ? '?join=' + encodeURIComponent(join) : ''); let problem = '';
  // Google returns here with ?sso=1. Clerk finishes the sign-in, or the sign-up for a new person, then opens the planner
  if (new URLSearchParams(location.search).has('sso')) {
    if (!clerk.isSignedIn) {
      page('One moment', 'Opening your planner…');
      let extra = ''; // a check only Clerk's own page can show, such as proving you're human
      try { await clerk.handleRedirectCallback({ signInUrl: back, signUpUrl: back, continueSignUpUrl: back, signInForceRedirectUrl: back, signUpForceRedirectUrl: back }, async to => { if (to !== back) extra = to; }); } catch (e) { console.error(e); problem = e.errors?.[0]?.longMessage || ''; }
      if (extra && !clerk.isSignedIn) { const u = new URL(extra, back); u.searchParams.set('redirect_url', back); return location.assign(clerk.buildUrlWithAuth(u.href)); }
    }
    if (clerk.isSignedIn) return location.replace(back);
    problem ||= clerk.client?.signUp?.verifications?.externalAccount?.error?.longMessage || clerk.client?.signIn?.firstFactorVerification?.error?.longMessage || 'That sign-in didn’t finish. Please try again.';
    history.replaceState(null, '', back);
  }
  if (!clerk.isSignedIn) {
    addEventListener('pageshow', e => e.persisted && location.reload()); // back from Google: start fresh
    return landing(join, problem, () => clerk.client.signIn.authenticateWithRedirect({ strategy: 'oauth_google', redirectUrl: location.origin + '/?sso=1' + (join ? '&join=' + encodeURIComponent(join) : ''), redirectUrlComplete: back }));
  }
  const uid = clerk.user.id, name = clerk.user.firstName || 'there';
  const sb = createClient(URL_, ANON, { accessToken: async () => (await clerk.session?.getToken()) ?? null });
  const must = ({ data, error }) => { if (error) throw Object.assign(new Error(error.message), { code: error.code || 'unavailable' }); return data; };
  let leaving = false; // Clerk clears the user before its sign-out request finishes; reloading then would cancel it
  clerk.addListener(({ user }) => { if (!leaving && (!user || user.id !== uid)) location.replace('/'); });

  // ---------- documents: yours by id, a partner's shared ones as shared_<id> ----------
  let meta = {}, partner = null, edits = 0, pull = null, again = false, tell = null, fail = null, first = true;
  const rows = async () => { const out = []; for (let i = 0; ; i += 1000) { const r = must(await sb.from('docs').select('owner,id,data,shared').order('owner').order('id').range(i, i + 999)); out.push(...r); if (r.length < 1000) return out; } };
  async function refresh() {
    if (pull) { again = true; return pull; }
    pull = (async () => {
      const at = edits;
      try {
        const [R, P] = await Promise.all([rows(), sb.from('pairs').select('partner,partner_name').maybeSingle().then(must)]);
        if (at !== edits) { again = true; return; } // something was saved meanwhile: read once more
        partner = P ? { id: P.partner, name: P.partner_name } : null; meta = {};
        const docs = R.map(r => { const id = r.owner === uid ? r.id : SH + r.id; meta[id] = { shared: r.shared, owner: r.owner, id: r.id }; return { id, data: () => r.data }; });
        first = false; tell?.({ docs, metadata: { fromCache: false } });
      } catch (e) { if (first) { console.error(e); fail?.(e); } }
    })();
    await pull; pull = null; if (again) { again = false; return refresh(); }
  }
  const key = path => path.replace(/^planner\//, '');
  const db = {
    doc: path => {
      const k = key(path), mine = !k.startsWith(SH);
      return {
        set: async data => { edits++; try { if (mine) must(await sb.from('docs').upsert({ owner: uid, id: k, data }, { onConflict: 'owner,id' })); else { const r = must(await sb.from('docs').update({ data }).eq('owner', meta[k]?.owner || partner?.id || '').eq('id', k.slice(SH.length)).select('id')); if (!r.length) throw new Error('This is no longer shared with you.'); } } finally { edits++; } },
        delete: async () => { if (!mine) return; edits++; try { must(await sb.from('docs').delete().eq('owner', uid).eq('id', k)); } finally { edits++; } }
      };
    },
    collection: () => ({ limit: () => ({ onSnapshot: (ok, no) => {
      tell = ok; fail = no; refresh(); let t; const soon = () => { clearTimeout(t); t = setTimeout(refresh, 600); };
      sb.channel('docs').on('postgres_changes', { event: '*', schema: 'public', table: 'docs' }, soon).subscribe();
      addEventListener('focus', soon); addEventListener('online', soon); document.addEventListener('visibilitychange', () => document.hidden || soon());
      return () => { tell = null; };
    } }) })
  };

  // ---------- photos: private files, opened with short-lived links ----------
  const urls = new Map(), wait = new Set(); let timer;
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  window.photoUrl = id => {
    const u = urls.get(id); if (u && u.until > Date.now()) return u.url;
    if (!wait.has(id) && !(u && u.bad > Date.now())) { wait.add(id); clearTimeout(timer); timer = setTimeout(async () => { const ids = [...wait]; wait.clear(); const { data } = await sb.storage.from('photos').createSignedUrls(ids, 43200); ids.forEach((x, i) => { const s = data?.[i]?.signedUrl; urls.set(x, s ? { url: s, until: Date.now() + 39600e3 } : { bad: Date.now() + 60e3 }); }); window.redraw?.(); }, 30); }
    return BLANK;
  };
  const assets = { upload: async blob => { const id = `${uid}/${crypto.randomUUID()}.jpg`; must(await sb.storage.from('photos').upload(id, blob, { contentType: blob.type })); return { id }; } };
  const downloads = { save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); } };

  // ---------- microphone: the browser's own speech recognition, where it exists ----------
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const dictation = Rec ? (() => {
    let r = null, part = () => { }, fin = () => { }, st = () => { };
    return { onPartial: f => part = f, onFinal: f => fin = f, onState: f => st = f, stop: async () => r?.stop(),
      start: () => new Promise((ok, no) => { r = new Rec(); r.lang = 'en-IN'; r.interimResults = true; r.continuous = true; r.onstart = () => { st({ state: 'listening' }); ok(); };
        r.onresult = e => { let live = ''; for (let i = e.resultIndex; i < e.results.length; i++) e.results[i].isFinal ? fin({ text: ' ' + e.results[i][0].transcript.trim() }) : live += e.results[i][0].transcript; if (live) part({ text: ' ' + live.trim() }); };
        r.onerror = e => no({ code: /not-allowed|service-not/.test(e.error) ? 'not_granted' : 'upstream_error' }); r.onend = () => st({ state: 'idle', reason: 'stopped' }); r.start(); }) };
  })() : null;

  window.cloud = {
    ours: /(liSetB|D02TBJ)$/.test(uid), // two accounts keep their own Trading and Seva pages. shortcut: these ids change if Clerk moves to a production instance
    name, email: clerk.user.primaryEmailAddress?.emailAddress || '', partner: () => partner, isShared: id => !!meta[id]?.shared, join: () => sessionStorage.getItem('join'),
    share: async (id, on) => { must(await sb.from('docs').update({ shared: on }).eq('owner', uid).eq('id', id)); await refresh(); },
    invite: async () => `${location.origin}/?join=${must(await sb.rpc('make_invite', { my_name: name }))}`,
    accept: async () => { const c = sessionStorage.getItem('join'); cloud.skipJoin(); const n = must(await sb.rpc('accept_invite', { invite: c, my_name: name })); await refresh(); return n; },
    skipJoin: () => { sessionStorage.removeItem('join'); history.replaceState(null, '', location.pathname + location.hash); },
    unlink: async () => { must(await sb.rpc('unlink_partner')); await refresh(); }, signOut: async () => { leaving = true; try { await clerk.signOut({ redirectUrl: '/' }); } finally { leaving = false; } }
  };
  window.cloudReady({ db, assets, downloads, dictation });
}
boot().catch(e => { console.error(e); page('That didn’t open', 'Check your connection and reload. If it keeps happening, check the keys in the project settings.', '<button class="b p" onclick="location.reload()">Reload</button>'); });
