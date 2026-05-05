/* ============================================================
   SURIYA PORTFOLIO — script.js
   ============================================================ */

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// ── Heading hover: float + smooth snap-back on leave ─────────
(function initHeadingFloat() {
  /* After entrance animations complete, kill heroFadeUp permanently
     via inline animation:none. Without this, removing .heading-floating
     makes the browser treat heroFadeUp as a new animation and restart
     it from opacity:0 / translateY(32px) — causing the flicker.
     The !important on .heading-floating still overrides this inline
     none, so the float animation works fine on hover. */
  setTimeout(() => {
    $$('.hero-anim').forEach(el => {
      el.style.opacity   = '1';
      el.style.transform = 'translateY(0)';
      el.style.animation = 'none';
    });
  }, 1800);

  $$('.section-heading, .hero-heading').forEach(el => {
    el.addEventListener('mouseenter', () => {
      el.style.transition = 'none';
      el.style.opacity    = '1';
      el.classList.add('heading-floating');
    });

    el.addEventListener('mouseleave', () => {
      el.classList.remove('heading-floating');
      el.style.opacity    = '1';
      el.style.transition = 'transform 0.65s cubic-bezier(0.34,1.56,0.64,1)';
      el.style.transform  = 'translateY(0px)';
      el.addEventListener('transitionend', () => {
        el.style.transition = '';
        el.style.transform  = '';
        if (!el.classList.contains('hero-anim')) el.style.opacity = '';
      }, { once: true });
    });
  });
})();



// ── Per-panel backlit glow ─────────────────────────────────────
(function initPanelGlow() {
  $$('.service-card, .project-card, .skill-card, .contact-link, .result-card').forEach(panel => {
    panel.addEventListener('mousemove', e => {
      const r = panel.getBoundingClientRect();
      panel.style.setProperty('--gx', ((e.clientX - r.left) / r.width  * 100) + '%');
      panel.style.setProperty('--gy', ((e.clientY - r.top)  / r.height * 100) + '%');
    });
    panel.addEventListener('mouseleave', () => {
      panel.style.setProperty('--gx', '50%');
      panel.style.setProperty('--gy', '50%');
    });
  });
})();


// ── Mobile hamburger ─────────────────────────────────────────
(function initHamburger() {
  const btn  = $('#navHamburger');
  const menu = $('#mobileMenu');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    btn.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  /* Close on link click */
  $$('.mobile-link, .mobile-cta').forEach(a => {
    a.addEventListener('click', () => {
      menu.classList.remove('open');
      btn.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
})();


// ── Navbar active link ────────────────────────────────────────
(function initNavbar() {
  const nav   = $('#navbar');
  const links = $$('.nav-link');
  const secs  = $$('section[id]');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
    let cur = '';
    secs.forEach(s => { if (window.scrollY >= s.offsetTop - 120) cur = s.id; });
    links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + cur));
  }, { passive: true });
})();


// ── Typewriter ─────────────────────────────────────────────────
(function initTypewriter() {
  const el = $('#typewriter');
  if (!el) return;
  const words = ['Full-Stack Developer', 'Web App Builder', 'UI Designer', 'Business Website Expert'];
  let wi = 0, ci = 0, del = false;
  function tick() {
    const w = words[wi];
    if (del) {
      el.textContent = w.slice(0, --ci);
      if (ci === 0) { del = false; wi = (wi + 1) % words.length; setTimeout(tick, 380); return; }
      setTimeout(tick, 42);
    } else {
      el.textContent = w.slice(0, ++ci);
      if (ci === w.length) { del = true; setTimeout(tick, 1900); return; }
      setTimeout(tick, 78);
    }
  }
  setTimeout(tick, 700);
})();


// ── Scroll Reveal — bidirectional ────────────────────────────
(function initReveal() {
  const sel   = '.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-clip';
  const items = $$(sel);
  if (!items.length) return;

  /* Stagger cards in grids */
  $$('.services-grid, .projects-grid, .skills-grid, .about-panels').forEach(parent => {
    $$(sel, parent).forEach((child, i) => {
      if (!child.style.getPropertyValue('--delay'))
        child.style.setProperty('--delay', (i * 0.09) + 's');
    });
  });

  const shown = new Set();

  const obs = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting && !shown.has(target)) {
        target.classList.remove('hide');
        target.classList.add('visible');
        shown.add(target);
      } else if (!isIntersecting && shown.has(target)) {
        target.classList.remove('visible');
        target.classList.add('hide');
        shown.delete(target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  items.forEach(el => obs.observe(el));
})();


// ── Parallax: hero glows drift on scroll ─────────────────────
(function initScrollParallax() {
  const glows = $$('.hero .glow');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    glows.forEach((g, i) => {
      g.style.transform = `translateY(${y * 0.1 * (i % 2 === 0 ? 1 : -1)}px)`;
    });
  }, { passive: true });
})();


// ── Smooth scroll ─────────────────────────────────────────────
$$('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const t = $(a.getAttribute('href'));
    if (!t) return;
    e.preventDefault();
    window.scrollTo({ top: t.offsetTop - 80, behavior: 'smooth' });
  });
});


// ── Terminal — 3-phase loop: code → deploy → live preview ────
(function initTerminal() {
  const screenCode    = document.getElementById('terminalCode');
  const container     = document.getElementById('terminalLines');
  const screenDeploy  = document.getElementById('terminalDeploy');
  const deployEl      = document.getElementById('deployLines');
  const screenBrowser = document.getElementById('terminalBrowser');
  if (!container) return;

  const codeLines = [
    { text: '<!DOCTYPE html>',                    cls: 'tc-tag'  },
    { text: '<html lang="en">',                   cls: 'tc-tag'  },
    { text: '<head>',                             cls: 'tc-tag'  },
    { text: '  <!-- Client Project -->',          cls: 'tc-comm' },
    { text: '  <meta charset="UTF-8">',          cls: 'tc-tag'  },
    { text: '  <title>YourVision</title>',        cls: 'tc-tag'  },
    { text: '</head>',                            cls: 'tc-tag'  },
    { text: '<body>',                             cls: 'tc-tag'  },
    { text: '',                                   cls: ''        },
    { text: '  <section class="hero">',          cls: 'tc-tag'  },
    { text: '    <h1>Your Idea ✓</h1>',          cls: 'tc-text' },
    { text: '    <p>Design → Build → Deploy</p>',cls: 'tc-text' },
    { text: '    <button>Go Live 🚀</button>',    cls: 'tc-val'  },
    { text: '  </section>',                      cls: 'tc-tag'  },
    { text: '',                                   cls: ''        },
    { text: '</body>',                            cls: 'tc-tag'  },
    { text: '</html>',                            cls: 'tc-tag'  },
  ];

  const deployLog = [
    { text: '$ npm run build',                    cls: 'tc-comm' },
    { text: '  ▶ Compiling assets...',            cls: 'tc-attr' },
    { text: '  ✓ Build complete (0.9s)',           cls: 'tc-tag'  },
    { text: '',                                   cls: ''        },
    { text: '$ cloudflare deploy --prod',         cls: 'tc-comm' },
    { text: '  ▶ Uploading to CDN...',            cls: 'tc-attr' },
    { text: '  ✓ SSL certificate active',         cls: 'tc-tag'  },
    { text: '  ✓ DNS propagated worldwide',       cls: 'tc-tag'  },
    { text: '',                                   cls: ''        },
    { text: '🚀 Live → your-vision-to-life.com', cls: 'tc-val'  },
  ];

  function showScreen(el) {
    [screenCode, screenDeploy, screenBrowser].forEach(s => {
      if (!s) return;
      s.classList.remove('ts-active');
      s.style.display = 'none';
    });
    el.style.display = 'block';
    requestAnimationFrame(() => el.classList.add('ts-active'));
  }

  function typeLines(lines, el, charMs, lineMs, done) {
    let li = 0, ci = 0, span = null;
    function next() {
      if (li >= lines.length) { setTimeout(done, 300); return; }
      const line = lines[li];
      if (ci === 0) {
        span = document.createElement('span');
        if (line.cls) span.className = line.cls;
        el.appendChild(span);
      }
      if (ci < line.text.length) {
        span.textContent += line.text[ci++];
        el.parentElement.scrollTop = el.parentElement.scrollHeight;
        setTimeout(next, charMs);
      } else {
        el.appendChild(document.createTextNode('\n'));
        li++; ci = 0; span = null;
        el.parentElement.scrollTop = el.parentElement.scrollHeight;
        setTimeout(next, line.text === '' ? 55 : lineMs);
      }
    }
    next();
  }

  function runCycle() {
    container.innerHTML = '';
    if (deployEl) deployEl.innerHTML = '';

    // Phase 1 — type the HTML code
    showScreen(screenCode);
    typeLines(codeLines, container, 26, 75, () => {

      // Phase 2 — deploy log
      setTimeout(() => {
        showScreen(screenDeploy);
        typeLines(deployLog, deployEl, 20, 140, () => {

          // Phase 3 — browser preview
          setTimeout(() => {
            showScreen(screenBrowser);
            // loop back
            setTimeout(runCycle, 3200);
          }, 500);
        });
      }, 500);
    });
  }

  runCycle();
})();



// ── Contact form submit (Formspree) ──────────────────────────
(function initForm() {
  const form = $('#contactForm');
  if (!form) return;
  const btn = form.querySelector('.btn-primary');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const orig = btn.textContent;
    btn.textContent = 'Sending…';
    btn.disabled = true;

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      });

      if (res.ok) {
        btn.textContent = 'Message Sent ✓';
        btn.style.background = btn.style.borderColor = '#16a34a';
        form.reset();
        setTimeout(() => {
          btn.textContent = orig;
          btn.style.background = btn.style.borderColor = '';
          btn.disabled = false;
        }, 3500);
      } else {
        throw new Error('Failed');
      }
    } catch {
      btn.textContent = 'Failed — try emailing directly';
      btn.style.background = btn.style.borderColor = '#dc2626';
      setTimeout(() => {
        btn.textContent = orig;
        btn.style.background = btn.style.borderColor = '';
        btn.disabled = false;
      }, 3500);
    }
  });
})();
