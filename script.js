/* =========================================================================
   AL MADINA TRADERS — script.js
   Version 1.0 — Navigation + Hero
   Modern ES6+. Cached DOM queries. Passive listeners. No global pollution.
   Helper functions here (throttle, revealOnScroll) are written to be reused
   by later sections — do not duplicate them elsewhere.
   ========================================================================= */

(() => {
  'use strict';

  /* =======================================================================
     DOM CACHE
     ======================================================================= */
  const header = document.getElementById('siteHeader');
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileNavLinks = mobileMenu ? mobileMenu.querySelectorAll('.mobile-nav-link') : [];
  const body = document.body;

  /* =======================================================================
     HELPERS (reusable across future sections)
     ======================================================================= */

  /** Throttle a function to run at most once per animation frame. */
  const throttleRaf = (fn) => {
    let ticking = false;
    return (...args) => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        fn(...args);
        ticking = false;
      });
    };
  };

  /**
   * Observe elements with a given selector and add `.is-visible` once
   * they enter the viewport. Reusable by every future scroll-reveal
   * section (About, Products, Testimonials, etc.) — just pass a selector.
   */
  const revealOnScroll = (selector, { threshold = 0.2, rootMargin = '0px 0px -8% 0px' } = {}) => {
    const targets = document.querySelectorAll(selector);
    if (!targets.length) return;

    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin }
    );

    targets.forEach((el) => observer.observe(el));
  };

  /* =======================================================================
     HEADER — solid background after scrolling past the hero threshold
     ======================================================================= */
  const SCROLL_THRESHOLD = 24;

  const updateHeaderState = () => {
    const isScrolled = window.scrollY > SCROLL_THRESHOLD;
    header.classList.toggle('is-scrolled', isScrolled);
  };

  if (header) {
    updateHeaderState();
    window.addEventListener('scroll', throttleRaf(updateHeaderState), { passive: true });
  }

  /* =======================================================================
     MOBILE MENU — animated hamburger, full-screen staggered overlay
     ======================================================================= */
  const setMenuState = (isOpen) => {
    hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
    hamburgerBtn.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    mobileMenu.classList.toggle('is-open', isOpen);
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    body.style.overflow = isOpen ? 'hidden' : '';
  };

  if (hamburgerBtn && mobileMenu) {
    hamburgerBtn.addEventListener('click', () => {
      const isOpen = hamburgerBtn.getAttribute('aria-expanded') === 'true';
      setMenuState(!isOpen);
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    // Close on Escape for keyboard users
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && hamburgerBtn.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
        hamburgerBtn.focus();
      }
    });

    // Close automatically if resized past the mobile breakpoint
    window.addEventListener(
      'resize',
      throttleRaf(() => {
        if (window.innerWidth > 1024 && hamburgerBtn.getAttribute('aria-expanded') === 'true') {
          setMenuState(false);
        }
      }),
      { passive: true }
    );
  }

  /* =======================================================================
     ACTIVE NAV LINK — sync .is-active with the section in view
     (currently only "Home" exists; this scales automatically as sections
     are appended in later builds)
     ======================================================================= */
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { threshold: 0.5 }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* =======================================================================
     INIT reveal-on-scroll for future sections (no-ops today since the
     hero uses its own load-in animation, not scroll-triggered reveal)
     ======================================================================= */
  revealOnScroll('.scroll-reveal');
})();
