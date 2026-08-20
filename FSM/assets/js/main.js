/**
 * NebulaStudy — Main Landing Page Script
 * Cursor handling, stat counters, interactive elements,
 * scroll reveals, and mobile navigation drawer.
 */

document.addEventListener('DOMContentLoaded', () => {
  const isMobile = window.NSPerf ? window.NSPerf.isMobile : ('ontouchstart' in window);

  // === CUSTOM CURSOR (Desktop only) ===
  if (!isMobile) {
    const dot = document.createElement('div');
    dot.id = 'cursor-dot';
    const ring = document.createElement('div');
    ring.id = 'cursor-ring';
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
    }, { passive: true });

    function renderCursor() {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;
      requestAnimationFrame(renderCursor);
    }
    renderCursor();

    const interactives = document.querySelectorAll('a, button, input, .subject-chip, .feature-card');
    interactives.forEach(el => {
      el.addEventListener('mouseenter', () => {
        ring.style.width = '55px';
        ring.style.height = '55px';
        ring.style.borderColor = 'rgba(6, 182, 212, 0.8)';
        dot.style.transform = 'translate(-50%, -50%) scale(1.5)';
      });
      el.addEventListener('mouseleave', () => {
        ring.style.width = '36px';
        ring.style.height = '36px';
        ring.style.borderColor = 'rgba(168, 85, 247, 0.6)';
        dot.style.transform = 'translate(-50%, -50%) scale(1)';
      });
    });
  }

  // === NAVBAR SCROLL EFFECT ===
  const nav = document.getElementById('main-nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  // === MOBILE NAVIGATION DRAWER ===
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.querySelector('.nav-links');

  // Create overlay
  const overlay = document.createElement('div');
  overlay.className = 'nav-overlay';
  document.body.appendChild(overlay);

  function openNav() {
    navLinks.classList.add('nav-open');
    hamburger.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeNav() {
    navLinks.classList.remove('nav-open');
    hamburger.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.contains('nav-open') ? closeNav() : openNav();
    });
  }

  overlay.addEventListener('click', closeNav);

  // Close nav on link click (mobile)
  navLinks && navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeNav);
  });

  // Close on ESC key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeNav();
  });

  // === ANIMATE STAT COUNTERS ===
  const statNumbers = document.querySelectorAll('.stat-number');
  let hasCounted = false;

  function runCounters() {
    statNumbers.forEach(stat => {
      const target = +stat.getAttribute('data-target');
      let current = 0;
      const step = Math.max(1, Math.ceil(target / 40));
      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          stat.textContent = target.toLocaleString() + (target === 100 ? '%' : '+');
          clearInterval(timer);
        } else {
          stat.textContent = current.toLocaleString();
        }
      }, 30);
    });
  }

  const statsSection = document.querySelector('.hero-stats');
  if (statsSection) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !hasCounted) {
          hasCounted = true;
          runCounters();
        }
      });
    }, { threshold: 0.5 });
    observer.observe(statsSection);
  }

  // === SMOOTH SCROLL FOR ANCHORS ===
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // === LOGIN STATE ===
  const currentUser = localStorage.getItem('nebulastudy_user');
  const navLoginBtn = document.getElementById('nav-login-btn');
  if (currentUser && navLoginBtn) {
    const userData = JSON.parse(currentUser);
    navLoginBtn.textContent = `Buku ${userData.name || 'Saya'}`;
    navLoginBtn.href = 'pages/notebook.html';
  }

  // === REGISTER SERVICE WORKER (PWA) ===
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js', { scope: '/' })
      .catch(() => {
        // Fallback: try relative path (when not served from root)
        navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {});
      });
  }
});

