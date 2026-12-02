/* =========================================================
   SHARDUL RAMTIRTHKAR — interactions & scroll choreography
   GSAP + ScrollTrigger + Lenis (smooth scroll)
   ========================================================= */
(() => {
  const root = document.documentElement;
  const body = document.body;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let lenis = null;

  $('#year').textContent = new Date().getFullYear();

  /* ---------- Split statement into words ---------- */
  $$('[data-reveal-words]').forEach((el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
  });

  /* ---------- Fit "RAMTIRTHKAR" to the exact width of "SHARDUL" ---------- */
  const fitName = () => {
    const l1 = $('.hero__line1'), l2 = $('.hero__line2');
    if (!l1 || !l2) return;
    l2.style.fontSize = '';
    const fs = parseFloat(getComputedStyle(l2).fontSize);
    const visible = l2.getBoundingClientRect().width - 0.34 * fs; // drop trailing letter-spacing
    l2.style.fontSize = (fs * l1.getBoundingClientRect().width / visible) + 'px';
  };
  fitName();
  if (document.fonts) document.fonts.ready.then(fitName);
  window.addEventListener('resize', fitName);

  /* ---------- Menu ---------- */
  const burger = $('.nav__burger');
  const setMenu = (open) => {
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    $('.menu').setAttribute('aria-hidden', !open);
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  burger.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));

  /* ---------- Lightbox ---------- */
  const lb = $('.lightbox');
  const lbImg = $('img', lb);
  const closeLb = () => { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); if (lenis) lenis.start(); };
  $$('.book__item').forEach((item) => item.addEventListener('click', () => {
    const img = $('img', item);
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
  }));
  lb.addEventListener('click', closeLb);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeLb(); setMenu(false); } });

  /* ---------- Videos: play only while visible ---------- */
  const frameVideo = $('.value__slide video');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      const v = en.target;
      if (en.isIntersecting) { v.play().catch(() => {}); } else { v.pause(); }
    }), { threshold: 0.25 });
    $$('video').forEach((v) => { if (v !== frameVideo) io.observe(v); });
  }
  const reel = $('.reels__video');
  const soundBtn = $('.reels__sound');
  soundBtn.addEventListener('click', () => {
    reel.muted = !reel.muted;
    if (!reel.muted) reel.play().catch(() => {});
    soundBtn.textContent = reel.muted ? 'Sound off' : 'Sound on';
    soundBtn.setAttribute('aria-label', reel.muted ? 'Turn sound on' : 'Turn sound off');
  });

  /* ---------- Anchors ---------- */
  const bindAnchors = () => {
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = id === '#top' ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      setMenu(false);
      if (lenis) lenis.scrollTo(target, { duration: 1.6 });
      else if (target === 0) window.scrollTo({ top: 0, behavior: 'smooth' });
      else target.scrollIntoView({ behavior: 'smooth' });
    }));
  };

  /* ---------- Bail out gracefully without GSAP / with reduced motion ---------- */
  const motion = root.classList.contains('motion') && window.gsap && window.ScrollTrigger;
  window.__siteReady = true;
  if (!motion) {
    root.classList.remove('motion');
    const l = $('.loader'); if (l) l.remove();
    bindAnchors();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  body.classList.add('is-loading');

  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  bindAnchors();

  /* ---------- Preloader → intro ---------- */
  const counter = { v: 0 };
  gsap.timeline({ defaults: { ease: 'expo.inOut' } })
    .to(counter, { v: 100, duration: 1.5, ease: 'power2.inOut', onUpdate: () => { $('.loader__count').textContent = Math.round(counter.v); } })
    .to('.loader__bar span', { width: '100%', duration: 1.5, ease: 'power2.inOut' }, 0)
    .to('.loader__name', { yPercent: -20, opacity: 0, duration: 0.8 }, '>-0.1')
    .to('.loader', { yPercent: -100, duration: 1.1 }, '<0.2')
    .from('.hero__media img', { scale: 1.5, duration: 1.6 }, '<0.2')
    .from('.hero__half', { yPercent: 60, opacity: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out' }, '<0.3')
    .from('.hero__line2', { opacity: 0, letterSpacing: '0.8em', duration: 1.4, ease: 'expo.out' }, '<0.1')
    .from('.nav', { opacity: 0, duration: 0.8, ease: 'power2.out' }, '<0.3')
    .add(() => { $('.loader').remove(); body.classList.remove('is-loading'); if (lenis) lenis.start(); });

  const mm = gsap.matchMedia();

  /* ---------- HERO: small frame → portrait panel (desktop) / full-bleed (phone) ---------- */
  mm.add({ desktop: '(min-width: 861px)', mobile: '(max-width: 860px)' }, (ctx) => {
    const desk = ctx.conditions.desktop;
    const media = $('.hero__media');
    const startX = () => (desk ? -(window.innerWidth / 2 - media.offsetWidth / 2) : 0);
    const startClip = desk ? 'inset(15% 21% 15% 21% round 4px)' : 'inset(20% 14% 28% 14% round 4px)';
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true } })
      .fromTo(media, { x: startX, clipPath: startClip }, { x: 0, clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power1.inOut', duration: 1 }, 0)
      .fromTo('.hero__media img', { scale: 1.2 }, { scale: 1, ease: 'none', duration: 1 }, 0)
      .to('.hero__half--l', { xPercent: -140, ease: 'power1.in', duration: 0.9 }, 0)
      .to('.hero__half--r', { xPercent: 140, ease: 'power1.in', duration: 0.9 }, 0)
      .to('.hero__line2', { opacity: 0, y: 60, duration: 0.4 }, 0)
      .to('.hero__meta, .hero__scroll', { opacity: 0, duration: 0.25 }, 0)
      .to('.hero__shade', { opacity: 1, duration: 0.4 }, 0.55)
      .fromTo('.hero__tagline', { opacity: 0, x: desk ? -40 : 0, y: desk ? 0 : 40 }, { opacity: 1, x: 0, y: 0, duration: 0.35 }, 0.72)
      .to({}, { duration: 0.25 });
  });

  /* ---------- 01 IDEA ---------- */
  gsap.to('.idea__statement .w', {
    opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: '.idea__statement', start: 'top 80%', end: 'bottom 50%', scrub: true },
  });
  gsap.fromTo('.idea__frame', { clipPath: 'inset(100% 0% 0% 0%)' }, {
    clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut',
    scrollTrigger: { trigger: '.idea__media', start: 'top 80%' },
  });
  gsap.fromTo('.idea__frame img', { yPercent: -14 }, {
    yPercent: 0, ease: 'none',
    scrollTrigger: { trigger: '.idea__media', start: 'top bottom', end: 'bottom top', scrub: true },
  });

  /* ---------- MARQUEE: speed follows scroll velocity & direction ---------- */
  const mq = gsap.to('.marquee__track', { xPercent: -50, repeat: -1, duration: 32, ease: 'none' });
  mq.totalTime(32 * 50);
  let boost = 0, dir = 1;
  ScrollTrigger.create({ onUpdate: (self) => { dir = self.direction; boost = Math.min(Math.abs(self.getVelocity()) / 200, 10); } });
  gsap.ticker.add(() => { boost *= 0.93; mq.timeScale(dir * (1 + boost)); });

  /* ---------- 02 WHY: horizontal on desktop, stacked on phones ---------- */
  mm.add('(min-width: 861px)', () => {
    const track = $('.why__track');
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const tween = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.why', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1, refreshPriority: 1 },
    });
    $$('.why__stat').forEach((stat) => gsap.from(stat, {
      yPercent: 30, opacity: 0, ease: 'power2.out',
      scrollTrigger: { trigger: stat.closest('.why__panel'), containerAnimation: tween, start: 'left 85%', end: 'left 45%', scrub: true },
    }));
  });
  mm.add('(max-width: 860px)', () => {
    $$('.why__panel').forEach((p) => gsap.from(p, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 88%' } }));
  });

  /* ---------- 03 NUMBERS: face close-up zooms out, tape measures him ---------- */
  const photo = $('.numbers__photo');
  const ftEls = $$('.js-ft, .tape__ft');
  const cmEls = $$('.js-cm');
  const tapeCm = $('.tape__cm');
  const setHeight = (cm) => {
    const inches = cm / 2.54;
    let ft = Math.floor(inches / 12), inch = Math.round(inches - ft * 12);
    if (inch === 12) { ft += 1; inch = 0; }
    ftEls.forEach((el) => { el.textContent = `${ft}′${inch}″`; });
    cmEls.forEach((el) => { el.textContent = Math.round(cm); });
    tapeCm.textContent = `${Math.round(cm)} cm`;
  };
  const hgt = { cm: 0 };
  const zoom = () => {
    const pin = photo.parentElement;
    const vw = pin.clientWidth, vh = pin.clientHeight;
    const w = photo.offsetWidth, h = photo.offsetHeight;
    return { s: Math.max(vw / w, vh / h) * 1.02, x: vw / 2 - (photo.offsetLeft + w / 2), y: vh / 2 - (photo.offsetTop + h / 2) };
  };
  gsap.timeline({ scrollTrigger: { trigger: '.numbers', start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true } })
    .fromTo(photo, { x: () => zoom().x, y: () => zoom().y, scale: () => zoom().s }, { x: 0, y: 0, scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
    .fromTo('.numbers__img img', { scale: 1.8 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
    .fromTo('.numbers__intro', { opacity: 1, y: 0 }, { opacity: 0, y: -40, duration: 0.3 }, 0.15)
    .fromTo('.numbers__guide', { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, transformOrigin: 'left center', duration: 0.3, stagger: 0.1 }, 1)
    .fromTo('.tape__strip', { scaleY: 0 }, { scaleY: 1, ease: 'none', duration: 0.8 }, 1.1)
    .fromTo('.tape__head', { top: '100%', opacity: 0 }, { top: '0%', opacity: 1, ease: 'none', duration: 0.8 }, 1.1)
    .fromTo(hgt, { cm: 0 }, { cm: 180, ease: 'none', duration: 0.8, onUpdate: () => setHeight(hgt.cm) }, 1.1)
    .fromTo('.numbers__body .eyebrow, .numbers__height', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.1 }, 1.0)
    .fromTo('.numbers__grid div', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.08 }, 1.5)
    .fromTo('.numbers__actions', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 }, 1.9)
    .to({}, { duration: 0.35 });

  /* ---------- 04 VALUE: sticky frame swaps per step ---------- */
  const slides = $$('.value__slide');
  const steps = $$('.value__step');
  let active = 0;
  const setActive = (i) => {
    if (i === active) return;
    slides.forEach((s, k) => {
      s.classList.remove('was-active');
      if (k === active) s.classList.add('was-active');
      s.classList.toggle('is-active', k === i);
    });
    steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
    $('.value__current').textContent = String(i + 1).padStart(2, '0');
    if (frameVideo) { if (slides[i].contains(frameVideo)) frameVideo.play().catch(() => {}); else frameVideo.pause(); }
    active = i;
  };
  steps[0].classList.add('is-active');
  steps.forEach((step, i) => ScrollTrigger.create({
    trigger: step, start: 'top 55%', end: 'bottom 55%',
    onToggle: (self) => self.isActive && setActive(i),
  }));
  $$('.value__bg').forEach((bg) => gsap.fromTo(bg, { yPercent: 10, scale: 1.1 }, {
    yPercent: -10, scale: 1, ease: 'none',
    scrollTrigger: { trigger: bg.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
  }));

  /* ---------- Generic reveals ---------- */
  const revealSel = [
    '.value__intro > *', '.promise > .eyebrow', '.promise__col',
    '.book__head > *', '.book__item', '.reels__text > *', '.reels__phone',
    '.process > .eyebrow', '.process h2', '.process__list li',
    '.contact .eyebrow', '.contact__links', '.contact__based',
  ].join(',');
  gsap.set(revealSel, { y: 50, opacity: 0 });
  ScrollTrigger.batch(revealSel, {
    start: 'top 90%',
    onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.08, overwrite: true }),
  });

  gsap.from('.contact__big .line > span', {
    yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.1,
    scrollTrigger: { trigger: '.contact__big', start: 'top 80%' },
  });
  gsap.fromTo('.contact__bg', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- Desktop-only: cursor + magnetic email ---------- */
  if (finePointer) {
    const cursor = $('.cursor');
    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });
    window.addEventListener('mousemove', (e) => { xTo(e.clientX); yTo(e.clientY); });
    $$('.book__item').forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-view'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-view'));
    });
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.2, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.6, ease: 'power3' });
      });
      el.addEventListener('mouseleave', () => gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' }));
    });
  } else {
    $('.cursor').remove();
  }

  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  window.addEventListener('load', () => { fitName(); ScrollTrigger.refresh(); });
})();
