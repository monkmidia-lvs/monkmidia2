/* ============================================================
   MONK MÍDIA — Interações & Animações
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Ano no footer ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- NAV: fundo ao rolar ---------- */
  const nav = document.getElementById('nav');
  const progress = document.getElementById('scrollProgress');

  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 60);

    const h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menu mobile (scroll suave já cobre) ---------- */
  const burger = document.getElementById('burger');
  if (burger) {
    burger.addEventListener('click', () => {
      document.querySelector('.nav__links')?.scrollIntoView();
      // Em telas pequenas os links ficam ocultos; leva ao topo/contato
      document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        revObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach((el) => revObserver.observe(el));

  /* ---------- Contadores animados ---------- */
  const counters = document.querySelectorAll('.stat__num');
  const animateCount = (el) => {
    const target = +el.dataset.target;
    const suffix = el.dataset.suffix || '';
    const dur = 1800;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = Math.floor(eased * target).toLocaleString('pt-BR') + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString('pt-BR') + suffix;
    };
    requestAnimationFrame(step);
  };
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        animateCount(e.target);
        countObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach((c) => countObserver.observe(c));

  /* ---------- Infográfico: barras de região ---------- */
  const regionData = {
    barSul: '32%',
    barSudeste: '38%',
    barCentro: '14%',
    barNordeste: '11%',
    barNorte: '5%'
  };
  const mapWrap = document.getElementById('mapWrap');
  const mapObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        mapWrap.classList.add('in');
        Object.entries(regionData).forEach(([id, val], i) => {
          const el = document.getElementById(id);
          if (el) setTimeout(() => { el.textContent = val; }, 400 + i * 120);
        });
        mapObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.35 });
  if (mapWrap) mapObserver.observe(mapWrap);

  /* ---------- Tooltip do mapa ---------- */
  const tooltip = document.getElementById('mapTooltip');
  document.querySelectorAll('.reg').forEach((reg) => {
    reg.addEventListener('mousemove', (ev) => {
      const rect = mapWrap.getBoundingClientRect();
      tooltip.textContent = reg.dataset.region;
      tooltip.style.left = (ev.clientX - rect.left) + 'px';
      tooltip.style.top = (ev.clientY - rect.top) + 'px';
      tooltip.classList.add('show');
    });
    reg.addEventListener('mouseleave', () => tooltip.classList.remove('show'));
  });

  /* ---------- HERO: partículas em canvas ---------- */
  initHeroCanvas();
});

/* ============================================================
   Canvas de partículas conectadas (rede) no hero
   ============================================================ */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, particles, mouse = { x: null, y: null };

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const resize = () => {
    w = canvas.width = canvas.offsetWidth * window.devicePixelRatio;
    h = canvas.height = canvas.offsetHeight * window.devicePixelRatio;
  };

  const makeParticles = () => {
    const count = Math.min(90, Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 12000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4 * window.devicePixelRatio,
      vy: (Math.random() - 0.5) * 0.4 * window.devicePixelRatio,
      r: (Math.random() * 1.8 + 0.6) * window.devicePixelRatio
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    const linkDist = 130 * window.devicePixelRatio;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(143,180,255,0.85)';
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x, dy = p.y - q.y;
        const dist = Math.hypot(dx, dy);
        if (dist < linkDist) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(77,139,255,${0.18 * (1 - dist / linkDist)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // conexão com o mouse
      if (mouse.x !== null) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < linkDist * 1.4) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(143,180,255,${0.3 * (1 - dist / (linkDist * 1.4))})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  };

  resize();
  makeParticles();
  if (!prefersReduced) draw();

  window.addEventListener('resize', () => { resize(); makeParticles(); });
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - rect.left) * window.devicePixelRatio;
    mouse.y = (e.clientY - rect.top) * window.devicePixelRatio;
  });
  canvas.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });
}
