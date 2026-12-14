/* Smaakenzzo motion: Lenis smooth scroll + GSAP ScrollTrigger.
   Everything is visible without this file; it only adds motion. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;

  root.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);

  let lenis = null;
  const menu = document.querySelector('.nav__menu');
  const closeMenu = () => { if (menu && menu.open) menu.open = false; if (lenis) lenis.start(); };
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : document.querySelector(id);
      if (el === null) return;
      e.preventDefault();
      closeMenu(); // the open menu paused Lenis; restart it first or scrollTo does nothing
      lenis.scrollTo(el, { offset: -76, duration: 1.4, force: true });
    }));
    if (menu) menu.addEventListener('toggle', () => (menu.open ? lenis.stop() : lenis.start()));
  }
  // menu: close after a link is tapped, on Escape, and when tapping outside it (works with or without Lenis)
  if (menu) {
    menu.addEventListener('click', (e) => { if (e.target.closest('.nav__sheet a')) closeMenu(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
    document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target)) closeMenu(); });
  }

  const split = (el, cls, inner) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => inner ? `<span class="w"><span>${w}</span></span>` : `<span class="${cls}">${w}</span>`).join(' ');
  };

  // hero: headline rises word by word, the framed photo wipes up, stickers slap on
  const h1 = document.querySelector('.hero h1');
  split(h1, '', true);
  gsap.timeline({ defaults: { ease: 'power4.out' } })
    .fromTo('.hero h1 .w > span', { yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.2, stagger: 0.09 }, 0.1)
    .to('.field .frame', { clipPath: 'inset(0% 0 0 0 round 22px)', duration: 1.5, ease: 'expo.out' }, 0)
    .fromTo('.field .tag', { opacity: 0, scale: 0.4, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 0.9, stagger: 0.14, ease: 'back.out(1.8)' }, 0.7)
    .fromTo('.ledge__side > *', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.5);

  const mm = gsap.matchMedia();
  mm.add('(min-width: 40.01rem)', () => {
    const heroScrub = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.fromTo('.field .frame img', { scale: 1.02, yPercent: 0 }, { scale: 1.16, yPercent: 6, ease: 'none', scrollTrigger: heroScrub });
    gsap.to('.field .t1', { y: -70, ease: 'none', scrollTrigger: heroScrub });
    gsap.to('.field .t2', { y: 90, ease: 'none', scrollTrigger: heroScrub });
    gsap.to('.field .t3', { y: -40, ease: 'none', scrollTrigger: heroScrub });
    gsap.to('.ledge', { y: -40, ease: 'none', scrollTrigger: heroScrub });
    // cards drift at their own pace
    gsap.utils.toArray('.cat').forEach((c, i) => {
      gsap.fromTo(c, { y: i % 2 ? 30 : -10 }, { y: i % 2 ? -20 : 20, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });
  mm.add('(max-width: 40rem)', () => {
    gsap.to('.field .frame img', { scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  });

  // signature: the menu stickers are slapped down one by one, each with its own tilt
  gsap.from('.menu__head > *', { y: 50, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.menu__head', start: 'top 85%' } });
  gsap.utils.toArray('.cat').forEach((c, i) => {
    const dir = i % 2 ? 1 : -1;
    const tl = gsap.timeline({ scrollTrigger: { trigger: c, start: 'top 90%' } });
    tl.fromTo(c, { y: 160, scale: 1.18, rotation: dir * 9, opacity: 0, boxShadow: '14px 18px 0 var(--color-ink)' },
        { y: 0, scale: 1, rotation: 0, opacity: 1, boxShadow: 'var(--shadow-card)', duration: 0.85, ease: 'back.out(1.5)', clearProps: 'boxShadow' })
      .fromTo(c.querySelectorAll('li'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.03, duration: 0.5, ease: 'power3.out' }, 0.3);
  });

  // story: the quote lights up word by word as you read, facts drop in and count
  const q = document.querySelector('.quote p');
  split(q, 'qw');
  gsap.to('.quote .qw', { opacity: 1, stagger: 0.12, ease: 'none', scrollTrigger: { trigger: '.quote', start: 'top 75%', end: 'bottom 45%', scrub: true } });
  gsap.from('.quote cite, .wall', { y: 30, opacity: 0, stagger: 0.15, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.quote', start: 'bottom 80%' } });
  gsap.from('.facts > div', { y: 80, opacity: 0, scale: 0.9, rotation: 0, stagger: 0.12, duration: 0.9, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.facts', start: 'top 85%' } });
  document.querySelectorAll('.facts dd').forEach((dd) => {
    const m = dd.textContent.trim().match(/^(\d+)(%?)$/);
    if (!m) return;
    const end = +m[1], from = m[2] ? 0 : end - 30, o = { v: from };
    gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: '.facts', start: 'top 85%' },
      onUpdate: () => { dd.textContent = Math.round(o.v) + m[2]; }, onComplete: () => { dd.textContent = end + m[2]; } });
  });

  // visit: rows slide in one after another
  gsap.from('.visit__head > *', { y: 50, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.visit', start: 'top 75%' } });
  gsap.from('.rows > div', { y: 40, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.rows', start: 'top 85%' } });

  // cities: the dark band opens like a curtain, locations pop in
  gsap.fromTo('.cities', { clipPath: 'inset(12% 6% 0% 6% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.cities', start: 'top 95%', end: 'top 30%', scrub: true } });
  gsap.from('.cities .chips li', { scale: 0.6, opacity: 0, stagger: 0.04, duration: 0.6, ease: 'back.out(2)', scrollTrigger: { trigger: '.cities .chips', start: 'top 88%' } });
  gsap.from('.cities .container > div:first-child > *', { y: 40, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.cities', start: 'top 70%' } });

  // footer wordmark rises
  split(document.querySelector('.footer .big'), '', true);
  gsap.set('.footer .big', { opacity: 1 });
  gsap.fromTo('.footer .big .w > span', { yPercent: 115 }, { yPercent: 0, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: '.footer', start: 'top 85%' } });

  const refresh = () => ScrollTrigger.refresh();
  addEventListener('load', refresh);
  document.querySelectorAll('img').forEach((i) => { if (!i.complete) i.addEventListener('load', refresh, { once: true }); });
})();
