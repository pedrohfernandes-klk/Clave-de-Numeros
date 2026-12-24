/* CLAVE DE NÚMEROS · comportamento
   Todo o conteúdo editorial, a navegação e o sistema visual vivem no HTML.
   Este ficheiro trata apenas de interação. */
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Mapa do escritório (página de contactos). */
(() => {
  const holder = document.querySelector('[data-office-map]');
  if (!holder || holder.querySelector('iframe')) return;
  const query = encodeURIComponent('Rua Cidade de Ponta Delgada, Loja 136, 2870-261 Montijo');
  const frame = document.createElement('iframe');
  frame.title = holder.dataset.officeMapTitle || 'Mapa';
  frame.src = `https://www.google.com/maps?q=${query}&output=embed`;
  frame.loading = 'lazy';
  frame.referrerPolicy = 'no-referrer-when-downgrade';
  frame.allowFullscreen = true;
  holder.appendChild(frame);
})();

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
if (toggle && nav) {
  const english = document.documentElement.lang.startsWith('en'); const closedLabel = toggle.textContent;
  const setMenu = (open) => { nav.classList.toggle('open', open); toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? (english ? 'Close' : 'Fechar') : closedLabel; };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); } });
  document.addEventListener('click', (event) => { if (nav.classList.contains('open') && !nav.contains(event.target) && !toggle.contains(event.target)) setMenu(false); });
}

const reveals = document.querySelectorAll('.reveal,.tab-index');
if (!reduced && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); } }), { threshold: .12 });
  reveals.forEach((element) => io.observe(element));
} else reveals.forEach((element) => element.classList.add('in'));

const method = document.querySelector('.method');
if (method) {
  const progress = method.querySelector('.progress'); const phases = method.querySelectorAll('.phase');
  if (reduced) phases.forEach((phase) => phase.classList.add('active'));
  else if (progress) {
    const draw = () => { const rect = method.getBoundingClientRect(); const value = Math.min(1, Math.max(0, (window.innerHeight * .85 - rect.top) / (rect.height + window.innerHeight * .2))); progress.style.setProperty('--p', value.toFixed(3)); phases.forEach((phase, index) => phase.classList.toggle('active', value >= (index + .5) / phases.length)); };
    document.addEventListener('scroll', draw, { passive: true }); draw();
  }
}

const faqInput = document.querySelector('[data-faq-filter]');
if (faqInput) {
  const scope = faqInput.closest('.faq') || document; const items = [...scope.querySelectorAll('details')]; const empty = scope.querySelector('[data-faq-empty]'); const buttons = [...scope.querySelectorAll('[data-faq-category]')]; const norm = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  buttons.forEach((button) => { const key = button.dataset.faqCategory || 'todos'; if (key !== 'todos' && !items.some((item) => (item.dataset.category || '').split(' ').includes(key))) button.hidden = true; });
  let category = 'todos';
  const filter = () => { const query = norm(faqInput.value.trim()); let visible = 0; items.forEach((item) => { const categories = (item.dataset.category || '').split(' '); const show = (category === 'todos' || categories.includes(category)) && (!query || norm(item.textContent).includes(query)); item.style.display = show ? '' : 'none'; if (show) visible += 1; }); if (empty) empty.style.display = visible ? 'none' : 'block'; };
  faqInput.addEventListener('input', filter);
  buttons.forEach((button) => button.addEventListener('click', () => { category = button.dataset.faqCategory || 'todos'; buttons.forEach((item) => { const active = item === button; item.classList.toggle('active', active); item.setAttribute('aria-pressed', String(active)); }); filter(); }));
}

const carousel = document.querySelector('[data-testimonial-carousel]');
if (carousel) {
  const track = carousel.querySelector('.testimonial-track'); const originals = [...track.children].map((item) => item.cloneNode(true)); const prev = carousel.querySelector('[data-carousel-prev]'); const next = carousel.querySelector('[data-carousel-next]'); const status = carousel.querySelector('[data-carousel-current]'); const total = originals.length; let visible = 3; let index = 0; let moving = false; let timer; let resizeTimer;
  const count = () => window.innerWidth <= 760 ? 1 : window.innerWidth <= 980 ? 2 : 3; const step = () => { const slide = track.querySelector('.testimonial-slide'); return slide ? slide.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).gap) || 0) : 0; };
  const updateStatus = () => { if (!status) return; const first = ((index - visible) % total + total) % total; status.textContent = visible === 1 ? String(first + 1) : `${first + 1}–${((first + visible - 1) % total) + 1}`; };
  const position = (animate = true) => { track.style.transition = animate && !reduced ? '' : 'none'; track.style.transform = `translate3d(${-index * step()}px,0,0)`; updateStatus(); };
  const build = () => { visible = Math.min(count(), total); track.innerHTML = ''; [...originals.slice(-visible), ...originals, ...originals.slice(0, visible)].forEach((item) => track.appendChild(item.cloneNode(true))); index = visible; carousel.classList.toggle('is-static', total <= visible); requestAnimationFrame(() => position(false)); };
  const move = (direction) => { if (moving || total <= visible) return; moving = true; index += direction; position(true); }; const stop = () => { clearInterval(timer); timer = null; }; const start = () => { stop(); if (!reduced && total > visible) timer = setInterval(() => move(1), 6500); };
  track.addEventListener('transitionend', () => { if (index >= total + visible) { index = visible; position(false); } else if (index < visible) { index = total + visible - 1; position(false); } moving = false; });
  prev?.addEventListener('click', () => { move(-1); start(); }); next?.addEventListener('click', () => { move(1); start(); }); carousel.addEventListener('mouseenter', stop); carousel.addEventListener('mouseleave', start); carousel.addEventListener('focusin', stop); carousel.addEventListener('focusout', (event) => { if (!carousel.contains(event.relatedTarget)) start(); }); document.addEventListener('visibilitychange', () => document.hidden ? stop() : start()); window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { build(); start(); }, 180); }); build(); start();
}

const form = document.querySelector('[data-contact-form]');
if (form) {
  const ok = document.querySelector('[data-notice-ok]'); const error = document.querySelector('[data-notice-err]');
  form.addEventListener('submit', async (event) => { event.preventDefault(); ok?.classList.remove('ok'); error?.classList.remove('err'); try { const response = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } }); if (response.ok) { ok?.classList.add('ok'); form.reset(); ok?.focus(); } else { error?.classList.add('err'); error?.focus(); } } catch { error?.classList.add('err'); error?.focus(); } });
}

if (!reduced) {
  const bar = document.createElement('div'); bar.className = 'scroll-progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  const update = () => { const root = document.documentElement; const max = root.scrollHeight - root.clientHeight; bar.style.transform = `scaleX(${max > 0 ? root.scrollTop / max : 0})`; };
  document.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update); update();
}
/* Sombra discreta do cabeçalho ao rolar. */
const siteHeader = document.querySelector('.site-header');
if (siteHeader) {
  const shade = () => siteHeader.classList.toggle('is-scrolled', window.scrollY > 6);
  document.addEventListener('scroll', shade, { passive: true });
  shade();
}

/* Índice da página: assinala a secção que está a ser lida. */
const pageIndex = document.querySelector('[data-page-index]');
if (pageIndex) {
  const strip = pageIndex.querySelector('.page-index-links');
  const entries = [...strip.querySelectorAll('a')].map((link) => ({ link, target: document.getElementById(link.hash.slice(1)) })).filter((entry) => entry.target);
  let current = null;
  const mark = () => {
    const line = pageIndex.getBoundingClientRect().bottom + window.innerHeight * .22; let active = null;
    entries.forEach((entry) => { if (entry.target.getBoundingClientRect().top <= line) active = entry; });
    if (active === current) return;
    current?.link.removeAttribute('aria-current'); current = active;
    if (!current) { strip.scrollTo({ left: 0, behavior: reduced ? 'auto' : 'smooth' }); return; }
    current.link.setAttribute('aria-current', 'location');
    strip.scrollTo({ left: current.link.offsetLeft - (strip.clientWidth - current.link.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
  };
  document.addEventListener('scroll', mark, { passive: true }); window.addEventListener('resize', mark); mark();
}

/* Voltar ao topo e botão de contacto do telemóvel. */
(() => {
  const english = document.documentElement.lang.startsWith('en');
  const top = document.createElement('a'); top.className = 'to-top'; top.href = '#'; top.textContent = '↑'; top.setAttribute('aria-label', english ? 'Back to top' : 'Voltar ao topo');
  document.body.appendChild(top);
  const cta = document.querySelector('.mobile-cta'); const hero = document.querySelector('.hero,.page-hero'); const closing = document.querySelector('.closing');
  const update = () => {
    top.classList.toggle('is-on', window.scrollY > window.innerHeight * 1.2);
    if (cta && hero) cta.classList.toggle('is-off', hero.getBoundingClientRect().bottom > window.innerHeight * .5 || Boolean(closing && closing.getBoundingClientRect().top < window.innerHeight * .8));
  };
  document.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update); update();
})();

/* Números-chave: contagem breve quando entram no ecrã. O valor final já está no HTML. */
if (!reduced && 'IntersectionObserver' in window) {
  const counter = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    counter.unobserve(entry.target);
    const node = entry.target; const finalText = node.textContent; const end = Number(finalText); const from = end > 1000 ? end - 25 : 0; const begin = performance.now();
    const tick = (now) => { const p = Math.min(1, (now - begin) / 900); node.textContent = p < 1 ? String(Math.round(from + (end - from) * (1 - (1 - p) ** 3))) : finalText; if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: .6 });
  document.querySelectorAll('.stat-strip .stat b').forEach((node) => { if (/^\d+$/.test(node.textContent)) counter.observe(node); });
}

/* Realce que acompanha o ponteiro nos cartões. */
if (!reduced && window.matchMedia('(hover: hover)').matches) {
  document.addEventListener('pointermove', (event) => {
    const card = event.target instanceof Element ? event.target.closest('.service-card,.reason,.post-card') : null;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${Math.round(event.clientX - rect.left)}px`);
    card.style.setProperty('--my', `${Math.round(event.clientY - rect.top)}px`);
  }, { passive: true });
}

/* Páginas internas carregadas com antecedência quando o visitante aponta para a ligação. */
if (typeof HTMLScriptElement.supports === 'function' && HTMLScriptElement.supports('speculationrules')) {
  const rules = document.createElement('script');
  rules.type = 'speculationrules';
  rules.textContent = JSON.stringify({ prefetch: [{ where: { href_matches: '/*' }, eagerness: 'moderate' }] });
  document.head.appendChild(rules);
}
