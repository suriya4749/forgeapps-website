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
    window.forgeBindSelector({
      items: coreNodes,
      attr: 'data-core',
      group: coreStage,
      initial: 'eng',
      onChange: function (key, isPreview) {
        setCoreLines(key);
        if (coreStage) coreStage.style.setProperty('--core-idx', String(coreNodes.findIndex(function (n) { return n.getAttribute('data-core') === key; })));
        // Only a committed choice is announced; hovering never talks to screen readers.
        if (coreBox) coreBox.setAttribute('aria-live', isPreview ? 'off' : 'polite');
        if (CORE_DESC[key]) coreReadout.textContent = CORE_DESC[key];
        if (coreLabel && CORE_NAME[key]) coreLabel.textContent = CORE_NAME[key];
      }
    });
  }

  // Editorial Product Showcase
  var showcaseGrid = $('#product-showcase-grid');
  if (showcaseGrid && VIS.length) {
    var ordered = VIS.slice().sort(function (a, b) {
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
    showcaseGrid.innerHTML = ordered.map(function (a) {
      var secondary = (a.stage === 'live' && a.playUrl)
        ? '<a class="btn btn-secondary" href="' + esc(a.playUrl) + '" target="_blank" rel="noopener" data-track="play-store-click">Get it on Google Play</a>'
        : '<a class="btn btn-secondary" href="' + esc(url('contact/?app=' + encodeURIComponent(a.slug) + '&topic=launch')) + '">Request launch note</a>';
      return '<article class="product-row" data-slug="' + esc(a.slug) + '" data-reveal>' +
        '<div class="product-row-body">' +
          '<div class="product-row-head">' +
            '<h3 class="product-row-title">' + esc(a.name) + '</h3>' +
            '<span class="status-badge" data-stage="' + esc(a.stage) + '">' + esc(STAGE_LABEL[a.stage] || a.stage) + '</span>' +
            '<span class="product-row-cat">' + esc(a.kind) + '</span>' +
          '</div>' +
          '<p class="product-row-tagline">' + esc(a.tagline) + '</p>' +
          '<p class="product-row-desc">' + esc((a.about && a.about[0]) || a.tagline) + '</p>' +
        '</div>' +
        '<div class="product-row-actions">' +
          secondary +
          '<a class="btn btn-primary" href="' + esc(url(a.slug + '/')) + '" aria-label="View ' + esc(a.name) + '"><span>View<span class="product-row-name-sm"> ' + esc(a.name) + '</span></span> →</a>' +
        '</div>' +
      '</article>';
    }).join('');
    if (window.forgeObserveReveals) window.forgeObserveReveals();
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
  if (ecoArchBtns.length && ecoArchReadout && window.forgeBindSelector) {
    window.forgeBindSelector({
      items: ecoArchBtns,
      attr: 'data-eco',
      group: $('.eco-arch-board'),
      initial: 'arch',
      onChange: function (key, isPreview) {
        $$('[data-bridge], [data-bridge-flow]').forEach(function (l) {
          l.classList.toggle('is-active', (l.getAttribute('data-bridge') || l.getAttribute('data-bridge-flow')) === key);
        });
        ecoArchReadout.setAttribute('aria-live', isPreview ? 'off' : 'polite');
        if (ECO_ARCH[key]) ecoArchReadout.textContent = ECO_ARCH[key];
      }
    });
  }

  // Development process: the line fills as the section scrolls through the viewport.
  // The scroll listener exists only while the section is on screen, runs at most once per
  // frame, and animates transform (no layout).
  var processJourney = $('#process-journey');
  var processFill = $('#process-track-fill');
  if (processJourney && processFill) {
    var steps = $$('.process-vstep', processJourney);
    var setStep = function (n) {
      steps.forEach(function (st, i) { st.classList.toggle('is-active', i === n); st.classList.toggle('is-done', i < n); });
    };
    if (reduce() || !('IntersectionObserver' in window)) {
      processFill.style.transform = 'scaleY(1)';
      setStep(steps.length - 1);
    } else {
      var lastPct = -1;
      var updateProcess = raf(function () {
        var r = processJourney.getBoundingClientRect();
        var vh = window.innerHeight || 900;
        // 0 when the list top reaches 85% of the viewport height, 1 once it has scrolled through
        var pct = (vh * 0.85 - r.top) / Math.max(1, r.height + vh * 0.25);
        pct = Math.max(0.04, Math.min(1, pct));
        if (Math.abs(pct - lastPct) < 0.002) return;
        lastPct = pct;
        processFill.style.transform = 'scaleY(' + pct.toFixed(3) + ')';
        setStep(Math.min(steps.length - 1, Math.floor(pct * steps.length - 0.0001)));
      });
      processFill.style.transform = 'scaleY(0.04)';
      setStep(0);
      var listening = false;
      new IntersectionObserver(function (en) {
        var on = en[en.length - 1].isIntersecting;
        if (on && !listening) {
          window.addEventListener('scroll', updateProcess, { passive: true });
          window.addEventListener('resize', updateProcess);
          listening = true;
          updateProcess();
        } else if (!on && listening) {
          window.removeEventListener('scroll', updateProcess);
          window.removeEventListener('resize', updateProcess);
          listening = false;
          updateProcess();
        }
      }, { rootMargin: '10% 0px 10% 0px' }).observe(processJourney);
    }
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
    if (window.forgeObserveReveals) window.forgeObserveReveals();
  }

  // Footer year (email, socials and product links are filled in by public.js)
  var footYear = $('#foot-year');
  if (footYear) footYear.textContent = String(new Date().getFullYear());

  // Pause looping diagram animation while the diagrams are offscreen
  if ('IntersectionObserver' in window) {
    var loopIO = new IntersectionObserver(function (en) {
      en.forEach(function (x) { x.target.classList.toggle('is-offscreen', !x.isIntersecting); });
    });
    $$('.hero-core, .eco-arch-board').forEach(function (el) { loopIO.observe(el); });
  }
})();
