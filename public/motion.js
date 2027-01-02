// How things move, in both looks. Timings, the sheet drag and the text swap come from transitions.dev
// (see THIRD_PARTY.md). One curve, short times, exits quicker than entrances, nothing bounces.
(() => {
const EASE = 'cubic-bezier(.22,1,.36,1)', box = $('dlg'), phone = () => innerWidth <= 700;
let from = null, going = 0, shown = '';

// ---------- a goal grows out of its card, and goes back into it ----------
const cardOf = g => [...$('view').querySelectorAll(`[data-k=goal][data-g="${CSS.escape(g)}"]`)].map(e => e.querySelector('.pic,.pl,.shp,img,svg') || e);
const inView = e => { const r = e?.getBoundingClientRect?.(); return r && r.width > 20 && r.bottom > 40 && r.top < innerHeight - 20 && r.right > 0 && r.left < innerWidth ? r : null; };
let fresh = ''; document.addEventListener('click', e => { const h = e.target.closest('[data-a=habit][aria-pressed=false]'); if (h) fresh = h.id; const b = e.target.closest('[data-k=goal],[data-a=slide]'); from = b && !box.contains(b) ? inView([...b.querySelectorAll('.pic,.pl,.shp')].find(inView) || (b.closest('.goal') || b.parentElement).querySelector('.pic,.shp') || b) : null; }, true);
// The pop-up is moved and clipped so that its own picture sits exactly on the card
function onCard(r) {
  const p = box.querySelector('.pic'); if (!p || !r) return null; const D = box.getBoundingClientRect(), q = p.getBoundingClientRect(); if (q.width < 40) return null;
  const s = Math.max(r.width / q.width, r.height / q.height), w = r.width / s, h = r.height / s, l = q.left - D.left + (q.width - w) / 2, t = q.top - D.top + (q.height - h) / 2;
  const dx = r.left + r.width / 2 - (D.left + l + w / 2), dy = r.top + r.height / 2 - (D.top + t + h / 2), cx = l + w / 2, cy = t + h / 2;
  return { transformOrigin: `${cx}px ${cy}px`, transform: `translate(${dx}px,${dy}px) scale(${s})`, clipPath: `inset(${t}px ${D.width - l - w}px ${D.height - t - h}px ${l}px round ${14 / s}px)` };
}
const play = (k, ms, ease = EASE) => box.animate(k, { duration: ms, easing: ease, fill: 'both' });
function enter() {
  going++; box.getAnimations().forEach(a => a.cancel()); box.classList.remove('bye'); if (calm()) return;
  const c = dlg?.k === 'goal' && from && onCard(from), r = getComputedStyle(box).borderRadius;
  const a = c ? play([c, { transformOrigin: c.transformOrigin, transform: 'none', clipPath: `inset(0 0 0 0 round ${r})` }], 460) : phone() ? play([{ transform: 'translateY(100%)' }, { transform: 'none' }], 400) : play([{ transform: 'scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], 250);
  if (c) box.querySelectorAll('.in > :not(:has(.pic)):not(.pic), .gd > :not(:has(.pic)):not(.pic)').forEach(e => e.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 120, easing: EASE, fill: 'backwards' }));
  a.onfinish = () => a.cancel();
}
const shut = HTMLDialogElement.prototype.close;
box.close = () => {
  const n = ++going, end = () => { if (n !== going || dlg) return; shut.call(box); box.classList.remove('bye'); box.style.transform = ''; box.getAnimations().forEach(a => a.cancel()); };
  if (calm() || document.body.classList.contains('out')) return end();
  const now = getComputedStyle(box).transform, home = shown.startsWith('goal:') && cardOf(shown.slice(5)).find(inView); box.style.transform = ''; box.scrollTop = 0; box.classList.add('bye');
  const c = home && onCard(inView(home)), a = c ? play([{ transformOrigin: c.transformOrigin, transform: now, clipPath: 'inset(0 0 0 0 round 20px)', opacity: 1 }, { ...c, opacity: 1, offset: .86 }, { ...c, opacity: 0 }], 320) : phone() ? play([{ transform: now }, { transform: 'translateY(100%)' }], 250) : play([{ transform: now, opacity: 1 }, { transform: 'scale(.96)', opacity: 0 }], 150);
  a.onfinish = end; setTimeout(end, 500);
};
box.addEventListener('cancel', e => { e.preventDefault(); A.close(); });

// ---------- on a phone, a pop-up is a sheet that follows the finger ----------
let drag = null;
box.addEventListener('touchstart', e => { drag = !phone() || e.touches.length > 1 || e.target.closest('input,textarea,select') ? null : { y: e.touches[0].clientY, x: e.touches[0].clientX, t: performance.now(), d: 0, on: false }; }, { passive: true });
box.addEventListener('touchmove', e => {
  if (!drag) return; const d = e.touches[0].clientY - drag.y, x = Math.abs(e.touches[0].clientX - drag.x);
  if (!drag.on) { if (Math.abs(d) < 8 && x < 8) return; if (d < 0 || x > d || box.scrollTop > 0) return drag = null; drag.on = true; box.getAnimations().forEach(a => a.cancel()); }
  e.preventDefault(); drag.d = Math.max(0, d); box.style.transform = `translateY(${drag.d}px)`;
}, { passive: false });
const drop = () => { if (!drag?.on) return drag = null; const v = drag.d / Math.max(1, performance.now() - drag.t), go = drag.d > box.offsetHeight * .3 || (v > .6 && drag.d > 40), at = box.style.transform; drag = null; if (go) return A.close(); box.style.transform = ''; play([{ transform: at }, { transform: 'none' }], 400).onfinish = e => e.target.cancel(); };
box.addEventListener('touchend', drop); box.addEventListener('touchcancel', drop);

// ---------- moving between places, and words that change ----------
const order = TABS.flatMap(t => t[2]), R0 = render; let was = '', wasLine = '', wasMore = false, wasStreak = null;
render = () => {
  const open = box.open && !box.classList.contains('bye'), before = $('view').querySelector('.seal p')?.textContent; R0(); if (!ready) return;
  const id = dlg ? dlg.k + ':' + (dlg.g || '') : ''; if (dlg) { shown = id; if (!open) enter(); }
  if (calm()) { was = view; return; }
  if (was && was !== view) { const d = order.indexOf(view) < order.indexOf(was) ? -1 : 1, b = phone() ? 0 : 3; $('view').animate([{ opacity: 0, transform: `translateX(${8 * d}px)`, filter: `blur(${b}px)` }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 250, easing: EASE }); } was = view;
  if (fresh) { $(fresh)?.querySelector(':scope > i')?.classList.add('new'); fresh = ''; }
  const line = $('view').querySelector('.seal p'); if (line && before && line.textContent !== before) { const g = line.cloneNode(true); g.textContent = before; g.setAttribute('aria-hidden', 'true'); g.className = 'ghost'; line.after(g); const o = { duration: 150, easing: 'ease-in-out', fill: 'both' }; g.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-4px)', filter: 'blur(2px)' }], o).onfinish = () => g.remove(); line.animate([{ opacity: 0, transform: 'translateY(4px)', filter: 'blur(2px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { ...o, duration: 250, delay: 130 }); }
  const m = $('view').querySelector('.more'), on = m?.getAttribute('aria-expanded') === 'true'; if (on && !wasMore) { let e = m, i = 0; while ((e = e.nextElementSibling) && i < 5) e.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: 40 * i++, easing: EASE, fill: 'backwards' }); } wasMore = on;
};
const B0 = badges; badges = () => { B0(); const n = streak().n, t = [...$('strk').childNodes].find(c => c.nodeType === 3); if (wasStreak !== null && n !== wasStreak && t && !calm()) { const s = document.createElement('span'); s.textContent = t.textContent; s.style.display = 'inline-block'; t.replaceWith(s); s.animate([{ opacity: 0, transform: `translateY(${n > wasStreak ? .3 : -.3}em)`, filter: 'blur(1px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 455, easing: EASE }); } wasStreak = n; };

// ---------- shells sit in real light: their shadows lean away from wherever you point ----------
let lit = 0; addEventListener('pointermove', e => { if (!sea() || e.pointerType === 'touch' || lit || calm()) return; lit = requestAnimationFrame(() => { lit = 0; const s = $('view').style; s.setProperty('--lx', ((.5 - e.clientX / innerWidth) * 12).toFixed(1) + 'px'); s.setProperty('--ly', (8 - e.clientY / innerHeight * 6).toFixed(1) + 'px'); }); }, { passive: true });
})();
