/**
 * ALFRED E. WILLIAMS — ATLAS STUDIO UI & MOTION ENGINE (js/components.js)
 * Features:
 *  - 8-Minute Timed 6-Column Shutter Preloader (localStorage timestamp cooldown)
 *  - Floating Gooey/Metaball Pill Navigation + Sliding White Active Pill + Icons
 *  - Kismet-Style Edge-to-Edge Menu Drawer (grouped numbered nav + Light/Dark toggle)
 *  - GSAP ScrollTrigger On-Page Transitions (Parallax, Pin, Pixelated Dissolve, Sticky Reveal)
 *  - Native View Transitions + clean curtain fallback
 *  - Kismet-Style Expandable Alfred AI Assistant + Copy/Feedback + WhatsApp Handoff
 *  - Interactive Halftone Dot-Matrix Footer Wordmark
 */

(function () {
  'use strict';

  const THEME_KEY = 'alfred_portfolio_theme';
  const PRELOADER_KEY = 'aw_preloader_last_shown';
  const PRELOADER_COOLDOWN_MS = 8 * 60 * 1000; // 8 minutes (within 7–10 min range)

  const root = document.documentElement;
  const isSubfolder = window.location.pathname.includes('/case-studies/') || window.location.href.includes('/case-studies/');
  const rootPrefix = isSubfolder ? '../' : '';
  const prefersReduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Apply persisted theme (light default matching Atlas canvas)
  const savedTheme = localStorage.getItem(THEME_KEY);
  root.setAttribute('data-theme', savedTheme === 'dark' ? 'dark' : 'light');

  // --------------------------------------------------------------------------
  // 1. THEME CONTROLLER (Lives inside Kismet-Style Menu Drawer)
  // --------------------------------------------------------------------------
  function updateThemeToggleUI() {
    const isDark = root.getAttribute('data-theme') === 'dark';
    const sunIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`;
    const moonIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

    document.querySelectorAll('.drawer-theme-circle, .nb-theme-circle').forEach(btn => {
      btn.innerHTML = isDark ? sunIcon : moonIcon;
      btn.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    });

    document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
      btn.innerHTML = isDark ? `${sunIcon}<span>Light mode</span>` : `${moonIcon}<span>Dark mode</span>`;
    });
  }

  function toggleTheme() {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
    updateThemeToggleUI();
    // Refresh pixelated dissolve fill colors so dark/light switches stay crisp
    document.querySelectorAll('[data-st-03-pixels]').forEach(el => el.remove());
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.getAll().forEach(st => {
        if (st.vars && st.vars._awPixel) st.kill();
      });
      sectionTransition03();
      ScrollTrigger.refresh();
    }
  }

  function bindThemeToggles() {
    updateThemeToggleUI();
    document.querySelectorAll('.theme-toggle-btn, .drawer-theme-circle, .nb-theme-circle').forEach(btn => {
      if (btn.dataset.bound === '1') return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', toggleTheme);
    });
  }

  // --------------------------------------------------------------------------
  // 2. 8-MINUTE TIMED 6-COLUMN SHUTTER PRELOADER
  // --------------------------------------------------------------------------
  function releaseHeroSpread() {
    document.querySelectorAll('.hero-fan-strip').forEach(strip => {
      strip.classList.remove('is-stowed');
      strip.classList.add('is-spread');
    });
    window.dispatchEvent(new CustomEvent('sitePreloaded'));
  }

  function ensurePreloaderMarkup() {
    let el = document.getElementById('sitePreloader');
    if (el) return el;
    el = document.createElement('div');
    el.className = 'site-preloader';
    el.id = 'sitePreloader';
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', 'Skip intro animation');
    el.innerHTML = `
      <div class="spl-cols" aria-hidden="true">
        <div class="spl-col" style="--i:0"></div>
        <div class="spl-col" style="--i:1"></div>
        <div class="spl-col" style="--i:2"></div>
        <div class="spl-col" style="--i:3"></div>
        <div class="spl-col" style="--i:4"></div>
        <div class="spl-col" style="--i:5"></div>
      </div>
      <div class="spl-center">
        <div class="spl-logo-mark" aria-hidden="true">
          <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 34L17.5 14L24 27L30.5 14L38 34" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="24" cy="12" r="2.6" fill="#E7FF25"/>
          </svg>
        </div>
        <div class="spl-track" aria-hidden="true"><div class="spl-track-fill"></div></div>
      </div>
    `;
    document.body.prepend(el);
    return el;
  }

  function initPreloader() {
    const existing = document.getElementById('sitePreloader');
    const fanStrip = document.querySelector('.hero-fan-strip');

    if (prefersReduced()) {
      if (existing) existing.classList.add('is-finished');
      root.classList.remove('splash-active');
      requestAnimationFrame(releaseHeroSpread);
      return;
    }

    const lastShown = Number(localStorage.getItem(PRELOADER_KEY) || 0);
    const elapsed = Date.now() - lastShown;
    const shouldShow = !lastShown || elapsed >= PRELOADER_COOLDOWN_MS;

    if (!shouldShow) {
      if (existing) existing.classList.add('is-finished');
      root.classList.remove('splash-active');
      requestAnimationFrame(releaseHeroSpread);
      return;
    }

    const preloader = existing || ensurePreloaderMarkup();
    preloader.classList.remove('is-finished', 'is-opening', 'is-skipping');
    root.classList.add('splash-active');
    if (fanStrip) fanStrip.classList.add('is-stowed');

    const fill = preloader.querySelector('.spl-track-fill');
    if (fill) fill.style.width = '0%';
    let progress = 0;
    let opened = false;

    const finishPreloader = (skip) => {
      if (opened) return;
      opened = true;
      localStorage.setItem(PRELOADER_KEY, String(Date.now()));
      if (fill) fill.style.width = '100%';
      if (skip) preloader.classList.add('is-skipping');
      preloader.classList.add('is-opening');
      root.classList.remove('splash-active');
      setTimeout(releaseHeroSpread, skip ? 160 : 340);
      setTimeout(() => {
        preloader.classList.add('is-finished');
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      }, skip ? 580 : 1220);
    };

    const timer = setInterval(() => {
      if (opened) { clearInterval(timer); return; }
      progress = Math.min(100, progress + 12);
      if (fill) fill.style.width = progress + '%';
      if (progress >= 100) {
        clearInterval(timer);
        setTimeout(() => finishPreloader(false), 160);
      }
    }, 80);

    preloader.addEventListener('click', () => {
      clearInterval(timer);
      finishPreloader(true);
    }, { once: true });
  }

  // --------------------------------------------------------------------------
  // 3. FLOATING GOOEY PILL NAVBAR + SLIDING WHITE ACTIVE PILL
  // --------------------------------------------------------------------------
  function positionActivePill() {
    const menu = document.querySelector('.nb-nav-pill .nav-menu');
    const pill = document.querySelector('.nb-nav-pill .nav-active-pill');
    if (!menu || !pill) return;

    const activeLink = menu.querySelector(':scope > li > .nav-link.active');
    if (!activeLink) {
      pill.style.opacity = '0';
      return;
    }

    const menuRect = menu.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    if (linkRect.width === 0) return;

    pill.style.width = `${linkRect.width}px`;
    pill.style.transform = `translateX(${linkRect.left - menuRect.left}px)`;
    pill.classList.add('is-ready');
  }

  function initAtlasNav() {
    const menu = document.querySelector('.nb-nav-pill .nav-menu');
    if (menu && !menu.querySelector('.nav-active-pill')) {
      const pill = document.createElement('span');
      pill.className = 'nav-active-pill';
      pill.setAttribute('aria-hidden', 'true');
      menu.prepend(pill);
    }

    requestAnimationFrame(positionActivePill);
    setTimeout(positionActivePill, 180);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(positionActivePill);
    }
    window.addEventListener('resize', positionActivePill, { passive: true });

    document.querySelectorAll('.nav-item-dropdown > .nav-link-dropdown').forEach(trigger => {
      trigger.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          const parent = trigger.parentElement;
          const isOpen = parent.classList.toggle('is-open');
          trigger.setAttribute('aria-expanded', String(isOpen));
        }
      });
    });

    document.addEventListener('click', e => {
      if (!e.target.closest('.nav-item-dropdown')) {
        document.querySelectorAll('.nav-item-dropdown.is-open').forEach(el => {
          el.classList.remove('is-open');
          el.querySelector('.nav-link-dropdown')?.setAttribute('aria-expanded', 'false');
        });
      }
    });

    document.querySelectorAll('.nb-brand-circle[data-splash-target]').forEach(link => {
      link.addEventListener('click', e => {
        const path = window.location.pathname.split('/').pop() || 'index.html';
        if (path === 'index.html' || path === '') {
          e.preventDefault();
          localStorage.removeItem(PRELOADER_KEY);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // 4. SCROLL PROGRESS BAR
  // --------------------------------------------------------------------------
  function initScrollProgress() {
    let bar = document.querySelector('.scroll-progress-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'scroll-progress-bar';
      document.body.appendChild(bar);
    }

    const update = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = `${total > 0 ? Math.min(100, (scrollY / total) * 100) : 0}%`;
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // --------------------------------------------------------------------------
  // 5. KISMET-STYLE EDGE-TO-EDGE MENU DRAWER (GROUPED NUMBERED NAV)
  // --------------------------------------------------------------------------
  const allProjects = [
    { title: 'Kismet Global Foundation', category: 'Web & Social', year: '2026', link: 'case-studies/kismet-global-foundation.html' },
    { title: 'CELPIP Architect', category: 'EdTech Suite', year: '2026', link: 'case-studies/celpip-architect.html' },
    { title: 'Renalytica Platform', category: 'Full-Stack & Data', year: '2026', link: 'case-studies/renalytica.html' },
    { title: 'AXiA Active Storefront', category: 'E-Commerce', year: '2024', link: 'case-studies/axia-active.html' },
    { title: 'GoFar International Academy', category: 'Web Architecture', year: '2023', link: 'case-studies/gofar-academy.html' },
    { title: 'My WORLD of Literature', category: 'Literary Journal', year: '2016–2019', link: 'case-studies/twol-literature.html' },
    { title: 'SimFitness Planner', category: 'Web App', year: '2024', link: 'case-studies/simfitness.html' },
    { title: 'IELTS Speaking Assessment', category: 'EdTech Tool', year: '2024', link: 'case-studies/otec-ielts.html' },
    { title: '9jaProQuiz Learning App', category: 'EdTech App', year: '2024', link: 'case-studies/9japroquiz.html' },
    { title: 'WC Social Media Calendar', category: 'Content Ops', year: '2024', link: 'case-studies/wcsocial-calendar.html' },
    { title: 'HealthBay Wellness Platform', category: 'Healthcare Web', year: '2024', link: 'case-studies/healthbay.html' },
    { title: 'Tim Milehin Portfolio', category: 'Client Portfolio', year: '2024', link: 'case-studies/timmilehin.html' },
    { title: 'PCNI Report (145 Pages)', category: 'Policy Editing', year: '2016', link: 'works.html#worksGrid' },
    { title: 'Wilbert Edu Consult', category: 'Web Walkthrough', year: '2024', link: 'works.html#worksGrid' }
  ];

  function initDirectoryDrawer() {
    let drawer = document.querySelector('.directory-drawer');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.className = 'directory-drawer';
      drawer.innerHTML = `
        <div class="drawer-backdrop"></div>
        <aside class="drawer-panel" role="dialog" aria-modal="true" aria-label="Site Navigation Menu">
          <div class="drawer-header">
            <div class="drawer-brand-row">
              <span class="drawer-brand-mark" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 48 48" fill="none"><path d="M10 34L17.5 14L24 27L30.5 14L38 34" stroke="#F9F9F9" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="12" r="3" fill="#E7FF25"/></svg>
              </span>
              <div>
                <div class="drawer-title">Alfred E. Williams</div>
                <div class="drawer-subtitle">WEB · AI · EDITORIAL</div>
              </div>
            </div>
            <div class="drawer-header-actions">
              <button type="button" class="drawer-theme-circle" aria-label="Toggle color theme"></button>
              <button type="button" class="drawer-close-btn" aria-label="Close menu">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
          </div>

          <div class="drawer-body">
            <div class="drawer-group-label">Core Pages</div>
            <a href="${rootPrefix}index.html" class="drawer-nav-row"><span class="drawer-nav-left"><span class="drawer-nav-num">01</span><span class="drawer-nav-name">Home</span></span><span class="drawer-nav-arrow">→</span></a>
            <a href="${rootPrefix}works.html" class="drawer-nav-row"><span class="drawer-nav-left"><span class="drawer-nav-num">02</span><span class="drawer-nav-name">Selected Works</span></span><span class="drawer-nav-badge">14</span></a>
            <a href="${rootPrefix}services.html" class="drawer-nav-row"><span class="drawer-nav-left"><span class="drawer-nav-num">03</span><span class="drawer-nav-name">Services &amp; Pricing</span></span><span class="drawer-nav-badge">6 Suites</span></a>
            <a href="${rootPrefix}brands.html" class="drawer-nav-row"><span class="drawer-nav-left"><span class="drawer-nav-num">04</span><span class="drawer-nav-name">Brands &amp; Social</span></span><span class="drawer-nav-arrow">→</span></a>

            <div class="drawer-group-label">Training &amp; Insights</div>
            <a href="${rootPrefix}training.html" class="drawer-nav-row"><span class="drawer-nav-left"><span class="drawer-nav-num">05</span><span class="drawer-nav-name">Training &amp; Academy</span></span><span class="drawer-nav-badge">Live</span></a>
            <a href="${rootPrefix}about.html" class="drawer-nav-row"><span class="drawer-nav-left"><span class="drawer-nav-num">06</span><span class="drawer-nav-name">About Me</span></span><span class="drawer-nav-arrow">→</span></a>
            <a href="${rootPrefix}testimonials.html" class="drawer-nav-row"><span class="drawer-nav-left"><span class="drawer-nav-num">07</span><span class="drawer-nav-name">Testimonials</span></span><span class="drawer-nav-badge">5 Verified</span></a>
            <a href="${rootPrefix}blog.html" class="drawer-nav-row"><span class="drawer-nav-left"><span class="drawer-nav-num">08</span><span class="drawer-nav-name">Blog &amp; Essays</span></span><span class="drawer-nav-badge">12</span></a>
            <a href="${rootPrefix}contact.html" class="drawer-nav-row"><span class="drawer-nav-left"><span class="drawer-nav-num">09</span><span class="drawer-nav-name">Contact &amp; Booking</span></span><span class="drawer-nav-arrow">→</span></a>

            <div class="drawer-group-label">New &amp; Featured</div>
            <a href="${rootPrefix}case-studies/kismet-global-foundation.html" class="drawer-nav-row"><span class="drawer-nav-left"><span class="drawer-nav-num">10</span><span class="drawer-nav-name">Kismet Global Foundation</span></span><span class="drawer-nav-badge">New</span></a>
            <a href="${rootPrefix}case-studies/celpip-architect.html" class="drawer-nav-row"><span class="drawer-nav-left"><span class="drawer-nav-num">11</span><span class="drawer-nav-name">CELPIP Architect</span></span><span class="drawer-nav-badge">New</span></a>

            <details class="drawer-more-projects">
              <summary><span>Browse All Projects (14)</span><span>+</span></summary>
              <div class="drawer-list">
                ${allProjects.map((p, i) => `
                  <a class="directory-row" href="${rootPrefix}${p.link}">
                    <div class="directory-row-left">
                      <span class="directory-index">${String(i + 1).padStart(2, '0')}</span>
                      <span class="directory-name">${p.title}</span>
                    </div>
                    <span class="directory-category">${p.category} · ${p.year}</span>
                  </a>
                `).join('')}
              </div>
            </details>
          </div>

          <div class="drawer-footer">
            <div class="drawer-footer-ctas">
              <a href="https://wa.me/2348176939974?text=Hello%20Alfred%2C%20I%20would%20like%20to%20discuss%20a%20project." target="_blank" rel="noopener" class="drawer-wa-btn">WhatsApp ↗</a>
              <a href="${rootPrefix}contact.html#book-call" class="btn btn-lime btn-sm" style="width:100%;">Book a Call →</a>
            </div>
            <div class="drawer-footer-meta">Lagos, Nigeria · Working Worldwide</div>
          </div>
        </aside>
      `;
      document.body.appendChild(drawer);
    }

    bindThemeToggles();

    const openDrawer = () => {
      drawer.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    };
    const closeDrawer = () => {
      drawer.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    document.querySelectorAll('.menu-trigger-btn, .directory-trigger-btn, .nb-menu-btn').forEach(btn => {
      btn.addEventListener('click', openDrawer);
    });
    drawer.querySelector('.drawer-close-btn')?.addEventListener('click', closeDrawer);
    drawer.querySelector('.drawer-backdrop')?.addEventListener('click', closeDrawer);
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer();
    });
  }

  // --------------------------------------------------------------------------
  // 6. ONE-CLICK EMAIL COPY
  // --------------------------------------------------------------------------
  function initCopyEmail() {
    document.querySelectorAll('[data-copy-email]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        const email = btn.getAttribute('data-copy-email') || 'officialwilliamsae@gmail.com';
        navigator.clipboard?.writeText(email).then(() => {
          const prev = btn.innerHTML;
          btn.innerHTML = `<span>Copied!</span> <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#E7FF25" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>`;
          setTimeout(() => { btn.innerHTML = prev; }, 2200);
        });
      });
    });
  }

  // --------------------------------------------------------------------------
  // 7. NATIVE VIEW TRANSITIONS + FALLBACK CURTAIN
  // --------------------------------------------------------------------------
  function initPageTransitions() {
    let curtain = document.getElementById('pageCurtain');
    if (!curtain) {
      curtain = document.createElement('div');
      curtain.className = 'page-transition-curtain';
      curtain.id = 'pageCurtain';
      curtain.setAttribute('aria-hidden', 'true');
      curtain.innerHTML = `
        <svg class="curtain-mark" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="24" cy="24" r="21" stroke="currentColor" stroke-width="2" opacity="0.3"/>
          <path d="M13 33L20.5 15L24.5 24.5L28.5 15L35 33" stroke="#E7FF25" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `;
      document.body.appendChild(curtain);
    }

    window.addEventListener('pageshow', () => curtain.classList.remove('is-active'));
    const supportsNativeVT = CSS.supports && CSS.supports('view-transition-name', 'x');

    document.addEventListener('click', e => {
      const link = e.target.closest('a');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href) return;
      if (link.target === '_blank' || link.hasAttribute('download') || link.hasAttribute('data-splash-target') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return;

      if (href.startsWith('#')) {
        const target = href.slice(1) ? document.getElementById(href.slice(1)) : null;
        if (target) {
          e.preventDefault();
          window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 88, behavior: 'smooth' });
          history.pushState(null, '', href);
        }
        return;
      }

      if (link.hostname && link.hostname !== window.location.hostname) return;
      if (supportsNativeVT) return;

      e.preventDefault();
      curtain.classList.add('is-active');
      setTimeout(() => { window.location.href = href; }, 220);
    });
  }

  // --------------------------------------------------------------------------
  // 8. HERO KINETIC WORD ROTATOR
  // --------------------------------------------------------------------------
  function initHeroRotator() {
    const el = document.querySelector('[data-rotate-words]');
    if (!el || prefersReduced()) return;

    const words = el.getAttribute('data-rotate-words').split('|').map(s => s.trim()).filter(Boolean);
    if (words.length < 2) return;

    let wordIdx = 0;
    let charIdx = words[0].length;
    let deleting = false;

    const tick = () => {
      const current = words[wordIdx];
      if (!deleting) {
        charIdx++;
        el.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
          deleting = true;
          setTimeout(tick, 2200);
          return;
        }
        setTimeout(tick, 62);
      } else {
        charIdx--;
        el.textContent = current.slice(0, Math.max(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          wordIdx = (wordIdx + 1) % words.length;
          setTimeout(tick, 280);
          return;
        }
        setTimeout(tick, 34);
      }
    };

    setTimeout(() => { deleting = true; tick(); }, 2800);
  }

  // --------------------------------------------------------------------------
  // 9. GSAP SECTION TRANSITIONS (PARALLAX, PIN, REVEAL & PIXELATED DISSOLVE)
  // --------------------------------------------------------------------------
  function sectionTransition01() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined' || prefersReduced()) return;
    const isMobile = window.matchMedia('(max-width: 768px)').matches;

    const getOverlay = (section, color) => {
      let overlay = section.querySelector('[data-st-overlay-el]');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.setAttribute('data-st-overlay-el', '');
        overlay.setAttribute('aria-hidden', 'true');
        section.append(overlay);
      }
      if (getComputedStyle(section).position === 'static') section.style.position = 'relative';
      section.style.isolation = 'isolate';
      Object.assign(overlay.style, {
        position: 'absolute',
        inset: '0',
        zIndex: '2',
        pointerEvents: 'none',
        background: color,
        opacity: '0',
        willChange: 'opacity'
      });
      return overlay;
    };

    document.querySelectorAll('[data-st-01]').forEach(section => {
      const configuredMode = section.getAttribute('data-st-01') || 'parallax';
      const y = parseFloat(section.dataset.stY || (configuredMode === 'reveal' ? '140' : '220')) || 0;
      const opacityRaw = parseFloat(section.dataset.stOpacity || '');
      const opacity = Number.isNaN(opacityRaw) ? null : Math.max(0, Math.min(1, opacityRaw));
      const overlayColor = section.dataset.stOverlay || '#0E0E0E';

      if (configuredMode === 'reveal') {
        if (isMobile) return; // Keep mobile scrolling silky & non-sticky
        const prev = section.previousElementSibling;
        if (!prev) return;
        gsap.set(prev, { zIndex: 2, position: 'relative' });
        gsap.set(section, { zIndex: 1, position: 'relative' });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: prev,
            start: 'bottom bottom',
            end: () => `+=${Math.min(section.offsetHeight, 520)}`,
            scrub: true
          }
        });
        tl.fromTo(section, { y: -Math.min(y, 120) }, { y: 0, ease: 'none', force3D: true }, 0);
        if (opacity !== null) {
          const ov = getOverlay(section, overlayColor);
          gsap.set(ov, { opacity });
          tl.to(ov, { opacity: 0, ease: 'none' }, 0);
        }
        return;
      }

      const next = section.nextElementSibling;
      if (!next) return;
      gsap.set(next, { zIndex: 3, position: 'relative' });

      if (configuredMode === 'pin') {
        ScrollTrigger.create({
          trigger: next,
          start: 'top bottom',
          end: 'top top',
          pin: section,
          pinSpacing: false
        });
        return;
      }

      const travel = isMobile ? Math.round(y * 0.3) : y;
      const st = {
        trigger: next,
        start: 'top bottom',
        end: 'top top',
        scrub: true
      };
      const tl = gsap.timeline({ scrollTrigger: st });
      tl.to(section, { y: travel, ease: 'none', force3D: true }, 0);
      if (opacity !== null) {
        const ov = getOverlay(section, overlayColor);
        tl.to(ov, { opacity, ease: 'none' }, 0);
      }
    });
  }

  function sectionTransition03() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined' || prefersReduced()) return;
    const isMobile = window.matchMedia('(max-width: 768px)').matches;

    const isTransparent = v => !v || v === 'transparent' || v === 'rgba(0, 0, 0, 0)' || v === 'rgba(0,0,0,0)';
    const resolveBg = el => {
      for (const node of [el, el.parentElement, document.body, document.documentElement]) {
        if (!node) continue;
        const bg = getComputedStyle(node).backgroundColor;
        if (!isTransparent(bg)) return bg;
      }
      return '#F9F9F9';
    };
    const hash = i => {
      const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };

    document.querySelectorAll('[data-st-03]').forEach(section => {
      const mode = (section.dataset.stMode || 'cover') === 'reveal' ? 'reveal' : 'cover';
      const sibling = mode === 'reveal' ? section.previousElementSibling : section.nextElementSibling;
      if (!(sibling instanceof Element)) return;

      const deskCols = Math.max(8, parseInt(section.getAttribute('data-st-03') || '20', 10) || 20);
      const mobCols = Math.max(6, parseInt(section.dataset.stMobileResolution || String(Math.round(deskCols * 0.55)), 10) || 10);
      const cols = isMobile ? mobCols : deskCols;
      const spread = Math.max(2, parseInt(section.dataset.stSpread || '5', 10) || 5);
      const fillColor = section.dataset.stFillColor?.trim() || resolveBg(sibling);
      const layerHeight = section.dataset.stHeight || (isMobile ? '110px' : '180px');

      const cs = getComputedStyle(section);
      if (cs.position === 'static') section.style.position = 'relative';
      section.style.isolation = 'isolate';
      if (!['hidden', 'clip'].includes(cs.overflow)) section.style.overflow = 'hidden';

      const existing = section.querySelector('[data-st-03-pixels]');
      if (existing) existing.remove();

      const layer = document.createElement('div');
      layer.setAttribute('data-st-03-pixels', '');
      layer.setAttribute('aria-hidden', 'true');
      Object.assign(layer.style, {
        position: 'absolute',
        left: '0',
        right: '0',
        bottom: mode === 'reveal' ? 'auto' : '0',
        top: mode === 'reveal' ? '0' : 'auto',
        height: layerHeight,
        zIndex: '4',
        pointerEvents: 'none'
      });
      section.append(layer);

      const lw = Math.max(layer.offsetWidth, 1);
      const lh = Math.max(layer.offsetHeight, 1);
      const cellSize = lw / cols;
      const rows = Math.max(Math.ceil(lh / cellSize), 2);

      Object.assign(layer.style, {
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`
      });

      const cells = Array.from({ length: cols * rows }, () => {
        const span = document.createElement('span');
        Object.assign(span.style, {
          display: 'block',
          width: '100%',
          height: '100%',
          background: fillColor,
          backfaceVisibility: 'hidden'
        });
        layer.append(span);
        return span;
      });

      gsap.set(cells, { opacity: mode === 'reveal' ? 1 : 0 });
      const maxDelay = Math.max((rows - 1) + spread, 1);
      const delays = cells.map((_, i) => {
        const row = Math.floor(i / cols);
        const ord = mode === 'reveal' ? row : (rows - 1 - row);
        return (ord + hash(i) * spread) / maxDelay;
      });

      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: mode === 'reveal' ? 'top bottom' : 'bottom bottom+=12%',
          end: () => `+=${Math.max(lh * 1.45, 220)}`,
          scrub: 0.7,
          invalidateOnRefresh: true,
          _awPixel: true
        }
      }).to(cells, {
        duration: 0.08,
        opacity: mode === 'reveal' ? 0 : 1,
        stagger: i => delays[i]
      }, 0);
    });
  }

  function initScrollChoreography() {
    const hasGSAP = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';

    if (hasGSAP && !prefersReduced()) {
      gsap.registerPlugin(ScrollTrigger);

      // 1. Parallax, pin & sticky reveal transitions
      sectionTransition01();

      // 2. Scrubbed square pixel-grid dissolves
      sectionTransition03();

      // 3. Smooth staggered card/row entrances per container (each section triggers independently!)
      const containerStaggers = [
        ['.metrics-ribbon-grid', '.metric-card'],
        ['.atlas-work-grid', '.work-folder-card'],
        ['.atlas-services-list', '.atlas-service-row'],
        ['.process-pillars-grid', '.process-pillar-card'],
        ['.engine-8-grid', '.engine-8-card'],
        ['.works-grid', '.showcase-card'],
        ['.consultant-pricing-grid', '.consultant-pricing-card'],
        ['.contact-options-grid', '.contact-option-card'],
        ['.faq-accordion-list', '.faq-item, .faq-accordion-item'],
        ['.testimonial-bento-grid', '.tm-bento-card'],
        ['.about-practices-grid', '.about-practice-card'],
        ['.speaking-topics-grid', '.speaking-topic-card'],
        ['.track-grid', '.track-card']
      ];

      containerStaggers.forEach(([containerSel, itemSel]) => {
        document.querySelectorAll(containerSel).forEach(container => {
          const els = Array.from(container.querySelectorAll(itemSel));
          if (!els.length) return;
          els.forEach(el => el.classList.add('is-inview'));
          gsap.from(els, {
            y: 36,
            opacity: 0,
            duration: 0.72,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: container,
              start: 'top 86%',
              once: true
            }
          });
        });
      });

      // 3b. Section header reveals across all subpages
      document.querySelectorAll('.practice-pricing-header, .section-head, .atlas-section-header-split').forEach(head => {
        gsap.from(head, {
          y: 26,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: head,
            start: 'top 88%',
            once: true
          }
        });
      });

      // 3c. Clip-path curtain reveals on editorial photography frames
      document.querySelectorAll('[data-st-curtain], .editorial-illustration-frame').forEach(frame => {
        const innerImg = frame.querySelector('img');
        gsap.fromTo(frame, {
          clipPath: 'inset(10% 0% 0% 0% round 16px)',
          opacity: 0.65
        }, {
          clipPath: 'inset(0% 0% 0% 0% round 16px)',
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'clipPath,opacity',
          scrollTrigger: {
            trigger: frame,
            start: 'top 88%',
            once: true
          }
        });
        if (innerImg) {
          gsap.fromTo(innerImg, { scale: 1.08 }, {
            scale: 1,
            duration: 1.0,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: frame,
              start: 'top 88%',
              once: true
            }
          });
        }
      });

      // 4. Subtle parallax float on hero conveyor wrapper & founder portrait
      const fanWrap = document.querySelector('.hero-fan-wrap');
      if (fanWrap) {
        gsap.to(fanWrap, {
          y: -34,
          ease: 'none',
          scrollTrigger: {
            trigger: '.atlas-hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        });
      }

      document.querySelectorAll('.atlas-portrait-card img').forEach(img => {
        gsap.fromTo(img, { scale: 1.06, y: -16 }, {
          scale: 1,
          y: 16,
          ease: 'none',
          scrollTrigger: {
            trigger: img.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        });
      });

      // Catch remaining .scrolly-fade blocks cleanly
      document.querySelectorAll('.scrolly-fade:not(.is-inview)').forEach(el => {
        el.classList.add('is-inview');
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true
          }
        });
      });

      window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    } else {
      // Lightweight fallback without GSAP
      const revealEls = document.querySelectorAll('.scrolly-fade');
      if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-inview');
              obs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.08 });
        revealEls.forEach(el => obs.observe(el));
      } else {
        revealEls.forEach(el => el.classList.add('is-inview'));
      }
    }

    // Animated counters
    const counters = document.querySelectorAll('.counter-number[data-counter-target]');
    const runCounter = el => {
      const target = parseInt(el.getAttribute('data-counter-target'), 10);
      const suffix = el.getAttribute('data-counter-suffix') || '';
      if (isNaN(target)) return;
      const start = performance.now();
      const dur = 1100;
      const step = now => {
        const p = Math.min(1, (now - start) / dur);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target + suffix;
      };
      requestAnimationFrame(step);
    };
    if ('IntersectionObserver' in window) {
      const cObs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            cObs.unobserve(entry.target);
            runCounter(entry.target);
          }
        });
      }, { threshold: 0.25 });
      counters.forEach(el => cObs.observe(el));
    }

    // Winding lime SVG path drawn smoothly on scroll inside #003526 Process band
    const pathEl = document.querySelector('.atlas-winding-path');
    const band = document.querySelector('.atlas-process-band');
    if (pathEl && band && typeof pathEl.getTotalLength === 'function') {
      const len = pathEl.getTotalLength();
      pathEl.style.strokeDasharray = `${len}`;
      pathEl.style.strokeDashoffset = `${len}`;
      const draw = () => {
        const rect = band.getBoundingClientRect();
        const vh = window.innerHeight;
        const total = rect.height + vh * 0.4;
        const scrolled = Math.max(0, Math.min(total, vh * 0.85 - rect.top));
        const pct = Math.max(0, Math.min(1, scrolled / Math.max(1, total * 0.72)));
        pathEl.style.strokeDashoffset = `${len * (1 - pct)}`;
      };
      window.addEventListener('scroll', draw, { passive: true });
      draw();
    }
  }

  // --------------------------------------------------------------------------
  // 10. INTERACTIVE HALFTONE DOT-MATRIX FOOTER WORDMARK ("williams.")
  // --------------------------------------------------------------------------
  function initDotMatrixFooter() {
    document.querySelectorAll('.monumental-wordmark').forEach(container => {
      if (container.querySelector('canvas.dot-wordmark-canvas')) return;
      const word = (container.dataset.word || 'williams.').trim();
      container.innerHTML = '';

      const canvas = document.createElement('canvas');
      canvas.className = 'dot-wordmark-canvas';
      canvas.setAttribute('aria-label', word);
      container.appendChild(canvas);

      const ctx = canvas.getContext('2d');
      let dots = [];
      let pointer = { x: -9999, y: -9999, active: false };
      let rafId = null;
      let width = 0;
      let height = 0;

      const render = () => {
        ctx.clearRect(0, 0, width, height);
        const radius = 140;
        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          if (pointer.active) {
            const dist = Math.hypot(d.x - pointer.x, d.y - pointer.y);
            if (dist < radius) {
              const t = 1 - dist / radius;
              ctx.fillStyle = `rgb(${Math.round(249 - t * 18)},${Math.round(249 + t * 6)},${Math.round(249 - t * 212)})`;
              ctx.beginPath();
              ctx.arc(d.x, d.y, d.r * (1 + t * 0.42), 0, Math.PI * 2);
              ctx.fill();
              continue;
            }
          }
          ctx.fillStyle = 'rgba(249, 249, 249, 0.90)';
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      const buildDots = () => {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = Math.max(300, Math.floor(rect.width));
        height = Math.max(90, Math.floor(rect.height));
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const off = document.createElement('canvas');
        off.width = width;
        off.height = height;
        const octx = off.getContext('2d');
        octx.fillStyle = '#000000';
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';

        let fontSize = Math.floor(height * 0.92);
        octx.font = `700 ${fontSize}px Geist, Inter, Arial, sans-serif`;
        const measured = octx.measureText(word).width;
        if (measured > width * 0.94) {
          fontSize = Math.floor(fontSize * (width * 0.94) / measured);
          octx.font = `700 ${fontSize}px Geist, Inter, Arial, sans-serif`;
        }
        octx.fillText(word, width / 2, height / 2 + fontSize * 0.04);

        const data = octx.getImageData(0, 0, width, height).data;
        const step = width < 600 ? 6 : 9;
        dots = [];
        for (let y = Math.floor(step / 2); y < height; y += step) {
          for (let x = Math.floor(step / 2); x < width; x += step) {
            if (data[(y * width + x) * 4 + 3] > 110) dots.push({ x, y, r: step * 0.34 });
          }
        }
        render();
      };

      canvas.addEventListener('pointermove', e => {
        const rect = canvas.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
        if (!rafId) rafId = requestAnimationFrame(() => { rafId = null; render(); });
      });
      canvas.addEventListener('pointerleave', () => { pointer.active = false; render(); });
      if (window.ResizeObserver) new ResizeObserver(buildDots).observe(canvas);
      else window.addEventListener('resize', buildDots);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildDots);
      else buildDots();
    });
  }

  // --------------------------------------------------------------------------
  // 11. KISMET-STYLE EXPANDABLE ALFRED AI ASSISTANT + WHATSAPP HANDOFF
  // --------------------------------------------------------------------------
  function getAssistantReply(query) {
    const q = query.toLowerCase();

    if (/pric|cost|rate|how much|fee|budget|naira|₦|\$|package|charge|quote/.test(q)) {
      return `Here are Alfred's transparent rates:<br><br>
        • <strong>Corporate AI Training:</strong> ₦250k ($250) Exec 1-Day · ₦650k ($650) Team 2-Week · ₦1.25M/mo Advisory<br>
        • <strong>Web &amp; App Dev:</strong> ₦180k ($200) Landing Page · ₦450k ($500) Business Web App · ₦850k+ Custom<br>
        • <strong>Business Writing &amp; Decks:</strong> ₦95k Web Copy · ₦140k Company Profile · ₦180k Pitch Deck<br>
        • <strong>AI Humanizing &amp; Editing:</strong> ₦45k Essay/SOP · ₦65k Exec CV Suite · ₦220k Books<br>
        • <strong>Social Media Retainers:</strong> ₦120k–₦450k/mo<br>
        • <strong>IELTS / CELPIP / Admissions:</strong> ₦45k Diagnostic · ₦120k 4-Wk Accelerator · ₦250k Full Visa/Admissions<br><br>
        <a href="${rootPrefix}services.html">View all packages &amp; details →</a>`;
    }

    if (/celpip|ielts|exam|student|test prep|visa|admission|toefl|gre/.test(q)) {
      return `Alfred coaches standardized exams and global admissions with a <strong>90%+ approval rate</strong>, and built two live student practice suites:<br><br>
        • <a href="${rootPrefix}case-studies/celpip-architect.html">CELPIP Architect</a> (Writing, Speaking &amp; Reading timed practice for CLB 9–12)<br>
        • <a href="${rootPrefix}case-studies/otec-ielts.html">OTEC IELTS Speaking Diagnostic</a><br><br>
        Explore programs on <a href="${rootPrefix}ielts-prep.html">IELTS &amp; Test Prep →</a>`;
    }

    if (/kismet|ngo|foundation|social|instagram|marketing|retainer/.test(q)) {
      return `Alfred builds <strong>web platforms and manages multi-channel social media</strong> — including recent work for <a href="${rootPrefix}case-studies/kismet-global-foundation.html">Kismet Global Foundation</a>, Renalytica, AXiA Active, and GoFar Academy.<br><br>
        Retainers start at <strong>₦120k/mo</strong> (single platform), <strong>₦240k/mo</strong> (multi-platform + reels), and <strong>₦450k/mo</strong> (full digital ops &amp; web). <a href="${rootPrefix}brands.html">See brand ecosystems →</a>`;
    }

    if (/ai train|workshop|corporate|team|automation|chatgpt|claude/.test(q)) {
      return `Alfred delivers hands-on <strong>Corporate &amp; SME AI Training</strong> (on-site in Lagos/nationwide or live virtual) helping teams save 15+ hours weekly.<br><br>
        • Executive 1-Day Masterclass — <strong>₦250,000 / $250</strong><br>
        • Corporate Team 2-Week Sprint (up to 20 staff) — <strong>₦650,000 / $650</strong><br>
        • Chief AI Advisory Retainer — <strong>₦1,250,000 / $1,400/mo</strong><br><br>
        <a href="${rootPrefix}ai-training.html">Explore Corporate AI Training →</a>`;
    }

    if (/web|site|app|store|ecommerce|landing|renalytica|axia|gofar|work|portfolio|project/.test(q)) {
      return `Alfred engineers sub-100ms websites, web apps, and e-commerce platforms with 100% code ownership.<br><br>
        Highlights: <a href="${rootPrefix}case-studies/kismet-global-foundation.html">Kismet Global Foundation</a>, <a href="${rootPrefix}case-studies/celpip-architect.html">CELPIP Architect</a>, <a href="${rootPrefix}case-studies/renalytica.html">Renalytica</a>, and <a href="${rootPrefix}case-studies/axia-active.html">AXiA Active</a>.<br><br>
        <a href="${rootPrefix}works.html">Browse all 14 projects →</a>`;
    }

    if (/write|writing|pitch|deck|profile|proposal|humaniz|book|novel|cv|resume|linkedin/.test(q)) {
      return `Alfred offers persuasive business writing and 100% human manuscript polishing:<br><br>
        • <strong>Company Profile (Copy + Design):</strong> ₦140,000<br>
        • <strong>Investor Pitch Deck (Copy + Design):</strong> ₦180,000<br>
        • <strong>AI Humanizing &amp; Book Rewriting:</strong> ₦45k (essays) to ₦220k (books)<br>
        • <strong>Executive CV &amp; LinkedIn Suite:</strong> ₦65,000<br><br>
        <a href="${rootPrefix}business-writing.html">Business Writing →</a> · <a href="${rootPrefix}editorial-writing.html">Editorial &amp; Humanizing →</a>`;
    }

    if (/testimonial|review|recommend|feedback|linkedin|client say|what people say/.test(q)) {
      return `Alfred has <strong>5 verified LinkedIn recommendations</strong> from executives, exam clients, colleagues, and mentees:<br><br>
        • <strong>Sandra Adeniji</strong> (Managing Director, TOEFL Client)<br>
        • <strong>Arole Mustapha</strong> (BD &amp; Corporate Comms, SAT Client)<br>
        • <strong>Abidemi Abiodun Animashaun</strong> (People &amp; Corporate Partner, ECOM)<br>
        • <strong>Francis Oluwasemilore</strong> (Digital Marketing Strategist, GroCred)<br>
        • <strong>Olutobi Akande</strong> (Senior Commercial &amp; AdTech, Boomplay)<br><br>
        <a href="${rootPrefix}testimonials.html">Read all verified testimonials →</a>`;
    }

    if (/book|call|schedule|meet|contact|whatsapp|email|phone|speak/.test(q)) {
      return `You can reach Alfred directly:<br><br>
        • <strong>60-min strategy call:</strong> <a href="${rootPrefix}contact.html#book-call">Cal.com Scheduler →</a><br>
        • <strong>Email:</strong> officialwilliamsae@gmail.com<br>
        • <strong>Phone / WhatsApp:</strong> +234 817 693 9974`;
    }

    return `I can help with <strong>Services &amp; Pricing</strong>, <strong>Corporate AI Training</strong>, <strong>Web Development</strong>, <strong>Social Media Management</strong> (Kismet, Renalytica, AXiA), <strong>IELTS / CELPIP Prep</strong>, or <strong>booking a call</strong>.`;
  }

  function initAlfredAIAssistant() {
    if (document.getElementById('alfredAiFab')) return;

    let lastUserMessage = 'Hello Alfred, I am reaching out from your portfolio website.';
    const waBase = 'https://wa.me/2348176939974?text=';
    const nowTime = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

    const dock = document.createElement('div');
    dock.className = 'ai-chat-dock';
    dock.innerHTML = `
      <button type="button" class="ai-chat-fab" id="alfredAiFab" aria-label="Open Alfred AI Assistant" aria-expanded="false" aria-controls="alfredAiPanel">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
      </button>
      <button type="button" class="ai-chat-greeting" id="alfredAiGreeting">
        <span style="color:#E7FF25;">✦</span> Ask Alfred
      </button>
    `;

    const expandSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;
    const collapseSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;

    const panel = document.createElement('div');
    panel.className = 'ai-chat-panel';
    panel.id = 'alfredAiPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Alfred AI Assistant');
    panel.innerHTML = `
      <div class="ai-chat-header">
        <div class="ai-chat-header-info">
          <div class="ai-chat-avatar">AW</div>
          <div>
            <div class="ai-chat-title">Alfred AI</div>
            <div class="ai-chat-status"><span style="width:7px;height:7px;border-radius:50%;background:#16A34A;display:inline-block;"></span> Online</div>
          </div>
        </div>
        <div class="ai-chat-header-btns">
          <button type="button" class="ai-chat-icon-btn" id="alfredAiExpand" title="Expand chat window" aria-label="Expand chat window">${expandSvg}</button>
          <button type="button" class="ai-chat-icon-btn" id="alfredAiReset" title="Clear conversation" aria-label="Clear conversation">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
          </button>
          <button type="button" class="ai-chat-close" id="alfredAiClose" aria-label="Close assistant">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>
      </div>

      <div class="ai-chat-messages" id="alfredAiMessages"></div>

      <div class="ai-chips" id="alfredAiChips">
        <button type="button" class="ai-chip" data-q="What are your services and pricing?">Services &amp; Pricing</button>
        <button type="button" class="ai-chip" data-q="Tell me about Corporate AI Training">AI Training</button>
        <button type="button" class="ai-chip" data-q="Show me your web and brand projects">Recent Work</button>
        <button type="button" class="ai-chip" data-q="Tell me about IELTS and CELPIP prep">IELTS / CELPIP</button>
      </div>

      <form class="ai-chat-form" id="alfredAiForm">
        <input type="text" class="ai-chat-input" id="alfredAiInput" placeholder="Write your message..." autocomplete="off" />
        <button type="submit" class="ai-chat-send" aria-label="Send message">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
        </button>
      </form>

      <div class="ai-chat-actions">
        <a href="${rootPrefix}contact.html#book-call" class="ai-action-call">Book a free call →</a>
        <a href="${waBase}${encodeURIComponent(lastUserMessage)}" target="_blank" rel="noopener noreferrer" class="ai-action-wa" id="alfredAiWaLink">Continue on WhatsApp ↗</a>
      </div>
    `;

    document.body.appendChild(dock);
    document.body.appendChild(panel);

    const fab = document.getElementById('alfredAiFab');
    const greeting = document.getElementById('alfredAiGreeting');
    const expandBtn = document.getElementById('alfredAiExpand');
    const resetBtn = document.getElementById('alfredAiReset');
    const closeBtn = document.getElementById('alfredAiClose');
    const messages = document.getElementById('alfredAiMessages');
    const chips = document.getElementById('alfredAiChips');
    const form = document.getElementById('alfredAiForm');
    const input = document.getElementById('alfredAiInput');
    const waLink = document.getElementById('alfredAiWaLink');

    const appendMsg = (html, isUser) => {
      const wrap = document.createElement('div');
      wrap.className = `ai-msg-wrap ${isUser ? 'is-user' : 'is-bot'}`;

      const bubble = document.createElement('div');
      bubble.className = `ai-msg ${isUser ? 'is-user' : 'is-bot'}`;
      if (isUser) bubble.textContent = html;
      else bubble.innerHTML = html;

      const meta = document.createElement('div');
      meta.className = 'ai-msg-meta';
      if (isUser) {
        meta.textContent = nowTime();
      } else {
        meta.innerHTML = `
          <button type="button" class="ai-msg-tool ai-copy-btn" title="Copy reply" aria-label="Copy reply">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          </button>
          <button type="button" class="ai-msg-tool ai-like-btn" title="Helpful" aria-label="Helpful">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
          </button>
          <span>${nowTime()}</span>
        `;
        meta.querySelector('.ai-copy-btn').addEventListener('click', function () {
          navigator.clipboard?.writeText(bubble.innerText).then(() => {
            this.classList.add('is-active');
            setTimeout(() => this.classList.remove('is-active'), 1600);
          });
        });
        meta.querySelector('.ai-like-btn').addEventListener('click', function () {
          this.classList.toggle('is-active');
        });
      }

      wrap.append(bubble, meta);
      messages.appendChild(wrap);
      messages.scrollTop = messages.scrollHeight;
    };

    const seedGreeting = () => {
      messages.innerHTML = '';
      appendMsg(`Hi there 👋<br>How can I help you today? Ask about services, pricing, Corporate AI workshops, recent builds (Kismet Global Foundation, CELPIP Architect), or IELTS/CELPIP coaching.`, false);
      chips.classList.remove('is-hidden');
    };
    seedGreeting();

    const togglePanel = open => {
      const isOpen = typeof open === 'boolean' ? open : !panel.classList.contains('is-open');
      panel.classList.toggle('is-open', isOpen);
      fab.setAttribute('aria-expanded', String(isOpen));
      dock.style.visibility = isOpen ? 'hidden' : 'visible';
      if (isOpen) {
        greeting.classList.add('is-dismissed');
        setTimeout(() => input.focus(), 180);
      }
    };

    expandBtn.addEventListener('click', () => {
      const expanded = panel.classList.toggle('is-expanded');
      expandBtn.innerHTML = expanded ? collapseSvg : expandSvg;
      expandBtn.setAttribute('title', expanded ? 'Shrink chat window' : 'Expand chat window');
      expandBtn.setAttribute('aria-label', expanded ? 'Shrink chat window' : 'Expand chat window');
      messages.scrollTop = messages.scrollHeight;
    });

    resetBtn.addEventListener('click', seedGreeting);

    const handleQuestion = async text => {
      const clean = text.trim();
      if (!clean) return;
      lastUserMessage = `Hello Alfred, I asked your assistant: "${clean}"`;
      waLink.href = waBase + encodeURIComponent(lastUserMessage);
      chips.classList.add('is-hidden'); // Give full room to chat messages
      appendMsg(clean, true);
      input.value = '';

      if (window.ALFRED_AI_ENDPOINT) {
        try {
          const res = await fetch(window.ALFRED_AI_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: clean })
          });
          if (res.ok) {
            const data = await res.json();
            if (data && data.reply) { appendMsg(data.reply, false); return; }
          }
        } catch (_) {}
      }

      setTimeout(() => appendMsg(getAssistantReply(clean), false), 200);
    };

    fab.addEventListener('click', () => togglePanel(true));
    greeting.addEventListener('click', () => togglePanel(true));
    closeBtn.addEventListener('click', () => togglePanel(false));

    form.addEventListener('submit', e => {
      e.preventDefault();
      handleQuestion(input.value);
    });

    panel.querySelectorAll('.ai-chip').forEach(chip => {
      chip.addEventListener('click', () => handleQuestion(chip.getAttribute('data-q') || chip.textContent));
    });

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) togglePanel(false);
    });
  }

  // --------------------------------------------------------------------------
  // 12. BACK TO TOP BUTTON
  // --------------------------------------------------------------------------
  function initBackToTop() {
    let btn = document.getElementById('backToTopBtn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'backToTopBtn';
      btn.className = 'back-to-top-btn';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Back to top');
      btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`;
      document.body.appendChild(btn);
    }

    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.querySelectorAll('.ft-back-top').forEach(b => b.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' })));
    const toggle = () => btn.classList.toggle('is-visible', (window.scrollY || 0) > 420);
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();
  }

  // --------------------------------------------------------------------------
  // 12B. INTERACTIVE TESTIMONIALS SPOTLIGHT & CATEGORY FILTERS
  // --------------------------------------------------------------------------
  const VERIFIED_TESTIMONIALS = [
    {
      name: 'Sandra Adeniji',
      role: 'Managing Director',
      meta: 'June 9, 2022 · TOEFL Exam Client',
      photo: 'assets/testimonials/sandra-adeniji.jpg',
      linkedin: 'https://www.linkedin.com/in/williams-e-alfred/details/recommendations/?detailScreenTabIndex=0',
      quote: '“He teaches in such a way that you will understand fast. As a matter of fact, I only went for classes few times and I was able to get a high score… In all, he is a great teacher, he breaks everything down for easy understanding.”'
    },
    {
      name: 'Arole Mustapha',
      role: 'Business Development | Partnerships | Corporate Communications',
      meta: 'May 25, 2020 · SAT Prep Client',
      photo: 'assets/testimonials/arole-mustapha.jpg',
      linkedin: 'https://www.linkedin.com/in/williams-e-alfred/details/recommendations/?detailScreenTabIndex=0',
      quote: '“I was always looking forward to his classes because it was always a great session. He’s an English expert, and takes both undergraduates and graduates preparing for their international exams. Because of him, I had to find the book — No excuses.”'
    },
    {
      name: 'Abidemi Abiodun Animashaun',
      role: 'People and Corporate Partner | Global Mentor · ECOM Agroindustrial Corp. Ltd.',
      meta: 'December 30, 2019 · Academic & Professional Colleague',
      photo: 'assets/testimonials/abidemi-animashaun.jpg',
      linkedin: 'https://www.linkedin.com/in/williams-e-alfred/details/recommendations/?detailScreenTabIndex=0',
      quote: '“He is resilient, exceptionally creative, focused, and goal-driven. His dedication, attitude, and zeal for excellence are some of his unique qualities that makes him a reliable fellow who can be entrusted with responsibilities to deliver quality results.”'
    },
    {
      name: 'Francis (Timilehin) Oluwasemilore',
      role: 'Digital Marketing Strategist at GroCred',
      meta: 'November 15, 2017 · Mentee & Colleague',
      photo: 'assets/testimonials/francis-oluwasemilore.jpg',
      linkedin: 'https://www.linkedin.com/in/williams-e-alfred/details/recommendations/?detailScreenTabIndex=0',
      quote: '“When it comes to carving the “write” words for websites and all other (social) media spaces, Alfred is ingenious in the art of copy-writing… William Alfred is an excellent, self-motivated, astute and ardent scholar. He is fun to be with and profitable to deal with.”'
    },
    {
      name: 'Olutobi Akande',
      role: 'Senior Commercial & BD Professional | AdTech & Revenue Growth · Boomplay',
      meta: 'November 14, 2017 · Cross-Team Colleague',
      photo: 'assets/testimonials/olutobi-akande.jpg',
      linkedin: 'https://www.linkedin.com/in/williams-e-alfred/details/recommendations/?detailScreenTabIndex=0',
      quote: '“A seasoned writer with a creative mind, I Call him the Chinua Achebe of our time. Always thirsty for knowledge and perfection… If you need a perfect essay or an expert proof reader, Alfred is the man for the job.”'
    }
  ];

  function initTestimonialSpotlights() {
    document.querySelectorAll('[data-tm-spotlight]').forEach(card => {
      const stage = card.querySelector('.tm-quote-stage');
      const quoteEl = card.querySelector('.tm-quote-display');
      const avatarEl = card.querySelector('.tm-author-avatar');
      const nameEl = card.querySelector('.tm-author-name');
      const roleEl = card.querySelector('.tm-author-role');
      const metaEl = card.querySelector('.tm-author-meta');
      const liLink = card.querySelector('.tm-linkedin-link');
      const pills = Array.from(card.querySelectorAll('.tm-pill-btn'));
      const prevBtn = card.querySelector('[data-tm-prev]');
      const nextBtn = card.querySelector('[data-tm-next]');
      if (!stage || !quoteEl || !pills.length) return;

      let activeIdx = 0;
      const show = idx => {
        const nextIdx = (idx + VERIFIED_TESTIMONIALS.length) % VERIFIED_TESTIMONIALS.length;
        if (nextIdx === activeIdx && card.dataset.tmReady === '1') return;
        activeIdx = nextIdx;
        const item = VERIFIED_TESTIMONIALS[activeIdx];
        pills.forEach((p, i) => {
          const on = i === activeIdx;
          p.classList.toggle('is-active', on);
          p.setAttribute('aria-selected', String(on));
        });
        stage.classList.add('is-switching');
        setTimeout(() => {
          quoteEl.textContent = item.quote;
          if (avatarEl) {
            avatarEl.src = rootPrefix + item.photo;
            avatarEl.alt = item.name;
          }
          if (nameEl) nameEl.textContent = item.name;
          if (roleEl) roleEl.textContent = item.role;
          if (metaEl) metaEl.textContent = item.meta;
          if (liLink) {
            if (item.linkedin) {
              liLink.href = item.linkedin;
              liLink.style.display = 'inline-flex';
            } else {
              liLink.style.display = 'none';
            }
          }
          stage.classList.remove('is-switching');
        }, card.dataset.tmReady === '1' ? 190 : 0);
        card.dataset.tmReady = '1';
      };

      pills.forEach((p, i) => p.addEventListener('click', () => show(i)));
      prevBtn?.addEventListener('click', () => show(activeIdx - 1));
      nextBtn?.addEventListener('click', () => show(activeIdx + 1));
      card.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft') show(activeIdx - 1);
        if (e.key === 'ArrowRight') show(activeIdx + 1);
      });
      show(0);
    });

    // Category filter pills on testimonials.html
    document.querySelectorAll('[data-tm-filter-bar]').forEach(bar => {
      const targetGrid = document.querySelector(bar.getAttribute('data-tm-filter-bar') || '.testimonial-bento-grid');
      if (!targetGrid) return;
      const cards = Array.from(targetGrid.querySelectorAll('.tm-bento-card'));
      const btns = Array.from(bar.querySelectorAll('.tm-filter-pill'));
      btns.forEach(btn => {
        btn.addEventListener('click', () => {
          const filter = btn.getAttribute('data-filter') || 'all';
          btns.forEach(b => b.classList.toggle('is-active', b === btn));
          cards.forEach(c => {
            const cats = (c.getAttribute('data-category') || '').split(/\s+/);
            const show = filter === 'all' || cats.includes(filter);
            c.classList.toggle('is-hidden', !show);
            if (show && typeof gsap !== 'undefined' && !prefersReduced()) {
              gsap.fromTo(c, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: 'power2.out', clearProps: 'transform,opacity' });
            }
          });
          if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        });
      });
    });
  }

  // --------------------------------------------------------------------------
  // 8B. ATLAS-STYLE CONTINUOUS FLOWING HERO PROJECT CAROUSEL
  // --------------------------------------------------------------------------
  function initHeroCardFlow() {
    const strip = document.querySelector('.hero-fan-strip');
    if (!strip || prefersReduced()) return;
    const cards = Array.from(strip.querySelectorAll('.hero-fan-card'));
    const N = cards.length;
    if (N < 3) return;
    const faces = cards.map(c => c.querySelector('.hero-fan-face'));
    const mobileMQ = window.matchMedia('(max-width: 640px)');
    const centerIndex = 3.5; // Focal cluster starts across Renalytica & Kismet Global

    let cardW = cards[0].offsetWidth || 220;
    let gap = mobileMQ.matches ? 10 : 14;
    let stepPx = cardW + gap;

    const measure = () => {
      cardW = cards[0].offsetWidth || (mobileMQ.matches ? 170 : 220);
      gap = mobileMQ.matches ? 10 : 14;
      stepPx = cardW + gap;
    };

    let offset = 0;
    let speedFactor = 1;
    let targetSpeedFactor = 1;
    let scrollBoost = 0;
    let lastTime = 0;
    let lastScrollY = window.scrollY;
    let lastScrollT = performance.now();
    let touchLastX = null;
    let visible = true;
    let rafId = 0;

    const layout = () => {
      for (let i = 0; i < N; i++) {
        let pos = ((i - centerIndex - offset) % N + N) % N;
        if (pos >= N / 2) pos -= N;
        const x = pos * stepPx;
        const sy = 0.74 + 0.26 * Math.exp(-0.22 * pos * pos);
        const y = (1 - sy) * 18;
        const card = cards[i];
        card.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scaleY(${sy.toFixed(4)})`;
        card.style.zIndex = String(100 - Math.round(Math.abs(pos) * 10));
        if (faces[i]) {
          faces[i].style.transform = `scaleY(${(1 / sy).toFixed(4)})`;
        }
      }
    };

    const tick = (now) => {
      rafId = 0;
      if (!visible || document.hidden) { lastTime = 0; return; }
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0;
      lastTime = now;

      speedFactor += (targetSpeedFactor - speedFactor) * Math.min(1, 5 * dt);
      scrollBoost *= Math.pow(0.04, dt);
      if (Math.abs(scrollBoost) < 0.002) scrollBoost = 0;

      const baseSpeed = mobileMQ.matches ? 0.28 : 0.38; // slots / sec (~2.6s per card desktop)
      offset += (baseSpeed * speedFactor + scrollBoost) * dt;
      layout();
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && visible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    // Initial synchronous placement so there is zero flash at (0,0)
    measure();
    layout();
    startLoop();

    // Smooth hover slowdown (matches Atlas ~20% pace on pointer hover)
    strip.addEventListener('pointerenter', () => { targetSpeedFactor = 0.18; startLoop(); });
    strip.addEventListener('pointerleave', () => { targetSpeedFactor = 1; startLoop(); });

    // Organic scroll-velocity impulse
    window.addEventListener('scroll', () => {
      const now = performance.now();
      const y = window.scrollY;
      const v = (y - lastScrollY) / Math.max(8, now - lastScrollT);
      lastScrollY = y;
      lastScrollT = now;
      scrollBoost = Math.max(-1.4, Math.min(2.4, scrollBoost + v * 0.22));
      startLoop();
    }, { passive: true });

    // Mobile touch-swipe glide
    strip.addEventListener('touchstart', (e) => {
      touchLastX = e.touches[0].clientX;
    }, { passive: true });
    strip.addEventListener('touchmove', (e) => {
      if (touchLastX === null) return;
      const x = e.touches[0].clientX;
      const dx = touchLastX - x;
      touchLastX = x;
      if (stepPx > 0) {
        offset += dx / stepPx;
        scrollBoost = Math.max(-1.8, Math.min(2.4, scrollBoost + (dx / stepPx) * 4));
        layout();
      }
      startLoop();
    }, { passive: true });
    strip.addEventListener('touchend', () => { touchLastX = null; }, { passive: true });

    if (window.ResizeObserver) {
      new ResizeObserver(() => { measure(); layout(); }).observe(strip);
    } else {
      window.addEventListener('resize', () => { measure(); layout(); }, { passive: true });
    }
    mobileMQ.addEventListener('change', () => { measure(); layout(); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) startLoop();
      }, { threshold: 0 }).observe(strip);
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) startLoop();
    });
  }

  // --------------------------------------------------------------------------
  // 13. BOOTSTRAP
  // --------------------------------------------------------------------------
  const boot = () => {
    initPreloader();
    initAtlasNav();
    initScrollProgress();
    initDirectoryDrawer();
    initCopyEmail();
    initPageTransitions();
    initHeroRotator();
    initHeroCardFlow();
    initTestimonialSpotlights();
    initScrollChoreography();
    initDotMatrixFooter();
    initAlfredAIAssistant();
    initBackToTop();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
