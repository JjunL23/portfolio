/* Portfolio interactions: mobile menu and GSAP scroll animations. */
(() => {
  const root = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Mobile menu ---------- */
  const nav = document.getElementById('nav');
  const menuToggle = nav.querySelector('.nav__toggle');
  const menu = document.getElementById('menu');

  const setMenu = (open) => {
    body.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.inert = !open;
  };

  menuToggle.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && body.classList.contains('menu-open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });
  window.matchMedia('(min-width: 768px)').addEventListener('change', (e) => {
    if (e.matches) setMenu(false);
  });

  /* ---------- In-page links (smooth scrolling) ---------- */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || link.classList.contains('skip-link')) return;
    const hash = link.getAttribute('href');
    // "#" is a placeholder link (e.g. a case study page you haven't made yet)
    if (hash === '#') {
      e.preventDefault();
      return;
    }
    const target = document.querySelector(hash);
    if (!target) return;
    e.preventDefault();
    setMenu(false);
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY,
      behavior: reduceMotion.matches ? 'auto' : 'smooth',
    });
  });

  /* ---------- Nav show/hide, rotating badge ---------- */
  const badgeRing = document.querySelector('.badge__ring');
  let lastY = window.scrollY;
  let ticking = false;

  const updateScrollUI = () => {
    const y = window.scrollY;
    nav.classList.toggle('nav--scrolled', y > 24);
    if (Math.abs(y - lastY) > 4) {
      nav.classList.toggle('nav--hidden', y > lastY && y > 160 && !body.classList.contains('menu-open'));
      lastY = y;
    }
    if (badgeRing && !reduceMotion.matches) badgeRing.style.transform = `rotate(${y * 0.2}deg)`;
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateScrollUI);
  }, { passive: true });
  updateScrollUI();

  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Videos: play only while on screen, and only if motion is OK ---------- */
  document.querySelectorAll('video[data-autoplay]').forEach((video) => {
    if (reduceMotion.matches) return;
    video.controls = false;
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => { video.controls = true; });
      else video.pause();
    }, { threshold: 0.25 }).observe(video);
  });

  /* ---------- Poster viewer ---------- */
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const img = lightbox.querySelector('.lightbox__img');
    const caption = lightbox.querySelector('.lightbox__caption');
    document.querySelectorAll('.poster__open').forEach((btn) => {
      btn.addEventListener('click', () => {
        img.src = btn.dataset.full;
        img.alt = btn.querySelector('img').alt;
        caption.textContent = btn.dataset.caption;
        lightbox.showModal();
      });
    });
    lightbox.querySelector('.lightbox__close').addEventListener('click', () => lightbox.close());
    // Clicking the dark area around the poster closes it too
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });
  }

  /* ---------- YouTube: swap the thumbnail for the player on click ---------- */
  document.querySelectorAll('.yt[data-yt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.yt}?autoplay=1&rel=0`;
      iframe.title = btn.getAttribute('aria-label').replace(/^Play /, '');
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      const frame = document.createElement('div');
      frame.className = 'yt';
      frame.append(iframe);
      btn.replaceWith(frame);
    }, { once: true });
  });

  /* ---------- Text splitting (words / letters) ---------- */
  const split = (el, unit) => {
    const parts = unit === 'char' ? [...el.textContent.trim()] : el.textContent.trim().split(/\s+/);
    el.textContent = '';
    parts.forEach((part, i) => {
      const span = document.createElement('span');
      span.className = unit;
      span.textContent = part === ' ' ? ' ' : part;
      el.append(span);
      if (unit === 'word' && i < parts.length - 1) el.append(' ');
    });
  };
  document.querySelectorAll('[data-words]').forEach((el) => split(el, 'word'));
  document.querySelectorAll('[data-letters]').forEach((el) => split(el, 'char'));

  /* ---------- GSAP ---------- */
  if (!window.gsap || !window.ScrollTrigger) {
    // CDN failed: show everything without animation
    root.classList.remove('js');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  function heroScroll() {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    const scrub = () => ({ trigger: hero, start: 'top top', end: 'bottom top', scrub: true });

    gsap.to('.hero__content', { yPercent: -12, opacity: 0.15, ease: 'none', scrollTrigger: scrub() });
    gsap.utils.toArray('[data-speed]', hero).forEach((el) => {
      gsap.to(el, {
        y: () => -hero.offsetHeight * parseFloat(el.dataset.speed),
        ease: 'none',
        scrollTrigger: { ...scrub(), invalidateOnRefresh: true },
      });
    });
  }

  function marquee() {
    const track = document.querySelector('.marquee__track');
    if (!track) return;
    const loop = gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
    loop.totalTime(loop.duration() * 100); // headroom so scrolling up can play it backwards

    // Speed up with scroll velocity and follow the scroll direction
    ScrollTrigger.create({
      trigger: '.marquee',
      start: 'top bottom',
      end: 'bottom top',
      onUpdate(self) {
        const boost = gsap.utils.clamp(1, 6, Math.abs(self.getVelocity()) / 250);
        gsap.to(loop, { timeScale: self.direction * boost, duration: 0.2, overwrite: true });
        gsap.to(loop, { timeScale: self.direction, duration: 1, delay: 0.2 });
      },
    });
  }

  function work() {
    gsap.utils.toArray('.project__media, [data-frame]').forEach((media) => {
      const scrub = () => ({ trigger: media, start: 'top bottom', end: 'bottom top', scrub: true });

      // The frame opens up as it scrolls into view
      gsap.fromTo(media, { clipPath: 'inset(8% 6% 8% 6% round 24px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 0px)',
        ease: 'none',
        scrollTrigger: { trigger: media, start: 'top bottom', end: 'top 35%', scrub: true },
      });

      // Phones drift at different speeds
      media.querySelectorAll('[data-depth]').forEach((device) => {
        const depth = parseFloat(device.dataset.depth);
        gsap.fromTo(device, { yPercent: depth * 12 }, { yPercent: -depth * 12, ease: 'none', scrollTrigger: scrub() });
      });

      // Video eases from a slight zoom into place
      const video = media.querySelector('.project__video');
      if (video) {
        gsap.fromTo(video, { scale: 1.15 }, {
          scale: 1,
          ease: 'none',
          scrollTrigger: { trigger: media, start: 'top bottom', end: 'center center', scrub: true },
        });
      }
    });
  }

  // Long screenshots scroll inside their frames as the page scrolls
  function scrollShots() {
    gsap.utils.toArray('[data-scroll-shot]').forEach((frame) => {
      const img = frame.querySelector('img');
      gsap.to(img, {
        y: () => Math.min(0, frame.clientHeight - img.offsetHeight),
        ease: 'none',
        // Start once the frame is mostly in view, so the top of the screen is seen first
        scrollTrigger: { trigger: frame, start: 'center 60%', end: 'center 10%', scrub: 0.5, invalidateOnRefresh: true },
      });
    });

    // Tea cup colours pop in one by one
    const liquor = document.querySelectorAll('.liquor li');
    if (liquor.length) {
      gsap.from(liquor, {
        scale: 0.6,
        autoAlpha: 0,
        duration: 0.6,
        ease: 'back.out(2)',
        stagger: 0.08,
        scrollTrigger: { trigger: '.liquor', start: 'top 90%' },
      });
    }
  }

  // Before / after: each screen starts as "before"; hovering (or tapping, or
  // focusing with the keyboard) wipes the redesign across, leaving wipes it back
  function beforeAfter(cleanups) {
    const grid = document.querySelector('.ba-grid');
    if (!grid) return;
    grid.classList.add('is-wipe');

    gsap.utils.toArray('.ba__stage', grid).forEach((stage) => {
      const name = stage.closest('.ba').querySelector('figcaption').textContent;
      let showingAfter = false;
      let lastPointer = 'mouse';

      const show = (after) => {
        showingAfter = after;
        stage.setAttribute('aria-pressed', String(after));
        gsap.to(stage, { '--p': after ? 0 : 100, duration: 0.7, ease: 'power2.inOut', overwrite: true });
      };
      const onDown = (e) => { lastPointer = e.pointerType; };
      const onEnter = (e) => { if (e.pointerType === 'mouse') show(true); };
      const onLeave = (e) => { if (e.pointerType === 'mouse') show(false); };
      const onClick = () => { if (lastPointer !== 'mouse') show(!showingAfter); };
      const onKey = (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        show(!showingAfter);
      };

      gsap.set(stage, { '--p': 100 });
      stage.tabIndex = 0;
      stage.setAttribute('role', 'button');
      stage.setAttribute('aria-pressed', 'false');
      stage.setAttribute('aria-label', `${name}: show the redesign`);
      stage.addEventListener('pointerdown', onDown);
      stage.addEventListener('pointerenter', onEnter);
      stage.addEventListener('pointerleave', onLeave);
      stage.addEventListener('click', onClick);
      stage.addEventListener('keydown', onKey);

      cleanups.push(() => {
        stage.removeEventListener('pointerdown', onDown);
        stage.removeEventListener('pointerenter', onEnter);
        stage.removeEventListener('pointerleave', onLeave);
        stage.removeEventListener('click', onClick);
        stage.removeEventListener('keydown', onKey);
        ['tabindex', 'role', 'aria-pressed', 'aria-label'].forEach((a) => stage.removeAttribute(a));
      });
    });

    // Touch screens can't hover, so show once that the screens can be switched:
    // each line sweeps halfway in and back as the row scrolls into view
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) {
      ScrollTrigger.create({
        trigger: grid,
        start: 'top 70%',
        once: true,
        onEnter: () => {
          gsap.utils.toArray('.ba__stage', grid).forEach((stage, i) => {
            gsap.timeline({ delay: 0.3 + i * 0.15 })
              .to(stage, { '--p': 45, duration: 0.6, ease: 'power2.inOut' })
              .to(stage, { '--p': 100, duration: 0.6, ease: 'power2.inOut' }, '+=0.35');
          });
        },
      });
    }

    cleanups.push(() => grid.classList.remove('is-wipe'));
  }

  function about() {
    // Words light up one by one as you scroll through the paragraph
    const lead = document.querySelector('.about__lead');
    if (!lead) return;
    gsap.fromTo(lead.querySelectorAll('.word'), { opacity: 0.15 }, {
      opacity: 1,
      ease: 'none',
      stagger: 0.1,
      scrollTrigger: { trigger: lead, start: 'top 80%', end: 'bottom 45%', scrub: true },
    });

    const portrait = document.querySelector('.about__portrait');
    gsap.timeline({ scrollTrigger: { trigger: portrait, start: 'top 90%', end: 'center 50%', scrub: 1 } })
      .fromTo(portrait, { clipPath: 'inset(30% 12% 30% 12% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', ease: 'none' })
      .fromTo(portrait.querySelector('.about__portrait-inner'), { scale: 1.35 }, { scale: 1, ease: 'none' }, 0);
  }

  // Portrait tilts toward the pointer (mouse only; touch screens have no hover)
  function tiltCard(cleanups) {
    const card = document.querySelector('.about__portrait');
    if (!card || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    gsap.set(card, { transformPerspective: 900 });
    const tiltX = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' });
    const tiltY = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' });

    const enter = () => card.classList.add('is-active');
    const move = (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      tiltY((px - 0.5) * 14);
      tiltX((0.5 - py) * 14);
      card.style.setProperty('--mx', `${px * 100}%`);
      card.style.setProperty('--my', `${py * 100}%`);
    };
    const leave = () => {
      card.classList.remove('is-active');
      tiltX(0);
      tiltY(0);
    };

    card.addEventListener('pointerenter', enter);
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerleave', leave);
    cleanups.push(() => {
      card.removeEventListener('pointerenter', enter);
      card.removeEventListener('pointermove', move);
      card.removeEventListener('pointerleave', leave);
      card.classList.remove('is-active');
    });
  }

  function process(cleanups) {
    const section = document.querySelector('.process');
    if (!section) return;
    const timeline = section.querySelector('.process__body');
    const line = section.querySelector('.process__line');
    const steps = gsap.utils.toArray('.step', section);
    let thresholds = [];

    // Where each dot sits along the line (0–1), so it lights up when the fill reaches it
    const measure = () => {
      const l = line.getBoundingClientRect();
      const horizontal = l.width > l.height;
      thresholds = steps.map((step) => {
        const d = step.querySelector('.step__dot').getBoundingClientRect();
        return horizontal ? (d.left + d.width / 2 - l.left) / l.width : (d.top + d.height / 2 - l.top) / l.height;
      });
    };
    const activate = (p) => steps.forEach((step, i) => step.classList.toggle('is-active', p >= thresholds[i]));

    section.classList.add('process--animated');
    gsap.fromTo(timeline, { '--p': 0 }, {
      '--p': 1,
      ease: 'none',
      scrollTrigger: { trigger: timeline, start: 'top 75%', end: 'bottom 55%', scrub: 0.6, onRefresh: measure },
      onUpdate() { activate(this.progress()); },
    });
    measure();
    activate(0);

    cleanups.push(() => {
      section.classList.remove('process--animated');
      steps.forEach((step) => step.classList.add('is-active'));
    });
  }

  function contact() {
    if (!document.querySelector('.contact__title')) return;
    gsap.from('.contact__title .line__inner', {
      yPercent: 110,
      duration: 1.2,
      ease: 'expo.out',
      stagger: 0.1,
      scrollTrigger: { trigger: '.contact__title', start: 'top 85%' },
    });
  }

  function footer() {
    gsap.from('.footer__mark .char', {
      yPercent: 105,
      ease: 'none',
      stagger: 0.04,
      scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true },
    });
  }

  function reveals() {
    const items = gsap.utils.toArray('[data-reveal]');
    gsap.set(items, { autoAlpha: 0, y: 40 });
    ScrollTrigger.batch(items, {
      start: 'top 88%',
      once: true,
      onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.1, overwrite: true }),
    });
  }

  function magnetic(cleanups) {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
      const move = (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.35);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      };
      const reset = () => { xTo(0); yTo(0); };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', reset);
      cleanups.push(() => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', reset);
      });
    });
  }

  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Page-load intro (home hero or case study title)
    const title = document.querySelector('.hero__title, .cs-title');
    const pill = document.querySelector('.hero__title .pill');
    gsap.set(['.nav', title, '[data-intro]'], { visibility: 'visible' });
    const intro = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.2 } })
      .from(title.querySelectorAll('.line__inner'), { yPercent: 115, stagger: 0.12 })
      .from('[data-intro]', { y: 24, autoAlpha: 0, stagger: 0.08, duration: 1 }, 0.35)
      .from('.nav', { yPercent: -100, autoAlpha: 0, duration: 1, clearProps: 'transform' }, 0.2);
    if (pill) intro.from(pill, { scale: 0, rotation: -45, duration: 1, ease: 'back.out(1.7)' }, 0.5);

    // Scroll animations, created top-to-bottom so positions measure correctly
    const cleanups = [];
    heroScroll();
    marquee();
    work();
    scrollShots();
    beforeAfter(cleanups);
    about();
    tiltCard(cleanups);
    process(cleanups);
    contact();
    footer();
    reveals();
    magnetic(cleanups);

    return () => cleanups.forEach((fn) => fn());
  });

  // Web fonts change text size — re-measure once they're in
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
