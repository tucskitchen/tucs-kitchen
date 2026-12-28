const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Remember the visitor's language choice (the EN/FR links are real pages: / and /fr/)
document.querySelectorAll<HTMLAnchorElement>('.lang a').forEach((a) =>
  a.addEventListener('click', () => { try { localStorage.setItem('tk-lang', a.dataset.lang || 'en'); } catch {} })
);

// Mobile menu
const menuBtn = $('menuBtn'), links = $('links');
menuBtn.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
});
links.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).tagName === 'A') { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
});

// Service tabs
const tabs = [...document.querySelectorAll<HTMLButtonElement>('#tabs .tab')];
const panels = tabs.map((t) => $(t.getAttribute('aria-controls')!));
function showTab(i: number, focus = false) {
  tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; });
  panels.forEach((p, j) => {
    p.hidden = i !== j;
    if (i === j && !reduced) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: 'ease' });
  });
  if (focus) tabs[i].focus();
}
tabs.forEach((t, i) => t.addEventListener('click', () => showTab(i)));
$('tabs').addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const cur = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
  showTab((cur + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length, true);
});

// "Ask about…" buttons preselect the matching service in the form
document.querySelectorAll<HTMLAnchorElement>('[data-service]').forEach((a) =>
  a.addEventListener('click', () => { $<HTMLSelectElement>('fService').selectedIndex = Number(a.dataset.service); })
);

// Gallery filter + see more / see less
const gallery = document.querySelector<HTMLElement>('.galsec')!, more = $<HTMLButtonElement>('more');
const items = [...document.querySelectorAll<HTMLElement>('#gal .pol')];
const cats = [...document.querySelectorAll<HTMLButtonElement>('#cats .cat')];
const tilt = [-1.2, 1, -0.6, 1.3];
let cat = 'all', expanded = false;
function renderGal(animate = true) {
  const list = items.filter((el) => cat === 'all' || el.dataset.cat === cat);
  const limit = expanded ? list.length : 8;
  items.forEach((el) => (el.hidden = true));
  list.slice(0, limit).forEach((el, i) => {
    el.hidden = false;
    el.style.transform = `rotate(${tilt[i % 4]}deg)`;
    if (animate && !reduced) el.animate([{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }], { duration: 600, delay: (i % 8) * 50, easing: 'ease', fill: 'backwards' });
  });
  more.hidden = list.length <= 8;
  more.classList.toggle('less', expanded);
  more.classList.toggle('dark', !expanded);
  more.textContent = expanded ? gallery.dataset.less! : gallery.dataset.more!;
}
cats.forEach((b) => b.addEventListener('click', () => {
  cat = b.dataset.k!; expanded = false;
  cats.forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
  renderGal();
}));
more.addEventListener('click', () => {
  expanded = !expanded; renderGal(expanded);
  if (!expanded) gallery.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
});
renderGal(false);

// FAQ: smooth open/close
$('faqList').addEventListener('click', (e) => {
  const s = (e.target as HTMLElement).closest('summary'); if (!s) return;
  e.preventDefault();
  const d = s.parentElement as HTMLDetailsElement & { _anim?: Animation | null; _closing?: boolean };
  const a = d.querySelector<HTMLElement>('.ans')!;
  if (reduced || !a.animate) { d.open = !d.open; return; }
  const closing = d._closing; if (d._anim) { d._anim.cancel(); d._anim = null; } d._closing = false;
  if (!d.open || closing) {
    d.open = true; const h = a.scrollHeight;
    d._anim = a.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 420, easing: 'ease' });
    d._anim.onfinish = () => { d._anim = null; };
  } else {
    const h = a.offsetHeight; d._closing = true;
    d._anim = a.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 340, easing: 'ease' });
    d._anim.onfinish = () => { d.open = false; d._closing = false; d._anim = null; };
  }
});

// Inquiry form → Web3Forms → tucskitchen@gmail.com (key set in src/config.ts)
const form = $<HTMLFormElement>('form');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = $('formMsg'), btn = $<HTMLButtonElement>('send'), d = form.dataset;
  msg.textContent = '';
  const fields = ['fService', 'fName', 'fEmail', 'fDate', 'fGuests', 'fDetails'].map((id) => $<HTMLInputElement>(id));
  const bad = fields.find((f) => !f.value.trim() || !f.checkValidity());
  if (bad) { msg.textContent = d.req!; bad.focus(); return; }
  btn.disabled = true; btn.textContent = d.sending!;
  try {
    if (d.key) {
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const res = await r.json().catch(() => ({}));
      if (!r.ok || !res.success) throw new Error(res.message || String(r.status));
    }
    $('thanks').hidden = false; form.reset();
    $('thanks').scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  } catch { msg.textContent = d.err!; }
  btn.disabled = false; btn.textContent = d.send!;
});

// Fade-in on scroll
const io = 'IntersectionObserver' in window
  ? new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io!.unobserve(x.target); } }), { threshold: 0.12 })
  : null;
document.querySelectorAll('.reveal').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));

// Footer copyright year stays current without a rebuild
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear())));

// Gallery lightbox: click a photo to view it large; close with ×, Esc or a click outside
{
  const lb = $('lb'), lbImg = $<HTMLImageElement>('lbImg'), lbCap = $('lbCap'), lbX = $<HTMLButtonElement>('lbX');
  let opener: HTMLElement | null = null;
  const largest = (img: HTMLImageElement) => {
    const c = (img.srcset || '').split(',').map((s) => s.trim().split(/\s+/)).filter((p) => p[0]);
    c.sort((a, b) => parseInt(b[1] || '0') - parseInt(a[1] || '0'));
    return c[0]?.[0] || img.currentSrc || img.src;
  };
  const open = (fig: HTMLElement) => {
    const img = fig.querySelector('img')!;
    opener = fig;
    lbImg.src = img.currentSrc || img.src; // show instantly, then swap in the sharpest size
    const big = largest(img);
    if (big && big !== lbImg.src) { const pre = new Image(); pre.onload = () => { if (opener === fig) lbImg.src = big; }; pre.src = big; }
    lbImg.alt = img.alt;
    lbCap.textContent = fig.querySelector('figcaption')?.textContent || '';
    const sb = innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.overflow = 'hidden';
    if (sb) document.body.style.paddingRight = sb + 'px';
    lb.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => lb.classList.add('open')));
    lbX.focus({ preventScroll: true });
  };
  const close = () => {
    if (lb.hidden || !lb.classList.contains('open')) return;
    lb.classList.remove('open');
    const done = () => {
      lb.hidden = true; lbImg.removeAttribute('src');
      document.documentElement.style.overflow = ''; document.body.style.paddingRight = '';
      opener?.focus({ preventScroll: true }); opener = null;
    };
    if (reduced) done(); else setTimeout(done, 420);
  };
  $('gal').addEventListener('click', (e) => { const f = (e.target as HTMLElement).closest<HTMLElement>('.pol'); if (f) open(f); });
  $('gal').addEventListener('keydown', (e) => {
    const f = (e.target as HTMLElement).closest<HTMLElement>('.pol');
    if (f && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(f); }
  });
  lbX.addEventListener('click', close);
  lb.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('.lb-fig img, .lb-fig figcaption')) close(); });
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { e.preventDefault(); lbX.focus(); } // keep focus inside while open
  });
}
