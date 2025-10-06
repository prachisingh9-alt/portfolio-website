(function(){
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function supportsSmoothScroll() {
    let supported = false;
    try { document.createElement('div').scrollTo({ top: 0, behavior: 'smooth' }); supported = true; } catch(_){ supported = false; }
    return supported;
  }

  // Smooth scroll fallback
  if (!supportsSmoothScroll()) {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView();
      });
    });
  }

  // Sticky header shadow on scroll
  const header = document.querySelector('[data-header]');
  function updateHeaderShadow() {
    if (!header) return;
    const scrolled = window.scrollY > 6;
    header.style.boxShadow = scrolled ? '0 8px 24px -16px rgba(0,0,0,.45)' : 'none';
  }
  updateHeaderShadow();
  window.addEventListener('scroll', updateHeaderShadow, { passive: true });

  if (prefersReduced) return; // Respect reduced motion

  // GSAP animations
  if (window.gsap) {
    gsap.registerPlugin(window.ScrollTrigger);

    // Hero intro timeline
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroTl
      .from('.brand', { y: -16, opacity: 0, duration: 0.6 })
      .from('.nav-link', { y: -16, opacity: 0, stagger: 0.06, duration: 0.5 }, '<')
      .from('.eyebrow', { y: 16, opacity: 0, duration: 0.6 }, 0.1)
      .from('.headline', { y: 16, opacity: 0, duration: 0.7 }, 0.15)
      .from('.subhead', { y: 16, opacity: 0, duration: 0.7 }, 0.2)
      .from('.cta-row', { y: 16, opacity: 0, duration: 0.6 }, 0.25)
      .from('.stats li', { y: 12, opacity: 0, duration: 0.5, stagger: 0.05 }, 0.3);

    // Scroll reveal
    const revealEls = gsap.utils.toArray('.reveal');
    revealEls.forEach((el) => {
      gsap.fromTo(el, { y: 18, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.6, ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        }
      });
    });

    // Parallax orbs in hero
    const orbs = document.querySelectorAll('.orb');
    let rafId = 0; let targetX = 0, targetY = 0, curX = 0, curY = 0;

    function onMove(e){
      const w = window.innerWidth, h = window.innerHeight;
      const x = (e.clientX / w - 0.5) * 2; // -1..1
      const y = (e.clientY / h - 0.5) * 2;
      targetX = x * 20; // px offset
      targetY = y * 20;
      if (!rafId) rafId = requestAnimationFrame(animate);
    }

    function animate(){
      const lerp = 0.08;
      curX += (targetX - curX) * lerp;
      curY += (targetY - curY) * lerp;
      orbs.forEach((o, i) => {
        const depth = (i + 1) * 0.4;
        o.style.transform = `translate(${curX * depth}px, ${curY * depth}px)`;
      });
      if (Math.abs(curX - targetX) < 0.1 && Math.abs(curY - targetY) < 0.1) { rafId = 0; return; }
      rafId = requestAnimationFrame(animate);
    }

    window.addEventListener('mousemove', onMove);
  }
})();
