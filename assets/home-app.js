/* ==========================================================================
   FORGE APPS — HOMEPAGE 2.0 INTERACTIONS, DATA & ANALYTICS
   Preserves assets/apps.js, assets/prices.js, ?preview=1, Umami, GA4 consent.
   ========================================================================== */
(function () {
  'use strict';

  if (/[?&]preview=1/.test(location.search)) {
    try {
      var pv = JSON.parse(localStorage.getItem('forge-preview') || 'null');
      if (pv && pv.apps) window.FORGE = pv;
    } catch (e) {}
  }

  var F = window.FORGE || { apps: [], updates: [] };
  var VIS = (F.apps || []).filter(function (a) { return !a.hidden; });
  var root = document.documentElement.getAttribute('data-root') || '';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };
  var url = function (p) { return !p ? '' : /^(data:|https?:|\/)/.test(p) ? p : root + p; };
  var bySlug = function (s) { return (F.apps || []).filter(function (a) { return a.slug === s; })[0]; };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var STAGE_LABEL = {
    live: 'On Google Play',
    test: 'Closed testing',
    build: 'In development',
    idea: 'Planned'
  };

  var CHECK_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  var ICONS = {
    instagram: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    youtube: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-3.2.5-4.8s-.1-3.2-.5-4.8zM9.8 15.1V8.9l5.7 3.1z"/></svg>',
    facebook: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3.1h-3V8.5c0-.9.3-1.5 1.6-1.5h1.6V4.2c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.3H7.9v3.1h2.6V21z"/></svg>'
  };

  var PRO_PRICE = (function () {
    try {
      var P = window.FORGE_PRICES;
      if (!P) return null;
      var z = Intl.DateTimeFormat().resolvedOptions().timeZone;
      var c = P.zones[z];
      var m = P.wealthon;
      return (c && m && m[c]) || null;
    } catch (e) {
      return null;
    }
  })();

  var localPrice = function (t) {
    return String(t).replace(/\s*₹[\d,]+\s*/g, PRO_PRICE ? ' ' + PRO_PRICE + ' ' : ' ').replace(/\s{2,}/g, ' ').trim();
  };

  // Sticky header scroll state
  var siteHeader = $('#site-header');
  if (siteHeader) {
    var onScrollHeader = function () {
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScrollHeader, { passive: true });
    onScrollHeader();
  }

  // Mobile navigation drawer
  var navToggle = $('#nav-toggle');
  var drawer = $('#mobile-drawer');
  if (navToggle && drawer) {
    var setMenu = function (open) {
      drawer.hidden = !open;
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      document.documentElement.classList.toggle('no-scroll', open);
      if (open) {
        var firstLink = drawer.querySelector('a');
        if (firstLink) firstLink.focus({ preventScroll: true });
      }
    };
    navToggle.addEventListener('click', function () { setMenu(drawer.hidden); });
    drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !drawer.hidden) {
        setMenu(false);
        navToggle.focus();
      }
    });
  }

  // Hero Engineering Core interactive capability nodes
  var CORE_DESC = {
    eng: 'Focused applications structured around clear daily tasks and zero unnecessary friction.',
    data: 'Structured ingestion and matching pipelines powering live catalog and price intelligence.',
    auto: 'Routine checks and alerts automated so products stay calm, accurate, and responsive.',
    infra: 'Managed cloud services kept as small and predictable as each product requires.',
    priv: 'On-device storage by default, backed by plain-language privacy and deletion controls.',
    ai: 'Selective AI where it removes tedious manual work, such as bank statement parsing.'
  };
  var coreNodes = $$('[data-core]');
  var coreReadout = $('#core-readout-text');
  if (coreNodes.length && coreReadout) {
    var setCore = function (key) {
      coreNodes.forEach(function (n) {
        n.setAttribute('aria-pressed', String(n.getAttribute('data-core') === key));
      });
      $$('[data-core-line]').forEach(function (l) {
        l.classList.toggle('is-active', l.getAttribute('data-core-line') === key);
      });
      if (CORE_DESC[key]) coreReadout.textContent = CORE_DESC[key];
    };
    setCore('eng');
    coreNodes.forEach(function (node) {
      var k = node.getAttribute('data-core');
      node.addEventListener('click', function () { setCore(k); });
      node.addEventListener('mouseenter', function () { setCore(k); });
    });
  }

  // Editorial Product Showcase
  var showcaseGrid = $('#product-showcase-grid');
  if (showcaseGrid && VIS.length) {
    var ordered = VIS.slice().sort(function (a, b) {
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
    showcaseGrid.innerHTML = ordered.map(function (a, idx) {
      var screens = (a.screens || []).slice(0, 2);
      var shotsHtml = screens.map(function (s, sIdx) {
        var src = s.src.indexOf('/') > -1 ? s.src : (a.slug + '/' + s.src);
        return '<figure class="product-ed-shot">' +
          '<img src="' + esc(url(src)) + '" alt="' + esc(s.caption || a.name + ' screenshot ' + (sIdx + 1)) + '" loading="lazy" width="540" height="960">' +
        '</figure>';
      }).join('');

      var feats = (a.features || []).slice(0, 4).map(function (f) {
        return '<span class="product-ed-feat">' + CHECK_SVG + esc(f) + '</span>';
      }).join('');

      var ctaSecondary = (a.stage === 'live' && a.playUrl)
        ? '<a class="btn btn-secondary" href="' + esc(a.playUrl) + '" target="_blank" rel="noopener" data-track="play-store-click">Get it on Google Play</a>'
        : '<a class="btn btn-secondary" href="' + esc(url('contact/?app=' + encodeURIComponent(a.slug) + '&topic=launch')) + '">Request launch note</a>';

      var facts = (a.facts || []).slice(0, 3).map(function (fc) {
        return '<div class="product-ed-meta-item"><dt>' + esc(fc.k || fc.label || '') + '</dt><dd>' + esc(localPrice(fc.v || fc.value || '')) + '</dd></div>';
      }).join('');

      return '<article class="product-editorial-row' + (idx % 2 === 1 ? ' is-reversed' : '') + '" data-slug="' + esc(a.slug) + '" data-reveal>' +
        '<div class="product-ed-body">' +
          '<div class="product-ed-head">' +
            '<img src="' + esc(url(a.icon)) + '" alt="" width="48" height="48">' +
            '<div><h3 class="product-ed-title">' + esc(a.name) + '</h3><span class="product-ed-cat">' + esc(a.kind) + '</span></div>' +
            '<span class="status-badge" data-stage="' + esc(a.stage) + '">' + esc(STAGE_LABEL[a.stage] || a.stage) + '</span>' +
          '</div>' +
          '<p class="product-ed-tagline">' + esc(a.tagline) + '</p>' +
          '<p class="product-ed-desc">' + esc((a.about && a.about[0]) || a.tagline) + '</p>' +
          (feats ? '<div class="product-ed-features">' + feats + '</div>' : '') +
          (facts ? '<dl class="product-ed-meta">' + facts + '</dl>' : '') +
          '<div class="product-ed-actions">' +
            '<a class="btn btn-primary" href="' + esc(url(a.slug + '/')) + '">View ' + esc(a.name) + ' →</a>' +
            ctaSecondary +
          '</div>' +
        '</div>' +
        '<div class="product-ed-media">' + shotsHtml + '</div>' +
      '</article>';
    }).join('');
  }

  // Interactive Ecosystem Visualization
  var CAP_DETAILS = {
    eng: 'Product Engineering — Focused Android applications structured around clear daily tasks, responsive layouts, and zero unnecessary onboarding friction.',
    data: 'Data Systems — Structured ingestion and matching pipelines, such as multi-store catalog matching in Sixty4.',
    auto: 'Automation — Routine checks and alerts automated so products stay calm and responsive, like price-hit and due-date reminders.',
    infra: 'Infrastructure — Managed cloud services kept as small as each product requires, prioritizing predictable behavior.',
    ai: 'AI Integration — Used selectively where it removes tedious manual work, such as statement parsing in WealthOn.',
    qual: 'Quality & Reliability — Closed testing cycles, plain-language privacy controls, and steady post-launch updates.'
  };
  var capNodes = $$('.eco-cap-node');
  var ecoDetail = $('#eco-detail-text');
  if (capNodes.length && ecoDetail) {
    var setCap = function (key) {
      capNodes.forEach(function (n) {
        n.setAttribute('aria-pressed', String(n.getAttribute('data-cap') === key));
      });
      $$('.eco-line').forEach(function (l) {
        var lineKey = l.getAttribute('data-eco-line');
        l.classList.toggle('is-highlighted', lineKey === key || lineKey === 'root');
      });
      if (CAP_DETAILS[key]) ecoDetail.textContent = CAP_DETAILS[key];
    };
    setCap('eng');
    capNodes.forEach(function (node) {
      var key = node.getAttribute('data-cap');
      node.addEventListener('click', function () { setCap(key); });
      node.addEventListener('mouseenter', function () { setCap(key); });
    });
  }

  // Signature Shared Engineering interactive architecture
  var ECO_ARCH = {
    arch: 'Architecture — Modular app structure enabling fast iteration and long-term maintainability.',
    data: 'Data management — Structured ingestion and matching pipelines powering real-time catalog intelligence.',
    auto: 'Automation — Routine checks and alerts automated so products stay calm, accurate, and responsive.',
    infra: 'Infrastructure — Managed cloud services kept as small and predictable as each product requires.',
    sec: 'Security — On-device storage by default, backed by plain-language privacy and deletion controls.',
    ai: 'AI integration — Selective AI where it removes tedious manual work, such as bank statement parsing.'
  };
  var ecoArchBtns = $$('[data-eco]');
  var ecoArchReadout = $('#eco-arch-readout');
  if (ecoArchBtns.length && ecoArchReadout) {
    var setEcoArch = function (key) {
      ecoArchBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-eco') === key));
      });
      $$('[data-bridge]').forEach(function (l) {
        l.classList.toggle('is-active', l.getAttribute('data-bridge') === key);
      });
      if (ECO_ARCH[key]) ecoArchReadout.textContent = ECO_ARCH[key];
    };
    setEcoArch('arch');
    ecoArchBtns.forEach(function (btn) {
      var k = btn.getAttribute('data-eco');
      btn.addEventListener('click', function () { setEcoArch(k); });
      btn.addEventListener('mouseenter', function () { setEcoArch(k); });
    });
  }

  // Scroll-linked Vertical Development Process progress fill
  var processJourney = $('#process-journey');
  var processFill = $('#process-track-fill');
  if (processJourney && processFill && !reduce) {
    var updateProcess = function () {
      var r = processJourney.getBoundingClientRect();
      var vh = window.innerHeight || 900;
      var pct = Math.max(0.18, Math.min(1, (vh - r.top) / (vh * 0.75)));
      processFill.style.height = Math.round(pct * 100) + '%';
    };
    window.addEventListener('scroll', updateProcess, { passive: true });
    updateProcess();
  } else if (processFill) {
    processFill.style.height = '100%';
  }

  // Latest Updates Timeline
  var updatesList = $('#updates-list');
  if (updatesList && (F.updates || []).length) {
    updatesList.innerHTML = F.updates.slice(0, 4).map(function (u) {
      var app = bySlug(u.app);
      var appHtml = app
        ? '<span class="update-app"><img src="' + esc(url(app.icon)) + '" alt="" width="20" height="20">' + esc(app.name) + '</span>'
        : '<span class="update-app">Forge Apps</span>';
      return '<div class="update-row">' +
        '<span class="update-date">' + esc(u.date || '') + '</span>' +
        appHtml +
        '<div class="update-body"><strong>' + esc(u.title) + '</strong>' + (u.body ? '<p>' + esc(u.body) + '</p>' : '') + '</div>' +
        '<span class="update-cat">' + esc(u.cat || 'Update') + '</span>' +
      '</div>';
    }).join('');
  }

  // Footer hydration
  var footYear = $('#foot-year');
  if (footYear) footYear.textContent = String(new Date().getFullYear());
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
      return '<a href="' + esc(url(a.slug + '/')) + '">' + esc(a.name) + (a.stage !== 'live' ? ' <em>' + esc(STAGE_LABEL[a.stage] || a.stage) + '</em>' : '') + '</a>';
    }).join('') + '<a href="' + esc(url('apps/')) + '">All Products</a>';
  });
  $$('[data-foot-legal]').forEach(function (el) {
    el.innerHTML = '<a href="' + esc(url('privacy/')) + '">Website Privacy</a>' + VIS.map(function (a) {
      return '<a href="' + esc(url(a.slug + '/privacy/')) + '">' + esc(a.name) + ' Privacy</a>';
    }).join('');
  });

  // Analytics (cookie-free Umami + consent-gated GA4)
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
    gs.src = 'assets/consent.js';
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
    var appSlug = slugEl ? slugEl.getAttribute('data-slug') : '';
    if (el.hasAttribute('data-track')) window.forgeTrack(el.getAttribute('data-track'), { app: appSlug });
    else if (/play\.google\.com\/store/.test(h)) window.forgeTrack('play-store-click', { app: appSlug });
  }, true);

  // Android Play Store direct intent handler
  if (/Android/i.test(navigator.userAgent)) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href*="play.google.com/store/apps/details"]');
      if (!a) return;
      var m = a.href.match(/[?&]id=([^&]+)/);
      if (!m) return;
      e.preventDefault();
      location.href = 'market://details?id=' + m[1];
    });
  }
})();
