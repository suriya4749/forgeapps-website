/* ==========================================================================
   FORGE APPS — SHARED PUBLIC SHELL & ANALYTICS
   Used across all public pages (header, mobile drawer, footer, analytics).
   ========================================================================== */
(function () {
  'use strict';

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
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  var LOGO_SVG = function (darkMark) {
    var mainFill = darkMark ? '#101828' : '#FFFFFF';
    var cutFill = darkMark ? '#FFFFFF' : '#101828';
    return '<svg width="28" height="28" viewBox="10 22 80 72" aria-hidden="true"><g transform="translate(0,3)">' +
      '<path transform="translate(0,14)" d="M16 42 H80 a4 4 0 0 1 4 4 V50 a4 4 0 0 1 -4 4 H66 L60 64 H68 V74 H32 V64 H40 L34 54 H30 C22 54 16 49 16 42 Z" fill="' + mainFill + '"/>' +
      '<rect x="40" y="36" width="20" height="20" rx="5" fill="#F97316"/>' +
      '<g fill="' + cutFill + '"><rect x="43.5" y="39.5" width="5.5" height="5.5" rx="1.4"/><rect x="51" y="39.5" width="5.5" height="5.5" rx="1.4"/><rect x="43.5" y="47" width="5.5" height="5.5" rx="1.4"/><rect x="51" y="49" width="5.5" height="1.6" rx=".8"/><rect x="52.95" y="47.05" width="1.6" height="5.5" rx=".8"/></g>' +
      '<g transform="translate(50,29.5) rotate(-25 0 6)" fill="' + mainFill + '"><rect x="5" y="-6" width="31" height="5" rx="2.5"/><rect x="-6" y="-12" width="12" height="18" rx="2"/></g>' +
      '</g></svg>';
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
          '<a class="brand-lockup" href="' + (root || './') + '" aria-label="Forge Apps home">' + LOGO_SVG(true) + '<span class="brand-wordmark">Forge <span>Apps</span></span></a>' +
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
          '<div class="mobile-drawer-meta"><a data-email href="mailto:' + esc(F.email || 'support@forgeapps.in') + '">' + esc(F.email || 'support@forgeapps.in') + '</a><span>Made in India</span></div>' +
        '</div>' +
      '</div>';
  }

  var navToggle = $('#nav-toggle');
  var drawer = $('#mobile-drawer');
  if (navToggle && drawer) {
    var setMenu = function (open) {
      drawer.hidden = !open;
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      document.documentElement.classList.toggle('no-scroll', open);
      if (open) {
        var first = drawer.querySelector('a');
        if (first) first.focus({ preventScroll: true });
      }
    };
    navToggle.addEventListener('click', function () { setMenu(drawer.hidden); });
    drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !drawer.hidden) { setMenu(false); navToggle.focus(); }
    });
    if (window.matchMedia) {
      var mq = window.matchMedia('(min-width: 961px)');
      var onMq = function () { if (mq.matches && !drawer.hidden) setMenu(false); };
      if (mq.addEventListener) mq.addEventListener('change', onMq);
      else if (mq.addListener) mq.addListener(onMq);
    }
  }

  // ---------- Inject / Sync Footer ----------
  var footerHost = $('#site-footer-host');
  if (footerHost) {
    footerHost.innerHTML =
      '<footer class="site-footer">' +
        '<div class="container">' +
          '<div class="footer-grid">' +
            '<div class="footer-brand">' +
              '<a class="brand-lockup" href="' + (root || './') + '" aria-label="Forge Apps home">' + LOGO_SVG(false) + '<span class="brand-wordmark">Forge <span>Apps</span></span></a>' +
              '<p class="footer-desc">Independent products. Shared foundations. Focused digital tools engineered in India.</p>' +
              '<div class="footer-socials" data-socials></div>' +
            '</div>' +
            '<div class="footer-col"><h3>Products</h3><div class="footer-links" data-foot-apps></div></div>' +
            '<div class="footer-col"><h3>Company</h3><div class="footer-links">' +
              '<a href="' + root + 'ecosystem/">Ecosystem</a>' +
              '<a href="' + root + 'about/">About</a>' +
              '<a href="' + root + 'insights/">Insights</a>' +
              '<a href="' + root + 'updates/">Release Log</a>' +
              '<a href="' + root + 'reviews/">Reviews</a>' +
              '<a href="' + root + 'contact/">Contact</a>' +
            '</div></div>' +
            '<div class="footer-col"><h3>Legal &amp; Support</h3><div class="footer-links" data-foot-legal></div></div>' +
          '</div>' +
          '<div class="footer-bottom">' +
            '<span>© <span data-year>' + new Date().getFullYear() + '</span> Forge Apps · Made in India</span>' +
            '<a data-email href="mailto:' + esc(F.email || 'support@forgeapps.in') + '">' + esc(F.email || 'support@forgeapps.in') + '</a>' +
          '</div>' +
        '</div>' +
      '</footer>';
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

  // Scroll reveals
  window.forgeObserveReveals = function () {
    var els = $$('[data-reveal]:not(.is-visible)');
    if (!els.length) return;
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var vh = window.innerHeight || 900;
    els.forEach(function (el) {
      if (el.getBoundingClientRect().top < vh * 1.05) el.classList.add('is-visible');
    });
    var rem = $$('[data-reveal]:not(.is-visible)');
    if (!rem.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0.04 });
    rem.forEach(function (el) { io.observe(el); });
  };
  window.forgeObserveReveals();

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
