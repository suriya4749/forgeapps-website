/* ==========================================================================
   FORGE APPS — SHARED PUBLIC SHELL & ANALYTICS
   Used across all public pages (header, mobile drawer, footer, analytics).
   ========================================================================== */
(function () {
  'use strict';

  // Coming from another page of this site: skip entrance animations, so only the nav pill moves.
  if (document.referrer.indexOf(location.origin + '/') === 0) document.documentElement.classList.add('arrived');

  // Admin ?preview=1 override
  if (/[?&]preview=1/.test(location.search)) {
    try {
      var pv = JSON.parse(localStorage.getItem('forge-preview') || 'null');
      if (pv && pv.apps) window.FORGE = pv;
    } catch (e) {}
  }

  var F = window.FORGE || { apps: [], updates: [] };
  var VIS = (F.apps || []).filter(function (a) { return !a.hidden; });
  var root = document.documentElement.getAttribute('data-root') || '';
  var page = document.documentElement.getAttribute('data-page') || '';
  var pageApp = document.documentElement.getAttribute('data-app') || '';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };
  var mqReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = !!(mqReduce && mqReduce.matches);
  if (mqReduce && mqReduce.addEventListener) mqReduce.addEventListener('change', function (e) { reduce = e.matches; });
  // One rAF-throttled wrapper for anything that must follow scrolling.
  var rafThrottle = function (fn) {
    var queued = false;
    return function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; fn(); });
    };
  };
  window.forgeRaf = rafThrottle;

  var STAGE_LABEL = {
    live: 'On Google Play',
    test: 'Closed testing',
    build: 'In development',
    idea: 'Planned'
  };

  var ICONS = {
    instagram: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    youtube: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-3.2.5-4.8s-.1-3.2-.5-4.8zM9.8 15.1V8.9l5.7 3.1z"/></svg>',
    facebook: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3.1h-3V8.5c0-.9.3-1.5 1.6-1.5h1.6V4.2c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.3H7.9v3.1h2.6V21z"/></svg>'
  };

  // Brand logo (Forge Apps Brand Kit v2.1): full horizontal logo, swapped for the compact cut on small screens (CSS).
  // theme 'light' = for light backgrounds, 'dark' = for dark backgrounds. SVGs include their own clear space.
  var LOGO = function (theme, h) {
    var dir = root + 'assets/brand/forgeapps-logo-horizontal-';
    return '<img class="brand-logo brand-logo-full" src="' + dir + theme + '.svg" alt="" width="' + Math.round(h * 4.298) + '" height="' + h + '">' +
      '<img class="brand-logo brand-logo-compact" src="' + dir + 'compact-' + theme + '.svg" alt="" width="' + Math.round(h * 4.424) + '" height="' + h + '">';
  };

  // file:// support for local previews
  if (location.protocol === 'file:') {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      var h = a.getAttribute('href');
      if (/^(https?:|mailto:|tel:|#|data:)/.test(h)) return;
      var m = h.match(/^([^#?]*)([?#].*)?$/), path = m[1], rest = m[2] || '';
      if (path === '' || path.slice(-1) === '/' || path === '.' || path === '..') {
        if (path === '.' || path === '..') path += '/';
        e.preventDefault();
        location.href = (path || './') + 'index.html' + rest;
      }
    }, true);
  }

  // ---------- Inject / Sync Header & Mobile Drawer ----------
  var headerHost = $('#site-header-host');
  if (headerHost) {
    var navItems = [
      { id: 'home', label: 'Home', href: root || './' },
      { id: 'apps', label: 'Products', href: root + 'apps/' },
      { id: 'ecosystem', label: 'Ecosystem', href: root + 'ecosystem/' },
      { id: 'about', label: 'About', href: root + 'about/' },
      { id: 'insights', label: 'Insights', href: root + 'insights/' },
      { id: 'contact', label: 'Contact', href: root + 'contact/' }
    ];
    var isCurrent = function (id) {
      if (id === 'apps' && (page === 'apps' || !!pageApp)) return true;
      if (id === 'insights' && (page === 'insights' || page === 'updates')) return true;
      return page === id;
    };

    headerHost.innerHTML =
      '<header class="site-header">' +
        '<div class="container site-header-inner">' +
          '<a class="brand-lockup" href="' + (root || './') + '" aria-label="Forge Apps home">' + LOGO('light', 34) + '</a>' +
          '<nav class="site-nav" aria-label="Primary navigation">' +
            navItems.map(function (it) {
              return '<a class="site-nav-link" href="' + it.href + '"' + (isCurrent(it.id) ? ' aria-current="page"' : '') + '>' + esc(it.label) + '</a>';
            }).join('') +
            '<a class="btn btn-primary btn-sm site-nav-cta" href="' + root + 'apps/" data-track="nav-explore">Explore Products</a>' +
          '</nav>' +
          '<button class="nav-toggle" id="nav-toggle" type="button" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-drawer">' +
            '<span class="nav-toggle-lines" aria-hidden="true"><i></i><i></i><i></i></span>' +
          '</button>' +
        '</div>' +
      '</header>' +
      '<div class="mobile-drawer" id="mobile-drawer" role="dialog" aria-modal="true" aria-label="Mobile navigation" hidden>' +
        '<nav class="mobile-drawer-links" aria-label="Mobile navigation links">' +
          navItems.map(function (it) {
            return '<a href="' + it.href + '"' + (isCurrent(it.id) ? ' aria-current="page"' : '') + '>' + esc(it.label) + '</a>';
          }).join('') +
        '</nav>' +
        '<div class="mobile-drawer-actions">' +
          '<a class="btn btn-primary" href="' + root + 'apps/" data-track="mobile-nav-explore">Explore Products</a>' +
          '<div class="mobile-drawer-meta"><a data-email href="mailto:' + esc(F.email || 'support@forgeapps.in') + '">' + esc(F.email || 'support@forgeapps.in') + '</a></div>' +
        '</div>' +
      '</div>';
  }

  // ---------- Mobile navigation (shared by every page, including the home page) ----------
  // Behaviour: focus moves into the menu, Tab is trapped between the toggle and the menu links,
  // the page behind is inert, Escape / link / logo / outside click / desktop width all close it,
  // focus returns to the toggle after Escape, and scrolling is locked while open.
  function initNav() {
    var toggle = $('#nav-toggle'), drawer = $('#mobile-drawer');
    if (!toggle || !drawer || toggle.getAttribute('data-nav-ready')) return;
    toggle.setAttribute('data-nav-ready', '1');
    var header = toggle.closest('.site-header');
    var isOpen = !drawer.hidden, hideTimer = 0;
    var behind = function () { return $$('#main, .site-footer'); };
    var focusables = function () {
      return [toggle].concat($$('a[href], button:not([disabled])', drawer)).filter(function (el) { return el.offsetParent !== null || el === toggle; });
    };

    function setMenu(open, restoreFocus) {
      if (open === isOpen) return;
      isOpen = open;
      clearTimeout(hideTimer);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      document.documentElement.classList.toggle('no-scroll', open);
      behind().forEach(function (el) { if (open) el.setAttribute('inert', ''); else el.removeAttribute('inert'); });
      if (open) {
        drawer.hidden = false;
        void drawer.offsetWidth;                    // commit the closed state so the transition runs
        drawer.classList.add('is-open');
        var first = drawer.querySelector('a');
        if (first) first.focus({ preventScroll: true });
      } else {
        drawer.classList.remove('is-open');
        if (reduce) drawer.hidden = true;
        else hideTimer = setTimeout(function () { if (!isOpen) drawer.hidden = true; }, 260);
        if (restoreFocus) toggle.focus({ preventScroll: true });
      }
    }
    toggle.addEventListener('click', function () { setMenu(!isOpen); });
    var going = 0;
    var resetTap = function () {
      clearTimeout(going);
      drawer.classList.remove('is-going');
      $$('.is-tapped', drawer).forEach(function (a) { a.classList.remove('is-tapped'); });
    };
    drawer.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      // a page name grows while the others fade, then the page changes
      if (reduce || !a.closest('.mobile-drawer-links') || a.getAttribute('aria-current') ||
          e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { setMenu(false); return; }
      e.preventDefault();
      resetTap();
      a.classList.add('is-tapped');
      drawer.classList.add('is-going');
      going = setTimeout(function () { location.href = a.href; }, 220);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) { resetTap(); setMenu(false); } });
    if (header) header.addEventListener('click', function (e) { if (isOpen && e.target.closest('.brand-lockup')) setMenu(false); });
    document.addEventListener('click', function (e) {          // outside: the header strip next to the toggle
      if (isOpen && !drawer.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      if (e.key === 'Escape') { setMenu(false, true); return; }
      if (e.key !== 'Tab') return;
      var list = focusables(), i = list.indexOf(document.activeElement);
      if (!list.length) return;
      if (i === -1) { e.preventDefault(); list[1 % list.length].focus(); }
      else if (e.shiftKey && i === 0) { e.preventDefault(); list[list.length - 1].focus(); }
      else if (!e.shiftKey && i === list.length - 1) { e.preventDefault(); list[0].focus(); }
    });
    if (window.matchMedia) {
      var mq = window.matchMedia('(min-width: 961px)');
      var onMq = function () { if (mq.matches && isOpen) setMenu(false); };
      if (mq.addEventListener) mq.addEventListener('change', onMq);
      else if (mq.addListener) mq.addListener(onMq);
    }
    // Back/forward cache: never come back to a page with the menu stuck open.
    window.addEventListener('pageshow', function (e) { if (e.persisted && isOpen) setMenu(false); });
  }
  initNav();

  // ---------- Header scroll state (IntersectionObserver sentinel: no scroll listener) ----------
  (function () {
    var h = $('.site-header');
    if (!h) return;
    if ('IntersectionObserver' in window) {
      var s = document.createElement('div');
      s.setAttribute('aria-hidden', 'true');
      s.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:12px;pointer-events:none;visibility:hidden';
      document.body.insertBefore(s, document.body.firstChild);
      new IntersectionObserver(function (en) {
        h.classList.toggle('is-scrolled', !en[en.length - 1].isIntersecting);
      }).observe(s);
    } else {
      var upd = rafThrottle(function () { h.classList.toggle('is-scrolled', window.pageYOffset > 12); });
      window.addEventListener('scroll', upd, { passive: true });
      upd();
    }
  })();

  // Footer accordion on phones (links stay open on desktop)
  function footerAccordion(foot) {
    var mq = window.matchMedia ? window.matchMedia('(max-width: 768px)') : null;
    var cols = $$('.footer-v2 .footer-col');
    var setMode = function () {
      var mobile = !!(mq && mq.matches);
      foot.classList.toggle('js-acc', mobile);
      cols.forEach(function (c, i) {
        var btn = c.querySelector('.footer-toggle'), panel = c.querySelector('.footer-panel');
        if (!btn || !panel) return;
        var open = mobile ? (c.getAttribute('data-open') !== null ? c.getAttribute('data-open') === '1' : i === 0) : true;
        panel.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (mobile) btn.removeAttribute('aria-disabled'); else btn.setAttribute('aria-disabled', 'true');
      });
    };
    cols.forEach(function (c) {
      var btn = c.querySelector('.footer-toggle'), panel = c.querySelector('.footer-panel');
      if (!btn || !panel) return;
      btn.addEventListener('click', function () {
        if (!foot.classList.contains('js-acc')) return;
        var open = btn.getAttribute('aria-expanded') !== 'true';
        c.setAttribute('data-open', open ? '1' : '0');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        panel.classList.toggle('is-open', open);
      });
    });
    setMode();
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', setMode); else if (mq.addListener) mq.addListener(setMode); }
  }

  // ---------- Inject / Sync Footer ----------
  var footerHost = $('#site-footer-host');
  if (footerHost) {
    footerHost.innerHTML =
      '<footer class="site-footer footer-v2">' +
        '<div class="container">' +
          '<div class="footer-grid">' +
            '<div class="footer-brand">' +
              '<a class="brand-lockup" href="' + (root || './') + '" aria-label="Forge Apps home">' + LOGO('light', 32) + '</a>' +
              '<p class="footer-tagline">Independent products. Shared foundations.<br>Focused digital tools engineered in India.</p>' +
              '<div class="footer-socials" data-socials></div>' +
            '</div>' +
            '<div class="footer-col"><h3><button type="button" class="footer-toggle" aria-expanded="true"><span>Products</span><i aria-hidden="true"></i></button></h3>' +
              '<div class="footer-panel"><div class="footer-links" data-foot-apps>' +
              '</div></div></div>' +
            '<div class="footer-col"><h3><button type="button" class="footer-toggle" aria-expanded="true"><span>Company</span><i aria-hidden="true"></i></button></h3>' +
              '<div class="footer-panel"><div class="footer-links">' +
                '<a href="' + root + 'ecosystem/">Ecosystem</a>' +
                '<a href="' + root + 'about/">About</a>' +
                '<a href="' + root + 'insights/">Insights</a>' +
                '<a href="' + root + 'updates/">Release Log</a>' +
                '<a href="' + root + 'reviews/">Reviews</a>' +
                '<a href="' + root + 'contact/">Contact</a>' +
              '</div></div></div>' +
            '<div class="footer-col"><h3><button type="button" class="footer-toggle" aria-expanded="true"><span>Legal &amp; Support</span><i aria-hidden="true"></i></button></h3>' +
              '<div class="footer-panel"><div class="footer-links" data-foot-legal>' +
              '</div></div></div>' +
          '</div>' +
          '<div class="footer-bottom">' +
            '<p>© <span data-year></span> Forge Apps · Made in India</p>' +
            '<a data-email href="mailto:' + esc(F.email || 'support@forgeapps.in') + '">' + esc(F.email || 'support@forgeapps.in') + '</a>' +
          '</div>' +
        '</div>' +
      '</footer>';
    footerAccordion($('.footer-v2', footerHost));
  }

  // Dynamic values
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  $$('[data-email]').forEach(function (el) {
    if (!F.email) return;
    el.textContent = F.email;
    if (el.tagName === 'A') el.href = 'mailto:' + F.email;
  });
  $$('[data-socials]').forEach(function (el) {
    el.innerHTML = ['instagram', 'youtube', 'facebook'].filter(function (k) { return F[k]; }).map(function (k) {
      var names = { instagram: 'Instagram', youtube: 'YouTube', facebook: 'Facebook' };
      return '<a href="' + esc(F[k]) + '" target="_blank" rel="noopener" aria-label="Forge Apps on ' + names[k] + '" title="' + names[k] + '">' + ICONS[k] + '</a>';
    }).join('');
  });
  $$('[data-foot-apps]').forEach(function (el) {
    el.innerHTML = VIS.map(function (a) {
      return '<a href="' + root + esc(a.slug) + '/">' + esc(a.name) + (a.stage !== 'live' ? ' <em>' + esc(STAGE_LABEL[a.stage] || a.stage) + '</em>' : '') + '</a>';
    }).join('') + '<a href="' + root + 'apps/">All products</a>';
  });
  $$('[data-foot-legal]').forEach(function (el) {
    var active = pageApp ? (F.apps || []).filter(function (a) { return a.slug === pageApp; })[0] : null;
    var out = '<a href="' + root + 'privacy/">Website privacy</a>';
    var list = active ? [active] : VIS;
    list.forEach(function (a) {
      var b = root + esc(a.slug) + '/';
      out += '<a href="' + b + 'privacy/">' + esc(a.name) + ' privacy</a>';
      if (active) {
        out += '<a href="' + b + 'terms/">' + esc(a.name) + ' terms</a>';
        if (!a.noDelete) out += '<a href="' + b + 'delete-account/">Delete ' + esc(a.name) + ' data</a>';
      }
    });
    el.innerHTML = out;
  });

  // Legal TOC builder
  var toc = $('#toc'), legal = $('.legal-article');
  if (toc && legal) {
    var hs = $$('h2', legal);
    if (hs.length < 2) {
      toc.hidden = true;
    } else {
      toc.innerHTML = '<p>On this page</p>' + hs.map(function (h, i) {
        if (!h.id) h.id = 's' + (i + 1) + '-' + h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
        return '<a href="#' + h.id + '">' + esc(h.textContent) + '</a>';
      }).join('');
      if ('IntersectionObserver' in window) {
        var links = $$('a', toc), seen = {};
        var ioToc = new IntersectionObserver(function (en) {
          en.forEach(function (x) { seen[x.target.id] = x.isIntersecting; });
          var first = hs.filter(function (h) { return seen[h.id]; })[0];
          if (first) links.forEach(function (l) { l.classList.toggle('on', l.getAttribute('href') === '#' + first.id); });
        }, { rootMargin: '-90px 0px -55% 0px' });
        hs.forEach(function (h) { ioToc.observe(h); });
      }
    }
  }

  // ---------- Scroll reveals ----------
  // One shared observer. Elements are tagged with data-reveal (by markup or by the selector list
  // below), revealed once, then the attribute is removed so normal hover transitions take over.
  // `reveal-ready` is added only after everything is wired, so content can never stay hidden.
  var REVEAL_SELECTORS = [
    '.section-header-split', '.section-header-row', '.company-principle', '.pr-card',
    '.flow-card', '.update-row', '.eco-point', '.closing-panel',
    '.product-card', '.products-head', '.app-row', '.plan-card', '.rvc', '.insight-entry',
    '.eco-node-card', '.eco-life-step', '.eco-p-row', '.ab-belief-row', '.ab-snap-item',
    '.feature-cell', '.support-link-card'
  ].join(',');
  var revealIO = null;
  var release = function (el) {
    el.__revealDone = true;
    el.removeAttribute('data-reveal');
    el.classList.remove('is-visible');
    el.style.removeProperty('--reveal-i');
  };
  var showNow = function (el) { el.classList.add('is-visible'); setTimeout(function () { release(el); }, 700); };

  window.forgeObserveReveals = function () {
    var de = document.documentElement;
    $$(REVEAL_SELECTORS).forEach(function (el) { if (!el.hasAttribute('data-reveal') && !el.__revealDone) { el.setAttribute('data-reveal', ''); } });
    var els = $$('[data-reveal]:not(.is-visible)');
    if (!els.length) return;
    if (reduce || !('IntersectionObserver' in window)) {   // nothing is ever hidden in these cases
      els.forEach(release);
      return;
    }
    // Stagger siblings that enter together (max 5 steps).
    var counts = new Map();
    els.forEach(function (el) {
      var n = counts.get(el.parentNode) || 0;
      counts.set(el.parentNode, n + 1);
      el.style.setProperty('--reveal-i', Math.min(n, 5));
    });
    var vh = window.innerHeight || 900, first = !de.classList.contains('reveal-ready');
    var rest = [];
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (first && r.top < vh * 0.92) release(el);   // already on screen at load: no animation
      else rest.push(el);
    });
    de.classList.add('reveal-ready');
    if (!rest.length) return;
    if (!revealIO) {
      revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          revealIO.unobserve(e.target);
          showNow(e.target);
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    }
    rest.forEach(function (el) { revealIO.observe(el); });
  };
  window.forgeObserveReveals();

  // ---------- Selector groups (architecture diagrams) ----------
  // hover (mouse only) previews, click / Enter / Space commits, leaving the group reverts to the
  // committed item. Touch and keyboard never rely on hover, so the three input types cannot
  // fight over the state.
  window.forgeBindSelector = function (opts) {
    var items = opts.items, attr = opts.attr, group = opts.group || (items[0] && items[0].parentNode);
    if (!items.length) return null;
    var committed = opts.initial || items[0].getAttribute(attr), shown = null;
    function show(key, isPreview) {
      shown = key;
      items.forEach(function (it) {
        var k = it.getAttribute(attr);
        it.classList.toggle('is-active', k === key);
        it.setAttribute('aria-pressed', String(k === committed));
      });
      if (opts.onChange) opts.onChange(key, !!isPreview, committed);
    }
    function commit(key) { committed = key; show(key, false); }
    items.forEach(function (it) {
      var k = it.getAttribute(attr);
      it.addEventListener('click', function () { commit(k); });
      it.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && k !== shown) show(k, k !== committed); });
    });
    if (group) group.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'mouse' && shown !== committed) show(committed, false);
    });
    commit(committed);
    return { select: commit };
  };

  // Analytics (cookie-free Umami)
  var A = F.analytics || {};
  var isLiveHost = /(^|\.)forgeapps\.in$/.test(location.hostname) && !/[?&]preview=1/.test(location.search);
  if (isLiveHost && A.umami && !$('script[data-website-id]')) {
    var us = document.createElement('script');
    us.defer = true;
    us.src = 'https://cloud.umami.is/script.js';
    us.setAttribute('data-website-id', A.umami);
    us.setAttribute('data-domains', 'forgeapps.in,www.forgeapps.in');
    document.head.appendChild(us);
  }
  if (isLiveHost && A.cloudflare && !$('script[data-cf-beacon]')) {
    var cs = document.createElement('script');
    cs.defer = true;
    cs.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    cs.setAttribute('data-cf-beacon', JSON.stringify({ token: A.cloudflare }));
    document.head.appendChild(cs);
  }

  if (A.ga4 && !$('script[src*="consent.js"]')) {
    var gs = document.createElement('script');
    gs.defer = true;
    gs.src = root + 'assets/consent.js';
    document.head.appendChild(gs);
  }

  window.forgeTrack = function (name, data) {
    try {
      if (window.umami && typeof window.umami.track === 'function') window.umami.track(name, data || {});
      if (typeof window.faGA === 'function') window.faGA(name, data || {});
    } catch (e) {}
  };

  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a,button');
    if (!el) return;
    var h = el.getAttribute('href') || '';
    var slugEl = el.closest('[data-slug]');
    var appSlug = (slugEl && slugEl.getAttribute('data-slug')) || pageApp || '';
    if (el.hasAttribute('data-track')) window.forgeTrack(el.getAttribute('data-track'), { app: appSlug });
    else if (/play\.google\.com\/apps\/testing/.test(h)) window.forgeTrack('join-test', { app: appSlug });
    else if (/play\.google\.com\/store/.test(h)) window.forgeTrack('play-store-click', { app: appSlug });
    else if (/^mailto:/.test(h)) window.forgeTrack('email-click', { app: appSlug, page: location.pathname });
    else if (/youtube\.com|youtu\.be/.test(h)) window.forgeTrack('social-click', { network: 'youtube' });
    else if (/instagram\.com/.test(h)) window.forgeTrack('social-click', { network: 'instagram' });
    else if (/facebook\.com/.test(h)) window.forgeTrack('social-click', { network: 'facebook' });
    else if (el.classList.contains('yt-play')) window.forgeTrack('video-play', { app: pageApp });
    else if (el.classList.contains('shot-tile')) window.forgeTrack('screenshot-open', { app: pageApp });
  }, true);

  // Android Play Store direct intent handler
  if (/Android/i.test(navigator.userAgent)) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href*="play.google.com/store/apps/details"]');
      if (!a) return;
      var m = /[?&]id=([\w.]+)/.exec(a.href);
      if (!m) return;
      e.preventDefault();
      location.href = 'intent://details?id=' + m[1] + '#Intent;scheme=market;package=com.android.vending;S.browser_fallback_url=' + encodeURIComponent(a.href) + ';end';
    });
  }
})();
