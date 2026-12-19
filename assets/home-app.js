/* ==========================================================================
   FORGE APPS — HOMEPAGE: product showcase, architecture diagrams, process
   progress and updates. Shared behaviour (navigation, header state, scroll
   reveals, analytics, footer data, Play-store links) lives in assets/public.js,
   which index.html loads first.
   ========================================================================== */
(function () {
  'use strict';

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
  var mqReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = function () { return !!(mqReduce && mqReduce.matches); };
  var raf = window.forgeRaf || function (fn) { return fn; };

  var STAGE_LABEL = {
    live: 'On Google Play',
    test: 'Closed testing',
    build: 'In development',
    idea: 'Planned'
  };

  var CHECK_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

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
  var coreBox = $('#core-readout');
  var coreLabel = $('#core-readout-label');
  var coreStage = $('.hero-core');
  if (coreNodes.length && coreReadout && window.forgeBindSelector) {
    var CORE_NAME = {};
    coreNodes.forEach(function (n) {
      var nm = $('.core-label', n);
      CORE_NAME[n.getAttribute('data-core')] = nm ? nm.textContent.trim() : '';
    });
    var setCoreLines = function (key) {
      $$('[data-core-line]').forEach(function (l) {
        l.classList.toggle('is-active', l.getAttribute('data-core-line') === key);
      });
      $$('[data-core-flow]').forEach(function (l) {
        var k = l.getAttribute('data-core-flow');
        l.classList.toggle('is-active', k === key);
      });
    };
    var autoStep = false;
    var selector = window.forgeBindSelector({
      items: coreNodes,
      attr: 'data-core',
      group: coreStage,
      initial: 'eng',
      onChange: function (key, isPreview) {
        setCoreLines(key);
        if (coreStage) coreStage.style.setProperty('--core-idx', String(coreNodes.findIndex(function (n) { return n.getAttribute('data-core') === key; })));
        // Only a committed choice is announced; hovering never talks to screen readers.
        if (coreBox) coreBox.setAttribute('aria-live', isPreview || autoStep ? 'off' : 'polite');
        if (CORE_DESC[key]) coreReadout.textContent = CORE_DESC[key];
        if (coreLabel && CORE_NAME[key]) coreLabel.textContent = CORE_NAME[key];
        if (coreBox) { coreBox.classList.remove('is-swap'); void coreBox.offsetWidth; coreBox.classList.add('is-swap'); }
      }
    });

    // Steps through the six areas by itself; the visitor's first click or key press ends it for good.
    if (selector && coreStage && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      var step = 0;
      var timer = setInterval(function () {
        if (document.hidden || coreStage.matches(':hover, :focus-within, .is-offscreen')) return;
        step = (step + 1) % coreNodes.length;
        autoStep = true;
        selector.select(coreNodes[step].getAttribute('data-core'));
        autoStep = false;
      }, 3200);
      var stop = function () { clearInterval(timer); };
      coreStage.addEventListener('pointerdown', stop);
      coreStage.addEventListener('keydown', stop);
    }
  }

  // Editorial Product Showcase
  var showcaseGrid = $('#product-showcase-grid');
  if (showcaseGrid && VIS.length) {
    var ordered = VIS.slice().sort(function (a, b) {
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
    showcaseGrid.innerHTML = ordered.map(function (a) {
      var shot = a.screens && a.screens[0];
      var play = (a.stage === 'live' && a.playUrl)
        ? '<a class="text-link play-link" href="' + esc(a.playUrl) + '" target="_blank" rel="noopener" data-track="play-store-click">Get it on Google Play</a>'
        : '';
      return '<article class="product-card" data-slug="' + esc(a.slug) + '" data-reveal>' +
        (shot ? '<div class="product-card-media"><img src="' + esc(url(shot.src || shot)) + '" alt="' + esc(a.name) + ' app screen" width="540" height="960" loading="lazy"></div>' : '') +
        '<div class="product-card-body">' +
          '<div class="product-card-head">' +
            '<img src="' + esc(url(a.icon)) + '" alt="" width="44" height="44">' +
            '<div><h3 class="product-card-title">' + esc(a.name) + '</h3>' +
            '<span class="product-card-cat">' + esc(a.kind) + ' · ' + esc(a.platform) + '</span></div>' +
            '<span class="status-badge" data-stage="' + esc(a.stage) + '">' + esc(STAGE_LABEL[a.stage] || a.stage) + '</span>' +
          '</div>' +
          '<p class="product-card-tagline">' + esc(a.tagline) + '</p>' +
          '<p class="product-card-desc">' + esc((a.about && a.about[0]) || a.tagline) + '</p>' +
          '<div class="product-card-actions">' +
            '<a class="btn btn-primary" href="' + esc(url(a.slug + '/')) + '">View ' + esc(a.name) + ' →</a>' + play +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
    if (window.forgeObserveReveals) window.forgeObserveReveals();
  }

  // Latest Updates Timeline
  var updatesList = $('#updates-list');
  if (updatesList && (F.updates || []).length) {
    updatesList.innerHTML = F.updates.slice(0, 4).map(function (u) {
      var app = bySlug(u.app);
      var appHtml = app
        ? '<span class="update-app"><img src="' + esc(url(app.icon)) + '" alt="" width="20" height="20">' + esc(app.name) + '</span>'
        : '<span class="update-app">Forge Apps</span>';
      var body = u.body || u.text || '';
      return '<div class="update-row">' +
        '<span class="update-date">' + esc(u.date || '') + '</span>' +
        appHtml +
        '<div class="update-body"><strong>' + esc(u.title) + '</strong>' + (body ? '<p>' + esc(body) + '</p>' : '') + '</div>' +
        '<span class="update-cat" data-cat="' + esc(u.cat || 'update') + '">' + esc(u.cat || 'Update') + '</span>' +
      '</div>';
    }).join('');
    if (window.forgeObserveReveals) window.forgeObserveReveals();
  }

  // Footer year (email, socials and product links are filled in by public.js)
  var footYear = $('#foot-year');
  if (footYear) footYear.textContent = String(new Date().getFullYear());

  // Footer accordion on phones (links stay visible without JS and on desktop)
  var foot = $('.footer-v2');
  if (foot) {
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

  // Pause looping diagram animation while the diagrams are offscreen
  if ('IntersectionObserver' in window) {
    var loopIO = new IntersectionObserver(function (en) {
      en.forEach(function (x) { x.target.classList.toggle('is-offscreen', !x.isIntersecting); });
    });
    $$('.hero-core, .eco-tickers').forEach(function (el) { loopIO.observe(el); });
  }
})();
