const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Remember the visitor's language choice (the EN/FR links are real pages: / and /fr/)
document.querySelectorAll<HTMLAnchorElement>('.lang a, .mlang a').forEach((a) =>
  a.addEventListener('click', () => { try { localStorage.setItem('tk-lang', a.dataset.lang || 'en'); } catch {} })
);

// Mobile menu (≤860px): full-screen panel with numbered links and the EN/FR switch
{
  const btn = $<HTMLButtonElement>('menuBtn'), nav = $('mnav'), header = document.querySelector('header')!;
  let open = false;
  const set = (v: boolean) => {
    if (v === open) return;
    open = v;
    btn.setAttribute('aria-expanded', String(v));
    document.body.classList.toggle('menu-open', v);
    if (v) {
      nav.style.setProperty('--mtop', header.getBoundingClientRect().bottom + 'px');
      nav.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => nav.classList.add('show')));
    } else {
      nav.classList.remove('show');
      setTimeout(() => { if (!open) nav.hidden = true; }, reduced ? 0 : 320);
    }
  };
  btn.addEventListener('click', () => set(!open));
  nav.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { set(false); btn.focus(); } });
  matchMedia('(min-width: 861px)').addEventListener('change', (m) => { if (m.matches) set(false); });
}

// Fade-in on scroll
const io = 'IntersectionObserver' in window
  ? new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io!.unobserve(x.target); } }), { threshold: 0.12 })
  : null;
document.querySelectorAll('.reveal').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));

// Footer copyright year stays current without a rebuild
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear())));

// Cookie consent (Québec Law 25): everything but essential is OFF until the visitor says yes.
// Defaults are set to "denied" in <head> before Google Tag Manager loads (see Base.astro).
{
  type Choice = { v: 1; a: boolean; m: boolean; t: string };
  const KEY = 'tk_consent';
  const w = window as any;
  const ck = $('ck'), ckp = $('ckp'), an = $<HTMLButtonElement>('ckAn'), mk = $<HTMLButtonElement>('ckMk');
  const read = (): Choice | null => { try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); return c && c.v === 1 ? c : null; } catch { return null; } };
  let saved = read();
  let opener: HTMLElement | null = null;

  const fadeIn = (el: HTMLElement) => { el.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show'))); };
  const fadeOut = (el: HTMLElement, then?: () => void) => {
    el.classList.remove('show');
    const done = () => { el.hidden = true; then?.(); };
    reduced ? done() : setTimeout(done, 420);
  };
  const setSw = (b: HTMLButtonElement, on: boolean) => b.setAttribute('aria-checked', String(on));
  const isOn = (b: HTMLButtonElement) => b.getAttribute('aria-checked') === 'true';

  // Remove cookies set earlier by Google Analytics / Ads / Meta when that consent is withdrawn
  const clearCookies = (prefixes: string[]) => {
    const host = location.hostname, root = host.split('.').slice(-2).join('.');
    document.cookie.split(';').map((c) => c.trim().split('=')[0]).filter((n) => prefixes.some((p) => n.startsWith(p))).forEach((n) => {
      for (const d of ['', host, '.' + host, '.' + root]) document.cookie = `${n}=; Max-Age=0; path=/${d ? '; domain=' + d : ''}`;
    });
  };

  const apply = (a: boolean, m: boolean) => {
    w.dataLayer = w.dataLayer || [];
    w.gtag = w.gtag || function () { w.dataLayer.push(arguments); };
    const g = (on: boolean) => (on ? 'granted' : 'denied');
    w.gtag('consent', 'update', { analytics_storage: g(a), ad_storage: g(m), ad_user_data: g(m), ad_personalization: g(m) });
    w.dataLayer.push({ event: 'cookie_consent_update', consent_analytics: a, consent_marketing: m });
    if (!a) clearCookies(['_ga', '_gid', '_gat']);
    if (!m) clearCookies(['_fbp', '_fbc', '_gcl']);
  };
  const choose = (a: boolean, m: boolean) => {
    saved = { v: 1, a, m, t: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {}
    apply(a, m);
    if (!ck.hidden) fadeOut(ck);
    if (!ckp.hidden) closePrefs(false);
  };

  const openPrefs = (from?: HTMLElement | null) => {
    opener = from || null;
    setSw(an, !!saved?.a); setSw(mk, !!saved?.m);
    document.documentElement.style.overflow = 'hidden';
    fadeIn(ckp);
    ckp.querySelector<HTMLElement>('.ckp-x')!.focus({ preventScroll: true });
  };
  function closePrefs(backToBanner = true) {
    fadeOut(ckp, () => {
      document.documentElement.style.overflow = '';
      if (backToBanner && !saved) ck.querySelector<HTMLElement>('[data-ck="custom"]')!.focus({ preventScroll: true });
      else opener?.focus({ preventScroll: true });
    });
  }

  document.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-ck], [data-cookie-settings]');
    if (!el) { if (e.target === ckp) closePrefs(); return; }
    if (el.hasAttribute('data-cookie-settings')) { e.preventDefault(); openPrefs(el); return; }
    const k = el.dataset.ck;
    if (k === 'accept') choose(true, true);
    else if (k === 'reject') choose(false, false);
    else if (k === 'save') choose(isOn(an), isOn(mk));
    else if (k === 'custom') openPrefs(el);
    else if (k === 'close') closePrefs();
  });
  [an, mk].forEach((b) => b.addEventListener('click', () => setSw(b, !isOn(b))));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !ckp.hidden) closePrefs(); });

  if (!saved) setTimeout(() => fadeIn(ck), 600);
}
