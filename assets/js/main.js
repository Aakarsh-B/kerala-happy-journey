(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header state + floating CTA */
  const header = $('.site-header');
  const floatCta = $('.float-cta');
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('scrolled', y > 40);
    floatCta.classList.toggle('show', y > innerHeight * 0.9 && !isNear('#plan'));
  };
  const isNear = (sel) => {
    const r = $(sel).getBoundingClientRect();
    return r.top < innerHeight && r.bottom > 0;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  const toggle = $('.menu-toggle');
  const menu = $('#mobile-menu');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
  };
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* Hero slideshow */
  const slides = $$('.hero-slide');
  const dots = $$('.hero-dots button');
  let cur = 0, timer;
  const show = (i) => {
    slides[cur].classList.remove('is-active'); dots[cur].classList.remove('is-active');
    cur = (i + slides.length) % slides.length;
    slides[cur].classList.add('is-active'); dots[cur].classList.add('is-active');
  };
  const auto = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => show(cur + 1), 6500); };
  dots.forEach((d, i) => d.addEventListener('click', () => { show(i); auto(); }));
  auto();

  /* Quick planner -> prefill enquiry */
  const prefill = (data) => {
    if (data.type) $('#f-type').value = data.type;
    if (data.people) $('#f-people').value = data.people;
    if (data.days) $('#f-days').value = data.days;
  };
  $('#quick-planner').addEventListener('submit', (e) => {
    e.preventDefault();
    prefill(Object.fromEntries(new FormData(e.target)));
    $('#plan').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(() => $('#enquiry input[name=name]').focus({ preventScroll: true }), 700);
  });
  $$('[data-type]').forEach(b => b.addEventListener('click', () => prefill({ type: b.dataset.type })));

  /* Destination filters */
  const cards = $$('.dest-card');
  const rail = $('#dest-rail');
  $$('.chip').forEach(chip => chip.addEventListener('click', () => {
    $$('.chip').forEach(c => c.classList.toggle('is-active', c === chip));
    const f = chip.dataset.filter;
    cards.forEach(c => c.classList.toggle('is-hidden', f !== 'all' && !c.dataset.tags.includes(f)));
    rail.scrollTo({ left: 0, behavior: 'smooth' });
  }));

  /* Rail arrows + drag to scroll */
  $$('.rail-btn').forEach(b => b.addEventListener('click', () => {
    const card = cards.find(c => !c.classList.contains('is-hidden'));
    const step = card ? card.getBoundingClientRect().width + 18 : 300;
    rail.scrollBy({ left: step * Number(b.dataset.dir), behavior: 'smooth' });
  }));
  let down = false, startX = 0, startL = 0, moved = false;
  rail.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') return;
    down = true; moved = false; startX = e.clientX; startL = rail.scrollLeft;
  });
  addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 4) { moved = true; rail.classList.add('dragging'); }
    rail.scrollLeft = startL - dx;
  });
  addEventListener('pointerup', () => { down = false; rail.classList.remove('dragging'); });

  /* Package tabs */
  const tabs = $$('[role=tab]');
  const activate = (tab) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => activate(t));
    t.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!k) return;
      const next = tabs[(i + k + tabs.length) % tabs.length];
      next.focus(); activate(next);
    });
  });

  /* Reveal on scroll */
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  } else {
    $$('.reveal').forEach(el => el.classList.add('in'));
  }

  /* Gentle parallax on the quote image */
  const qbg = $('.quote-bg');
  if (qbg && !reduce) {
    const par = () => {
      const r = qbg.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      qbg.style.transform = `translateY(${p * -60}px)`;
    };
    addEventListener('scroll', par, { passive: true }); par();
  }

  /* Enquiry form (staging: no backend yet) */
  const form = $('#enquiry');
  const note = $('.form-note', form);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const req = $$('[required]', form);
    let ok = true;
    req.forEach(f => { const bad = !f.value.trim(); f.classList.toggle('invalid', bad); if (bad) ok = false; });
    if (!ok) { note.className = 'form-note err'; note.textContent = 'Please add your name and phone number.'; return; }
    note.className = 'form-note ok';
    note.textContent = 'Thank you! We’ll be in touch shortly to start planning. (Preview only: this form isn’t connected yet.)';
    form.reset();
  });
})();
