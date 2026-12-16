/* ==========================================================================
   FORGE APPS — HOMEPAGE & SHARED PUBLIC SHELL SCRIPT
   Preserves assets/apps.js, assets/prices.js, ?preview=1, Umami, and Play links.
   ========================================================================== */
(function () {
  'use strict';

  // Admin preview support (?preview=1 reads unpublished edits from localStorage)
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

  var ICONS = {
    arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    instagram: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    youtube: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-3.2.5-4.8s-.1-3.2-.5-4.8zM9.8 15.1V8.9l5.7 3.1z"/></svg>',
    facebook: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3.1h-3V8.5c0-.9.3-1.5 1.6-1.5h1.6V4.2c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.3H7.9v3.1h2.6V21z"/></svg>'
  };

  // Localized Pro price via assets/prices.js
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

  // file:// convenience for folder links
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

  // ---------- Mobile Navigation Drawer ----------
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
    navToggle.addEventListener('click', function () {
      setMenu(drawer.hidden);
    });
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !drawer.hidden) {
        setMenu(false);
        navToggle.focus();
      }
    });
    if (window.matchMedia) {
      var mq = window.matchMedia('(min-width: 961px)');
      var onMq = function () { if (mq.matches && !drawer.hidden) setMenu(false); };
      if (mq.addEventListener) mq.addEventListener('change', onMq);
      else if (mq.addListener) mq.addListener(onMq);
    }
  }

  // ---------- Dynamic Year, Email & Socials ----------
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

  // ---------- Footer Dynamic App & Legal Links ----------
  $$('[data-foot-apps]').forEach(function (el) {
    el.innerHTML = VIS.map(function (a) {
      return '<a href="' + root + esc(a.slug) + '/">' + esc(a.name) + (a.stage !== 'live' ? ' <em>' + esc(STAGE_LABEL[a.stage] || a.stage) + '</em>' : '') + '</a>';
    }).join('') + '<a href="' + root + 'apps/">All products</a>';
  });
  $$('[data-foot-legal]').forEach(function (el) {
    var out = '<a href="' + root + 'privacy/">Website privacy</a>';
    VIS.forEach(function (a) {
      out += '<a href="' + root + esc(a.slug) + '/privacy/">' + esc(a.name) + ' privacy</a>';
    });
    el.innerHTML = out;
  });

  // ---------- Hero Meta Strip & Ecosystem Showcase ----------
  var rankedApps = VIS.slice().sort(function (a, b) {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    var r = { live: 0, test: 1, build: 2, idea: 3 };
    return (r[a.stage] || 9) - (r[b.stage] || 9);
  });

  var heroMeta = $('#hero-meta-items');
  if (heroMeta && rankedApps.length) {
    heroMeta.innerHTML = rankedApps.map(function (a) {
      return '<a class="hero-meta-item" href="' + root + esc(a.slug) + '/">' +
        '<img src="' + esc(url(a.icon)) + '" alt="" width="20" height="20">' +
        '<strong>' + esc(a.name) + '</strong>' +
        '<span>' + esc(STAGE_LABEL[a.stage] || a.stage) + '</span>' +
      '</a>';
    }).join('');
  }

  // Hero visual showcase map (uses genuine plain screenshots where available)
  var HERO_MEDIA = {
    wealthon: {
      primary: 'assets/hero/wealthon-safe-to-spend.jpg',
      primaryAlt: 'WealthOn safe-to-spend overview screen',
      secondary: 'assets/hero/wealthon-debt-free.jpg',
      secondaryAlt: 'WealthOn debt-free payoff timeline screen',
      specs: [
        ['Status', 'Live on Google Play'],
        ['Platform', 'Android'],
        ['Pricing', PRO_PRICE ? 'Free · Pro ' + PRO_PRICE + ' once' : 'Free · Pro one-time'],
        ['Data model', 'On-device · No sign-up']
      ]
    },
    sixty4: {
      primary: 'sixty4/screens/1.jpg',
      primaryAlt: 'Sixty4 search across 61 Indian diecast stores',
      secondary: 'sixty4/screens/5.jpg',
      secondaryAlt: 'Sixty4 brand and catalog index',
      specs: [
        ['Status', 'Closed testing'],
        ['Platform', 'Android'],
        ['Pricing', 'Free · No ads'],
        ['Data model', 'On-device · No sign-up']
      ]
    }
  };

  var showcaseTabs = $('#showcase-tabs');
  var showcaseBody = $('#showcase-stage');
  if (showcaseTabs && showcaseBody && VIS.length) {
    var ranked = VIS.slice().sort(function (a, b) {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      var r = { live: 0, test: 1, build: 2, idea: 3 };
      return (r[a.stage] || 9) - (r[b.stage] || 9);
    });
    var activeSlug = ranked[0].slug;

    var getScreens = function (app) {
      if (HERO_MEDIA[app.slug]) return HERO_MEDIA[app.slug];
      var s0 = app.screens && app.screens[0] ? (typeof app.screens[0] === 'string' ? app.screens[0] : app.screens[0].src) : '';
      var s1 = app.screens && app.screens[1] ? (typeof app.screens[1] === 'string' ? app.screens[1] : app.screens[1].src) : s0;
      return {
        primary: s0 || app.icon,
        primaryAlt: app.name + ' screen',
        secondary: s1 || s0 || app.icon,
        secondaryAlt: app.name + ' secondary screen',
        specs: [
          ['Status', STAGE_LABEL[app.stage] || app.stage],
          ['Platform', app.platform || 'Android']
        ]
      };
    };

    var renderShowcase = function (slug) {
      activeSlug = slug;
      var app = bySlug(slug) || ranked[0];
      var media = getScreens(app);
      $$('.showcase-tab', showcaseTabs).forEach(function (btn) {
        var isSel = btn.getAttribute('data-slug') === app.slug;
        btn.setAttribute('aria-selected', String(isSel));
      });
      showcaseBody.innerHTML =
        '<div class="showcase-info">' +
          '<div class="showcase-identity">' +
            '<img src="' + esc(url(app.icon)) + '" alt="" width="44" height="44">' +
            '<div><strong>' + esc(app.name) + '</strong><small>' + esc(app.kind || 'Product') + '</small></div>' +
          '</div>' +
          '<p class="showcase-tagline">' + esc(app.tagline || '') + '</p>' +
          '<dl class="showcase-specs">' +
            media.specs.map(function (row) {
              return '<div><dt>' + esc(row[0]) + '</dt><dd>' + esc(row[1]) + '</dd></div>';
            }).join('') +
          '</dl>' +
          '<a class="showcase-link" href="' + root + esc(app.slug) + '/">View ' + esc(app.name) + ' ' + ICONS.arrow + '</a>' +
        '</div>' +
        '<div class="showcase-screens">' +
          '<div class="screen-frame"><img src="' + esc(url(media.primary)) + '" alt="' + esc(media.primaryAlt) + '" width="440" height="860"></div>' +
          '<div class="screen-frame screen-frame-secondary"><img src="' + esc(url(media.secondary)) + '" alt="' + esc(media.secondaryAlt) + '" width="440" height="740"></div>' +
        '</div>';
    };

    showcaseTabs.innerHTML = ranked.map(function (a) {
      return '<button type="button" class="showcase-tab" role="tab" data-slug="' + esc(a.slug) + '" aria-selected="' + (a.slug === activeSlug) + '">' +
        '<img src="' + esc(url(a.icon)) + '" alt="" width="18" height="18">' + esc(a.name) +
      '</button>';
    }).join('');

    showcaseTabs.addEventListener('click', function (e) {
      var btn = e.target.closest('.showcase-tab');
      if (!btn) return;
      renderShowcase(btn.getAttribute('data-slug'));
    });

    renderShowcase(activeSlug);
  }

  // ---------- Portfolio Section (Featured + Distinct Secondary Layouts) ----------
  var portfolioEl = $('#portfolio-stack');
  var buildPortfolio = function (reviewsData) {
    if (!portfolioEl || !VIS.length) return;
    var rank = { live: 0, test: 1, build: 2, idea: 3 };
    var featured = VIS.filter(function (a) { return a.featured; })[0] ||
                   VIS.slice().sort(function (a, b) { return (rank[a.stage] || 9) - (rank[b.stage] || 9); })[0];
    var rest = VIS.filter(function (a) { return a !== featured; });

    var ratingFor = function (slug) {
      if (!reviewsData || !reviewsData.apps || !reviewsData.apps[slug]) return null;
      var revs = (reviewsData.apps[slug].reviews || []).filter(function (r) { return r && r.stars; });
      if (!revs.length) return null;
      var avg = revs.reduce(function (s, r) { return s + r.stars; }, 0) / revs.length;
      return { avg: (Math.round(avg * 10) / 10).toFixed(1), count: revs.length };
    };

    var featScreens = featured.slug === 'wealthon'
      ? ['assets/hero/wealthon-safe-to-spend.jpg', 'assets/hero/wealthon-whats-due.jpg']
      : (featured.screens || []).slice(0, 2).map(function (s) { return typeof s === 'string' ? s : s.src; });
    var featRating = ratingFor(featured.slug);
    var featDesc = (featured.about && featured.about[0]) || featured.tagline || '';

    var featuredFacts = (featured.facts || []).slice(0, 3).map(function (f) {
      return '<div class="product-fact"><dt>' + esc(f[0]) + '</dt><dd>' + esc(localPrice(f[1])) + '</dd></div>';
    }).join('');
    if (featRating) {
      featuredFacts += '<div class="product-fact"><dt>Google Play</dt><dd>' + esc(featRating.avg) + ' ★ (' + featRating.count + ' review' + (featRating.count === 1 ? '' : 's') + ')</dd></div>';
    }

    var featuredHtml =
      '<article class="product-featured" data-slug="' + esc(featured.slug) + '" data-reveal>' +
        '<div class="product-featured-body">' +
          '<div>' +
            '<div class="product-header">' +
              '<div class="product-id">' +
                '<img src="' + esc(url(featured.icon)) + '" alt="' + esc(featured.name) + ' icon" width="52" height="52">' +
                '<div><h3>' + esc(featured.name) + '</h3><span class="product-category">' + esc(featured.kind || 'Product') + '</span></div>' +
              '</div>' +
              '<span class="status-badge" data-stage="' + esc(featured.stage) + '">' + esc(STAGE_LABEL[featured.stage] || featured.stage) + '</span>' +
            '</div>' +
            '<p class="product-tagline" style="margin-top:22px">' + esc(featured.tagline || '') + '</p>' +
            '<p class="product-desc">' + esc(featDesc) + '</p>' +
            (featured.points && featured.points.length
              ? '<ul class="product-points">' + featured.points.slice(0, 3).map(function (pt) {
                  return '<li>' + ICONS.check + esc(pt) + '</li>';
                }).join('') + '</ul>'
              : '') +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:20px">' +
            (featuredFacts ? '<dl class="product-facts-bar" style="margin:0">' + featuredFacts + '</dl>' : '') +
            '<div class="product-actions">' +
              '<a class="btn btn-primary" href="' + root + esc(featured.slug) + '/">View Product ' + ICONS.arrow + '</a>' +
              (featured.stage === 'live' && featured.playUrl
                ? '<a class="btn btn-secondary" href="' + esc(featured.playUrl) + '" target="_blank" rel="noopener">Get it on Google Play</a>'
                : '') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="product-featured-media">' +
          (featScreens[0] ? '<div class="media-phone-shot"><img src="' + esc(url(featScreens[0])) + '" alt="' + esc(featured.name) + ' primary screen" loading="lazy" width="440" height="810"></div>' : '') +
          (featScreens[1] ? '<div class="media-phone-shot offset"><img src="' + esc(url(featScreens[1])) + '" alt="' + esc(featured.name) + ' secondary screen" loading="lazy" width="440" height="710"></div>' : '') +
        '</div>' +
      '</article>';

    var secondaryHtml = '';
    if (rest.length) {
      secondaryHtml = '<div class="product-secondary-grid' + (rest.length > 1 ? ' multi' : '') + '">' +
        rest.map(function (app) {
          var screens = (app.screens || []).slice(0, 2).map(function (s) { return typeof s === 'string' ? s : s.src; });
          var desc = (app.about && app.about[0]) || app.tagline || '';
          var facts = (app.facts || []).slice(0, 3).map(function (f) {
            return '<div class="product-fact"><dt>' + esc(f[0]) + '</dt><dd>' + esc(localPrice(f[1])) + '</dd></div>';
          }).join('');
          return '<article class="product-row" data-slug="' + esc(app.slug) + '" data-reveal>' +
            '<div class="product-row-media' + (screens.length < 2 ? ' single' : '') + '">' +
              (screens.length
                ? screens.map(function (src, idx) {
                    return '<div class="shot-card"><img src="' + esc(url(src)) + '" alt="' + esc(app.name) + ' screenshot ' + (idx + 1) + '" loading="lazy" width="360" height="620"></div>';
                  }).join('')
                : '<div class="shot-card" style="padding:36px;display:grid;place-items:center;border-radius:14px;border-bottom:1px solid var(--color-border-strong);margin-bottom:28px"><img src="' + esc(url(app.icon)) + '" alt="' + esc(app.name) + ' icon" style="width:88px;height:88px;aspect-ratio:1;border-radius:20px"></div>') +
            '</div>' +
            '<div class="product-row-body">' +
              '<div>' +
                '<div class="product-header">' +
                  '<div class="product-id">' +
                    '<img src="' + esc(url(app.icon)) + '" alt="' + esc(app.name) + ' icon" width="52" height="52">' +
                    '<div><h3>' + esc(app.name) + '</h3><span class="product-category">' + esc(app.kind || 'Product') + '</span></div>' +
                  '</div>' +
                  '<span class="status-badge" data-stage="' + esc(app.stage) + '">' + esc(STAGE_LABEL[app.stage] || app.stage) + '</span>' +
                '</div>' +
                '<p class="product-tagline" style="margin-top:20px">' + esc(app.tagline || '') + '</p>' +
                '<p class="product-desc">' + esc(desc) + '</p>' +
                (app.points && app.points.length
                  ? '<ul class="product-points">' + app.points.slice(0, 3).map(function (pt) {
                      return '<li>' + ICONS.check + esc(pt) + '</li>';
                    }).join('') + '</ul>'
                  : '') +
              '</div>' +
              '<div style="display:flex;flex-direction:column;gap:18px">' +
                (facts ? '<dl class="product-facts-bar" style="margin:0">' + facts + '</dl>' : '') +
                '<div class="product-actions">' +
                  '<a class="btn btn-primary" href="' + root + esc(app.slug) + '/">View Product ' + ICONS.arrow + '</a>' +
                  (app.stage === 'test'
                    ? '<a class="btn btn-secondary" href="' + root + 'contact/?app=' + esc(app.slug) + '&topic=launch">Request launch note</a>'
                    : '') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</article>';
        }).join('') +
      '</div>';
    }

    portfolioEl.innerHTML = featuredHtml + secondaryHtml;
    observeReveals();
  };

  buildPortfolio(null);
  if (window.fetch) {
    fetch(root + 'assets/reviews.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d) buildPortfolio(d); })
      .catch(function () {});
  }

  // ---------- Latest Updates Ledger ----------
  var updatesEl = $('#updates-ledger');
  var updatesSection = $('#updates');
  if (updatesEl) {
    var visibleUpdates = (F.updates || []).filter(function (u) {
      if (!u.app) return true;
      var a = bySlug(u.app);
      return a && !a.hidden;
    }).slice(0, 3);

    var CAT_NAMES = { release: 'Release', beta: 'Testing', feature: 'Feature', fix: 'Fix', studio: 'Company' };
    if (!visibleUpdates.length) {
      if (updatesSection) updatesSection.hidden = true;
    } else {
      updatesEl.innerHTML = visibleUpdates.map(function (u) {
        var a = u.app ? bySlug(u.app) : null;
        var cat = u.cat || 'studio';
        var appBadge = a
          ? '<a class="update-app" href="' + root + esc(a.slug) + '/"><img src="' + esc(url(a.icon)) + '" alt="" width="22" height="22">' + esc(a.name) + '</a>'
          : '<span class="update-app"><span class="update-app-badge" aria-hidden="true">FA</span>Forge Apps</span>';
        return '<article class="update-row">' +
          '<span class="update-date">' + esc(u.date || '') + '</span>' +
          '<div>' + appBadge + '</div>' +
          '<div class="update-content"><h3>' + esc(u.title || 'Update') + '</h3><p>' + esc(u.text || '') + '</p></div>' +
          '<span class="update-cat">' + esc(CAT_NAMES[cat] || cat) + '</span>' +
        '</article>';
      }).join('');
    }
  }

  // ---------- Scroll Reveals (Restrained & accessible) ----------
  function observeReveals() {
    var els = $$('[data-reveal]:not(.is-visible)');
    if (!els.length) return;
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var vh = window.innerHeight || 900;
    els.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < vh * 1.05) el.classList.add('is-visible');
    });
    var remaining = $$('[data-reveal]:not(.is-visible)');
    if (!remaining.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0.04 });
    remaining.forEach(function (el) { io.observe(el); });
  }
  observeReveals();

  // ---------- Analytics (cookie-free Umami, preserved from apps.js) ----------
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
      if (window.umami && typeof window.umami.track === 'function') {
        window.umami.track(name, data || {});
      }
      if (typeof window.faGA === 'function') {
        window.faGA(name, data || {});
      }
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
    else if (/^mailto:/.test(h)) window.forgeTrack('email-click', { page: location.pathname });
    else if (/youtube\.com|youtu\.be/.test(h)) window.forgeTrack('social-click', { network: 'youtube' });
    else if (/instagram\.com/.test(h)) window.forgeTrack('social-click', { network: 'instagram' });
    else if (/facebook\.com/.test(h)) window.forgeTrack('social-click', { network: 'facebook' });
  }, true);

  // Android Play Store direct intent handler (preserved)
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
