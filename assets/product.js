/* ==========================================================================
   FORGE APPS — PRODUCTS, PRODUCT DETAIL, REVIEWS, UPDATES & INSIGHTS LOGIC
   ========================================================================== */
(function () {
  'use strict';

  var F = window.FORGE || { apps: [], updates: [] };
  var VIS = (F.apps || []).filter(function (a) { return !a.hidden; });
  var root = document.documentElement.getAttribute('data-root') || '';
  var pageApp = document.documentElement.getAttribute('data-app') || '';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };
  var url = function (p) { return !p ? '' : /^(data:|https?:|\/)/.test(p) ? p : root + p; };
  var shotSrc = function (x) { return typeof x === 'string' ? x : x.src; };
  var shotCap = function (x) { return typeof x === 'string' ? '' : (x.caption || ''); };
  var bySlug = function (s) { return (F.apps || []).filter(function (a) { return a.slug === s; })[0]; };
  var ytId = function (u) {
    var m = String(u || '').match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : '';
  };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var STAGES = ['idea', 'build', 'test', 'live'];
  var STAGE_WORD = { idea: 'Planned', build: 'In development', test: 'Closed testing', live: 'On Google Play' };
  var FILTER_LABEL = { live: 'On Google Play', test: 'Closed testing', build: 'In development', idea: 'Planned' };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var when = function (d) {
    var t = new Date(d);
    return isNaN(t) ? '' : t.getDate() + ' ' + MON[t.getMonth()] + ' ' + t.getFullYear();
  };

  var ICONS = {
    arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    play: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>'
  };

  // Localized Pro price via assets/prices.js
  var PRO_PRICE = (function () {
    try {
      var P = window.FORGE_PRICES;
      if (!P) return null;
      var z = Intl.DateTimeFormat().resolvedOptions().timeZone;
      var c = P.zones[z], k = pageApp || 'wealthon', m = P[k];
      return (c && m && m[c]) || null;
    } catch (e) {
      return null;
    }
  })();
  var localPrice = function (t) {
    return String(t).replace(/\s*₹[\d,]+\s*/g, PRO_PRICE ? ' ' + PRO_PRICE + ' ' : ' ').replace(/\s{2,}/g, ' ').trim();
  };

  // ---------- 1. Products Directory (/apps/) ----------
  var dir = $('#apps-directory');
  if (dir) {
    // Hero: one phone screen per app, apps on Google Play first.
    var heroShots = $('#apps-hero-shots');
    if (heroShots) {
      heroShots.innerHTML = VIS.slice().sort(function (a, b) { return STAGES.indexOf(b.stage) - STAGES.indexOf(a.stage); })
        .map(function (a) {
          var shot = (a.screens || []).slice(0, 1).map(shotSrc)[0];
          return shot ? '<a href="' + root + esc(a.slug) + '/"><img src="' + esc(url(shot)) + '" alt="' + esc(a.name) + ' app screen"></a>' : '';
        }).filter(Boolean).slice(0, 2).join('');
    }

    var renderApps = function () {
      dir.innerHTML = VIS.map(function (a, idx) {
        var screens = a.slug === 'wealthon'
          ? ['assets/hero/wealthon-safe-to-spend.jpg', 'assets/hero/wealthon-debt-free.jpg']
          : (a.screens || []).slice(0, 2).map(shotSrc);
        var desc = (a.about && a.about[0]) || a.tagline || '';
        var isDarkMedia = true;
        var facts = (a.facts || []).slice(0, 3).map(function (f) {
          var fk = Array.isArray(f) ? f[0] : (f.k || f.label || '');
          var fv = Array.isArray(f) ? f[1] : (f.v || f.value || '');
          return '<div class="product-fact"><dt>' + esc(fk) + '</dt><dd>' + esc(localPrice(fv)) + '</dd></div>';
        }).join('');
        var primaryCta = '<a class="btn btn-primary" href="' + root + esc(a.slug) + '/">View Product ' + ICONS.arrow + '</a>';
        var secondaryCta = a.stage === 'live' && a.playUrl
          ? '<a class="btn btn-secondary" href="' + esc(a.playUrl) + '" target="_blank" rel="noopener">Get it on Google Play</a>'
          : (a.stage === 'test' ? '<a class="btn btn-secondary" href="' + root + 'contact/?app=' + esc(a.slug) + '&topic=launch">Request launch note</a>' : '');

        return '<article class="app-showcase-row' + (idx % 2 === 1 ? ' is-reversed' : '') + '" data-slug="' + esc(a.slug) + '" data-stage="' + esc(a.stage) + '" data-cat="' + esc((a.kind || '').toLowerCase()) + '" data-search="' + esc((a.name + ' ' + (a.kind || '') + ' ' + a.tagline + ' ' + desc).toLowerCase()) + '">' +
          '<div class="app-showcase-row-body">' +
            '<div>' +
              '<div class="product-header">' +
                '<div class="product-id">' +
                  '<img src="' + esc(url(a.icon)) + '" alt="' + esc(a.name) + ' icon" width="52" height="52">' +
                  '<div><h3>' + esc(a.name) + '</h3><span class="product-category">' + esc(a.kind || 'Product') + '</span></div>' +
                '</div>' +
                '<span class="status-badge" data-stage="' + esc(a.stage) + '">' + esc(STAGE_WORD[a.stage] || a.stage) + '</span>' +
              '</div>' +
              '<p class="product-tagline" style="margin-top:20px">' + esc(a.tagline || '') + '</p>' +
              '<p class="product-desc">' + esc(desc) + '</p>' +
              (a.points && a.points.length
                ? '<ul class="product-points">' + a.points.slice(0, 3).map(function (p) { return '<li>' + ICONS.check + esc(p) + '</li>'; }).join('') + '</ul>'
                : '') +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:18px">' +
              (facts ? '<dl class="product-facts-bar" style="margin:0">' + facts + '</dl>' : '') +
              '<div class="product-actions">' + primaryCta + secondaryCta + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="app-showcase-row-media' + (isDarkMedia ? ' is-dark' : '') + (screens.length < 2 ? ' single' : '') + '">' +
            (screens.length
              ? screens.map(function (s, idx) {
                  return '<div class="app-showcase-shot"><img src="' + esc(url(s)) + '" alt="' + esc(a.name) + ' screenshot ' + (idx + 1) + '" loading="lazy" width="360" height="620"></div>';
                }).join('')
              : '<div style="padding:36px;display:grid;place-items:center"><img src="' + esc(url(a.icon)) + '" alt="" width="88" height="88" style="border-radius:18px"></div>') +
          '</div>' +
        '</article>';
      }).join('');
    };
    renderApps();
    if (window.forgeObserveReveals) window.forgeObserveReveals();

    var fbar = $('#apps-filter'), search = $('#apps-search'), empty = $('#apps-empty'), countEl = $('#apps-count');
    if (fbar) {
      var present = STAGES.slice().reverse().filter(function (s) { return VIS.some(function (a) { return a.stage === s; }); });
      var opts = [['all', 'All products · ' + VIS.length]].concat(present.map(function (s) { return [s, FILTER_LABEL[s]]; }));
      fbar.innerHTML = opts.map(function (o, i) {
        return '<button type="button" class="filter-chip' + (i === 0 ? ' is-active' : '') + '" data-f="' + o[0] + '" aria-pressed="' + (i === 0) + '">' + o[1] + '</button>';
      }).join('');
      var filt = 'all', q = '';
      var apply = function () {
        var shown = 0;
        $$('.app-showcase-row', dir).forEach(function (row) {
          var ok = (filt === 'all' || row.getAttribute('data-stage') === filt) && (!q || row.getAttribute('data-search').indexOf(q) > -1);
          row.hidden = !ok;
          if (ok) shown++;
        });
        if (countEl) countEl.textContent = shown + (shown === 1 ? ' product' : ' products');
        if (empty) empty.hidden = shown > 0;
      };
      fbar.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        $$('button', fbar).forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        filt = b.getAttribute('data-f');
        apply();
      });
      if (search) search.addEventListener('input', function () { q = search.value.trim().toLowerCase(); apply(); });
      apply();
    }
  }

  // ---------- 2. Individual Product Page (/<slug>/) ----------
  function initProductPage(app) {
    var need = {
      screens: !!(app.screens && app.screens.length),
      videos: !!(app.videos && app.videos.length),
      about: !!(app.about && app.about.length)
    };
    $$('[data-needs]').forEach(function (el) { el.hidden = !need[el.getAttribute('data-needs')]; });

    // Hero screenshots
    var hs = $('#ah-shots');
    if (hs) {
      var screens = app.slug === 'wealthon'
        ? ['assets/hero/wealthon-safe-to-spend.jpg', 'assets/hero/wealthon-debt-free.jpg']
        : (app.screens || []).slice(0, 2).map(shotSrc);
      if (screens.length >= 2) {
        hs.classList.remove('solo');
        hs.innerHTML =
          '<div class="hero-shot-card"><img src="' + esc(url(screens[0])) + '" alt="' + esc(app.name) + ' primary screen" fetchpriority="high" width="440" height="830"></div>' +
          '<div class="hero-shot-card secondary"><img src="' + esc(url(screens[1])) + '" alt="' + esc(app.name) + ' secondary screen" loading="lazy" width="440" height="710"></div>';
      } else if (screens.length === 1) {
        hs.classList.add('solo');
        hs.innerHTML = '<div class="hero-shot-card"><img src="' + esc(url(screens[0])) + '" alt="' + esc(app.name) + ' screen" fetchpriority="high"></div>';
      } else {
        hs.classList.add('solo');
        hs.innerHTML = '<img src="' + esc(url(app.icon)) + '" alt="' + esc(app.name) + ' icon" width="120" height="120" style="border-radius:24px;border:1px solid rgba(255,255,255,0.16)">';
      }
    }

    // Facts strip
    var fx = $('#app-facts');
    if (fx) {
      if (app.facts && app.facts.length) {
        fx.innerHTML = app.facts.slice(0, 5).map(function (f) {
          return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(localPrice(f[1])) + '</dd></div>';
        }).join('');
      } else {
        fx.hidden = true;
      }
    }

    // Stage indicator & tracker
    $$('[data-stage-word]').forEach(function (el) {
      el.textContent = STAGE_WORD[app.stage] || app.stage;
      var badge = el.closest('.status-badge');
      if (badge) badge.setAttribute('data-stage', app.stage);
    });
    $$('[data-stage-tracker]').forEach(function (el) {
      var cur = STAGES.indexOf(app.stage);
      el.innerHTML = '<div class="stage-bar"><ol class="stage-steps">' +
        STAGES.map(function (s, i) {
          var cls = i < cur ? 'done' : i === cur ? 'now' : '';
          return '<li class="' + cls + '">' + esc(STAGE_WORD[s] || s) + '</li>';
        }).join('') +
      '</ol></div>';
    });

    // Play / testing CTAs
    $$('[data-play]').forEach(function (el) {
      var label = $('span', el) || el;
      if (app.playUrl && app.stage === 'live') {
        el.href = app.playUrl; el.removeAttribute('aria-disabled'); el.target = '_blank'; el.rel = 'noopener';
        label.textContent = 'Get it on Google Play';
      } else if (app.stage === 'test' && app.testUrl) {
        el.href = '#join'; el.removeAttribute('aria-disabled'); el.removeAttribute('target');
        label.textContent = 'Join the closed test';
      } else if (app.playUrl) {
        el.href = app.playUrl; el.removeAttribute('aria-disabled'); el.target = '_blank'; el.rel = 'noopener';
        label.textContent = 'Open on Google Play';
      } else {
        el.setAttribute('aria-disabled', 'true'); el.removeAttribute('href');
        label.textContent = 'Coming soon to Google Play';
      }
    });

    if (F.playName && app.stage === 'live' && app.playUrl) {
      $$('[data-play]').forEach(function (el) {
        if (el.parentNode && !$('.product-dev-by', el.parentNode.parentNode)) {
          var devHtml = '<small class="product-dev-by">Published by ' + (F.playDevUrl ? '<a href="' + esc(F.playDevUrl) + '" target="_blank" rel="noopener">' + esc(F.playName) + '</a>' : esc(F.playName)) + ' on Google Play</small>';
          el.parentNode.insertAdjacentHTML('afterend', devHtml);
        }
      });
    }

    $$('[data-play-note]').forEach(function (el) {
      if (app.stage === 'test') {
        el.hidden = false;
        el.innerHTML = 'Free · ' + esc(app.platform || 'Android') + ' · Currently in closed testing' + (app.testUrl ? ' · <a href="' + esc(app.testUrl) + '" target="_blank" rel="noopener">Open test opt-in</a>' : '');
      } else if (app.stage !== 'live' && !app.playUrl) {
        el.hidden = false;
        el.textContent = 'In active development. Release availability will appear here when ready.';
      }
    });

    // Screenshots strip + lightbox
    var sh = $('#app-screens');
    if (sh && need.screens) {
      sh.innerHTML = app.screens.map(function (x, i) {
        var cap = shotCap(x);
        return '<button type="button" class="shot-tile" data-i="' + i + '" aria-label="Open screen ' + (i + 1) + (cap ? ': ' + esc(cap) : '') + '">' +
          '<img src="' + esc(url(shotSrc(x))) + '" alt="' + esc(cap || app.name + ' screenshot ' + (i + 1)) + '" width="236" height="420" loading="lazy">' +
          (cap ? '<span>' + esc(cap) + '</span>' : '') +
        '</button>';
      }).join('');

      var fitArrows = function () {
        $$('.carousel-controls').forEach(function (ar) {
          ar.style.visibility = sh.scrollWidth > sh.clientWidth + 4 ? '' : 'hidden';
        });
      };
      fitArrows();
      window.addEventListener('resize', fitArrows);
      window.addEventListener('load', fitArrows);
      $$('[data-shots-dir]').forEach(function (b) {
        b.addEventListener('click', function () {
          sh.scrollBy({ left: parseInt(b.getAttribute('data-shots-dir'), 10) * sh.clientWidth * 0.75, behavior: reduce ? 'auto' : 'smooth' });
        });
      });

      var dlg = document.createElement('dialog');
      dlg.className = 'lightbox';
      dlg.setAttribute('aria-label', app.name + ' screenshots');
      dlg.innerHTML =
        '<div class="lb-controls">' +
          '<div style="display:flex;gap:8px"><button type="button" class="lb-btn v-prev">← Prev</button><button type="button" class="lb-btn v-next">Next →</button></div>' +
          '<button type="button" class="lb-btn v-close">Close ×</button>' +
        '</div>' +
        '<figure><img alt=""><figcaption></figcaption></figure>';
      document.body.appendChild(dlg);
      var cur = 0, img = $('img', dlg), capEl = $('figcaption', dlg);
      var showShot = function (i) {
        cur = (i + app.screens.length) % app.screens.length;
        var x = app.screens[cur];
        img.src = url(shotSrc(x));
        img.alt = shotCap(x) || app.name + ' screen ' + (cur + 1);
        capEl.textContent = (cur + 1) + ' / ' + app.screens.length + (shotCap(x) ? ' · ' + shotCap(x) : '');
      };
      sh.addEventListener('click', function (e) {
        var b = e.target.closest('.shot-tile');
        if (!b || !dlg.showModal) return;
        showShot(parseInt(b.getAttribute('data-i'), 10));
        dlg.showModal();
      });
      $('.v-close', dlg).addEventListener('click', function () { dlg.close(); });
      $('.v-prev', dlg).addEventListener('click', function () { showShot(cur - 1); });
      $('.v-next', dlg).addEventListener('click', function () { showShot(cur + 1); });
      dlg.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') showShot(cur - 1);
        if (e.key === 'ArrowRight') showShot(cur + 1);
      });
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    }

    // Interactive feature tour tabs
    $$('[data-story="tabs"]').forEach(function (st) {
      var items = $$('.tour-item', st), screens = $$('[data-si]', st);
      var setActive = function (idx) {
        items.forEach(function (b, i) { b.classList.toggle('on', i === idx); b.setAttribute('aria-pressed', String(i === idx)); });
        screens.forEach(function (im) { im.classList.toggle('on', +im.getAttribute('data-si') === idx); });
      };
      items.forEach(function (b, i) { b.addEventListener('click', function () { setActive(i); }); });
      setActive(0);
    });

    // About paragraphs
    var ab = $('#app-about');
    if (ab && need.about) {
      ab.innerHTML = app.about.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    }

    // Videos (YouTube privacy-enhanced)
    var vd = $('#app-videos');
    if (vd && need.videos) {
      vd.innerHTML = app.videos.map(function (v) {
        var id = ytId(v.youtube || v.src || '');
        if (!id) return '';
        var tall = v.vertical || /\/shorts\//.test(v.youtube || v.src || '');
        return '<figure class="vid ' + (tall ? 'tall' : 'wide') + '">' +
          '<button type="button" class="yt-play" data-yt="' + id + '" aria-label="Play video: ' + esc(v.title || app.name) + '">' +
            '<img src="https://i.ytimg.com/vi/' + id + '/' + (tall ? 'oar2' : 'hqdefault') + '.jpg" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg\'">' +
            '<span class="yt-btn" aria-hidden="true">' + ICONS.play + '</span>' +
          '</button><figcaption>' + esc(v.title || '') + '</figcaption></figure>';
      }).join('');
      vd.addEventListener('click', function (e) {
        var b = e.target.closest('.yt-play'); if (!b) return;
        var f = document.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + b.getAttribute('data-yt') + '?autoplay=1&rel=0&playsinline=1';
        f.title = b.getAttribute('aria-label');
        f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        f.allowFullscreen = true;
        b.replaceWith(f);
      });
    }
    $$('[data-needs-video-link]').forEach(function (el) { el.hidden = !need.videos; });

    // Pricing (localized via prices.js)
    var pz = $('#pricing'), PR = app.pricing;
    if (pz && PR && PR.show !== false) {
      var tick = function (t, n) {
        return '<li>' + ICONS.check + '<span>' + esc(t) + (n ? ' <em class="fnote">' + esc(n) + '</em>' : '') + '</span></li>';
      };
      var ttl = $('#pricing-title', pz); if (ttl && PR.title) ttl.textContent = PR.title;
      var ld2 = $('.section-lead', pz); if (ld2) { ld2.textContent = PR.lead || ''; ld2.hidden = !PR.lead; }
      var fr = PR.free || {}, pro = PR.pro, ps = $('.pricing-grid', pz);
      if (ps) {
        ps.innerHTML =
          '<div class="plan-card">' +
            '<div class="plan-head"><p class="plan-name">' + esc(fr.name || 'Free') + '</p><span class="status-badge">Free</span></div>' +
            '<p class="plan-amt">' + esc(fr.amount || 'Free') + '</p>' +
            '<ul class="plan-list">' + (fr.items || []).map(function (t) { return tick(t); }).join('') + '</ul>' +
          '</div>' +
          (pro ? '<div class="plan-card pro">' +
            '<div class="plan-head"><p class="plan-name">' + esc(pro.name || 'Pro') + '</p>' + (pro.badge ? '<span class="status-badge" data-stage="build">' + esc(pro.badge) + '</span>' : '') + '</div>' +
            (pro.soon
              ? '<p class="plan-amt">' + esc(pro.soonText || 'Coming later') + (pro.note ? ' <small>' + esc(pro.note) + '</small>' : '') + '</p>'
              : '<p class="plan-amt" data-price="{price} &lt;small&gt;' + esc(pro.note || '') + '&lt;/small&gt;">' + esc(pro.fallback || 'Pay once') + ' <small>in your currency</small></p>') +
            (pro.groups || []).map(function (g) {
              return '<div class="pgroup">' + (g.title ? '<h3>' + esc(g.title) + '</h3>' : '') + '<ul class="plan-list">' + (g.items || []).map(function (it) { return typeof it === 'string' ? tick(it) : tick(it.text, it.note); }).join('') + '</ul></div>';
            }).join('') +
          '</div>' : '');
      }
    } else if (pz && (!PR || PR.show === false)) {
      pz.hidden = true;
    }

    // Product updates from apps.js
    var upHost = $('#app-updates');
    if (upHost) {
      var appUps = (F.updates || []).filter(function (u) { return u.app === app.slug; });
      if (!appUps.length) {
        var upSec = upHost.closest('section');
        if (upSec) upSec.hidden = true;
      } else {
        upHost.innerHTML = '<div class="ledger-wrap">' + appUps.map(function (u) {
          return '<div class="led-i"><div class="led-r" style="cursor:default">' +
            '<span class="led-d">' + esc(u.date || '') + '</span>' +
            '<span class="led-a">' + esc(app.name) + '</span>' +
            '<span><span class="ch-cat ' + esc(u.cat || 'feature') + '">' + esc(u.cat || 'update') + '</span></span>' +
            '<span class="led-t">' + esc(u.title || '') + (u.ver ? '<span class="ver">' + esc(u.ver) + '</span>' : '') + '</span>' +
            '<span></span></div>' +
            (u.text ? '<div class="led-x" style="display:block"><p>' + esc(u.text) + '</p></div>' : '') +
          '</div>';
        }).join('') + '</div>';
      }
    }

    $$('[data-feedback]').forEach(function (el) { el.href = root + 'contact/?app=' + encodeURIComponent(app.slug); });
    $$('[data-notify]').forEach(function (el) { el.href = root + 'contact/?app=' + encodeURIComponent(app.slug) + '&topic=launch'; el.hidden = app.stage === 'live'; });

    if (PRO_PRICE) $$('[data-price]').forEach(function (el) { el.innerHTML = el.getAttribute('data-price').split('{price}').join(esc(PRO_PRICE)); });

    // Closed test band (only shown if testUrl is configured)
    var tb = $('#tester-band');
    if (tb) {
      var sec = tb.closest('[data-early]');
      if (!(app.stage === 'test' && app.testUrl)) {
        if (sec) sec.hidden = true;
      } else {
        if (sec) sec.hidden = false;
        tb.className = 'tester-band';
        tb.innerHTML =
          '<div><span class="eyebrow" style="color:#94A3B8">Closed Testing</span><h3 style="margin-top:8px">Try ' + esc(app.name) + ' before launch</h3><p>Enter your Google Play email to request access to the closed test on Android.</p></div>' +
          '<div><form class="tb-form" novalidate><label for="tb-email" style="font-size:13px;color:#CBD5E1;display:block">Google Play email</label>' +
          '<div class="tb-row"><input id="tb-email" type="email" inputmode="email" autocomplete="email" placeholder="you@gmail.com" required><button class="btn btn-primary tb-btn" type="submit"><span>Request access</span></button></div>' +
          '<p class="tb-err" style="color:#FCA5A5;font-size:13px;margin-top:8px" hidden>Please enter a valid Google Play email.</p></form>' +
          '<div class="tb-done" hidden tabindex="-1"><h3>Request queued</h3><p>We will add <b class="tb-mail"></b> to the ' + esc(app.name) + ' closed test and reply by email.</p></div></div>';
        var tf = $('.tb-form', tb), ti = $('#tb-email', tb), te = $('.tb-err', tb), tbtn = $('.tb-btn', tb);
        tf.addEventListener('submit', function (e) {
          e.preventDefault();
          var em = ti.value.trim();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { te.hidden = false; ti.focus(); return; }
          var finish = function () { $('.tb-mail', tb).textContent = em; tf.hidden = true; $('.tb-done', tb).hidden = false; };
          if (!F.formKey) {
            location.href = 'mailto:' + F.email + '?subject=' + encodeURIComponent('[Forge Apps] Tester request · ' + app.name) + '&body=' + encodeURIComponent('Google Play email: ' + em);
            finish(); return;
          }
          tbtn.disabled = true; $('span', tbtn).textContent = 'Sending…';
          fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ access_key: F.formKey, subject: '[Forge Apps] Tester request · ' + app.name, from_name: 'Forge Apps website', email: em, replyto: em, topic: 'Tester request', app: app.name, message: 'Add Google account to closed test: ' + em, page: location.href })
          }).then(function (r) { if (!r.ok) throw 0; finish(); }).catch(function () { tbtn.disabled = false; $('span', tbtn).textContent = 'Request access'; te.hidden = false; te.textContent = 'Could not submit right now. Please email ' + F.email; });
        });
      }
    }

    // Structured data
    if (!$('#app-ld')) {
      var ld = {
        '@context': 'https://schema.org',
        '@type': 'MobileApplication',
        name: app.name,
        operatingSystem: app.platform || 'Android',
        applicationCategory: /financ/i.test(app.kind || '') ? 'FinanceApplication' : 'UtilitiesApplication',
        description: app.tagline,
        url: 'https://forgeapps.in/' + app.slug + '/',
        image: 'https://forgeapps.in/' + app.icon,
        author: { '@type': 'Organization', name: F.playName || 'Forge Apps', url: 'https://forgeapps.in/' },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
      };
      if (app.playUrl) ld.installUrl = app.playUrl;
      var sc = document.createElement('script'); sc.type = 'application/ld+json'; sc.id = 'app-ld'; sc.textContent = JSON.stringify(ld);
      document.head.appendChild(sc);
    }
  }
  if (pageApp) {
    var currentApp = bySlug(pageApp);
    if (currentApp) initProductPage(currentApp);
  }

  // ---------- 3. Reviews (Product page & /reviews/) ----------
  var RC = F.reviews || {}, HIDE = RC.hide || [], PIN = RC.pin || [];
  var stars = function (n) {
    var r = Math.round(n);
    return '<span class="stars" role="img" aria-label="' + (Math.round(n * 10) / 10) + ' out of 5 stars">' + '★★★★★'.slice(0, r) + '<span class="off">' + '★★★★★'.slice(0, 5 - r) + '</span></span>';
  };
  var fmt = function (n) { return (Math.round(n * 10) / 10).toFixed(1); };

  function normReviews(d) {
    var out = {};
    VIS.forEach(function (a) {
      var all = ((d && d.apps && d.apps[a.slug] && d.apps[a.slug].reviews) || []).filter(function (r) { return r && r.id && r.stars; });
      var list = all.filter(function (r) { return r.text && HIDE.indexOf(r.id) === -1; }).map(function (r) { r.app = a.slug; return r; });
      list.sort(function (x, y) {
        var px = PIN.indexOf(x.id), py = PIN.indexOf(y.id);
        if (px !== py) return (px === -1 ? 99 : px) - (py === -1 ? 99 : py);
        return String(y.date).localeCompare(String(x.date));
      });
      var dist = [0, 0, 0, 0, 0];
      all.forEach(function (r) { dist[5 - r.stars]++; });
      var man = (RC.rating || {})[a.slug], rating = null;
      if (man && +man.stars > 0) rating = { stars: +man.stars, count: +man.count || 0, manual: true };
      else if (all.length) rating = { stars: all.reduce(function (s, r) { return s + r.stars; }, 0) / all.length, count: all.length };
      out[a.slug] = { list: list, rating: rating, dist: all.length ? dist : null, total: all.length };
    });
    return out;
  }

  var rvCard = function (r, showApp) {
    var a = bySlug(r.app) || {}, who = r.author || 'Google Play user';
    return '<article class="rvc"><div class="rvc-h"><span class="rvc-av" aria-hidden="true">' + esc(who.charAt(0).toUpperCase()) + '</span><span><b>' + esc(who) + '</b><small>' + stars(r.stars) + (r.date ? ' · ' + when(r.date) : '') + '</small></span></div>' +
      '<p>' + esc(r.text) + '</p>' + (r.reply && r.reply.text ? '<div class="rvc-rep"><b>Reply from Forge Apps</b>' + esc(r.reply.text) + '</div>' : '') +
      '<div class="rvc-f">' + (showApp ? '<a class="rvc-app" href="' + root + esc(a.slug) + '/"><img src="' + esc(url(a.icon)) + '" alt="" width="20" height="20">' + esc(a.name) + '</a>' : '') + '<span>Google Play</span></div></article>';
  };
  var rvSummary = function (a, R) {
    if (!R.rating) return '';
    var bars = R.dist ? '<div class="rv-bars">' + R.dist.map(function (n, i) {
      var w = R.total ? Math.round(n / R.total * 100) : 0;
      return '<div><span>' + (5 - i) + '</span><i style="--w:' + w + '%"></i><span>' + n + '</span></div>';
    }).join('') + '</div>' : '';
    return '<div class="rv-sum"><div><div class="rv-big">' + fmt(R.rating.stars) + '</div>' + stars(R.rating.stars) + '<p class="rv-cnt">' + (R.rating.manual ? (R.rating.count ? R.rating.count + ' ratings' : 'Rating') + ' on Google Play' : 'From ' + R.total + ' review' + (R.total === 1 ? '' : 's') + ' on Google Play') + '</p></div>' + bars + '</div>';
  };

  if (pageApp || $('#rv-page')) {
    (window.fetch ? fetch(root + 'assets/reviews.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }) : Promise.resolve({}))
      .then(normReviews)
      .then(function (RV) {
        var app = pageApp && bySlug(pageApp);
        if (app && !app.hidden && (RC.apps || {})[app.slug] !== false) {
          var R = RV[app.slug], n = R.list.length;
          if (n || app.stage === 'live') {
            var sec = document.createElement('section');
            sec.className = 'page-section canvas';
            sec.id = 'reviews';
            sec.setAttribute('aria-labelledby', 'rv-title');
            sec.innerHTML = '<div class="container"><div class="section-header-row" style="margin-bottom:24px"><div><span class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span>Google Play Reviews</span><h2 class="section-title" id="rv-title" style="margin-top:8px">User feedback.</h2></div>' +
              (n > 6 ? '<a class="text-link" href="' + root + 'reviews/?app=' + esc(app.slug) + '">All ' + n + ' reviews ' + ICONS.arrow + '</a>' : '') + '</div>' +
              (n ? rvSummary(app, R) + '<div class="rv-grid">' + R.list.slice(0, 6).map(function (r) { return rvCard(r, false); }).join('') + '</div>'
                : (R.rating ? rvSummary(app, R) : '') + '<div class="empty-state"><h3>No reviews yet</h3><p>Tried ' + esc(app.name) + '? Leave a review on Google Play to share feedback.</p>' + (app.playUrl ? '<a class="btn btn-primary" style="margin-top:16px" href="' + esc(app.playUrl) + '" target="_blank" rel="noopener">Write a review on Google Play</a>' : '') + '</div>') +
              '</div>';
            var before = $('#faq') || $('#support');
            if (before) before.parentNode.insertBefore(sec, before);
            if (window.forgeObserveReveals) window.forgeObserveReveals();
          }
        }

        var pg = $('#rv-page');
        if (pg) {
          var withR = VIS.filter(function (a) { return (RC.apps || {})[a.slug] !== false && (RV[a.slug].list.length || RV[a.slug].rating); });
          var q = (location.search.match(/[?&]app=([a-z0-9-]+)/) || [])[1], cur = withR.some(function (a) { return a.slug === q; }) ? q : '', st = 0;
          var draw = function () {
            var apps = cur ? [bySlug(cur)] : withR, list = [];
            apps.forEach(function (a) { list = list.concat(RV[a.slug].list); });
            if (!cur) list.sort(function (x, y) { return String(y.date).localeCompare(String(x.date)); });
            if (st) list = list.filter(function (r) { return st === 3 ? r.stars <= 3 : r.stars === st; });
            $('#rv-sums', pg).innerHTML = apps.map(function (a) {
              var R = RV[a.slug];
              return R.rating ? '<div style="margin-bottom:24px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><a class="rvc-app" href="' + root + esc(a.slug) + '/"><img src="' + esc(url(a.icon)) + '" alt="" width="20" height="20">' + esc(a.name) + '</a>' + (a.playUrl ? '<a class="text-link" href="' + esc(a.playUrl) + '" target="_blank" rel="noopener">Write a review ' + ICONS.arrow + '</a>' : '') + '</div>' + rvSummary(a, R) + '</div>' : '';
            }).join('');
            $('#rv-list', pg).innerHTML = list.length ? list.map(function (r) { return rvCard(r, !cur); }).join('') : '<div class="empty-state"><h3>No matching reviews</h3><p>Google Play reviews will appear here as visitors write them.</p></div>';
            $$('[data-rapp]', pg).forEach(function (b) { var on = b.getAttribute('data-rapp') === cur; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
            $$('[data-rst]', pg).forEach(function (b) { var on = +b.getAttribute('data-rst') === st; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
            if (window.forgeObserveReveals) window.forgeObserveReveals();
          };
          $('#rv-apps', pg).innerHTML = withR.length > 1 ? '<button type="button" class="filter-chip" data-rapp="">All products</button>' + withR.map(function (a) { return '<button type="button" class="filter-chip" data-rapp="' + esc(a.slug) + '"><img src="' + esc(url(a.icon)) + '" alt="" width="20" height="20">' + esc(a.name) + '</button>'; }).join('') : '';
          pg.addEventListener('click', function (e) {
            var b = e.target.closest('[data-rapp]'); if (b) { cur = b.getAttribute('data-rapp'); try { history.replaceState(null, '', cur ? '?app=' + cur : location.pathname); } catch (er) {} draw(); return; }
            b = e.target.closest('[data-rst]'); if (b) { st = +b.getAttribute('data-rst'); draw(); }
          });
          draw();
        }
      });
  }

  // ---------- 4. Updates Ledger (/updates/) & Insights (/insights/) ----------
  var catGuess = function (t) { return /live|launch|released/i.test(t) ? 'release' : /test/i.test(t) ? 'beta' : /fix|bug/i.test(t) ? 'fix' : /new |added|now /i.test(t) ? 'feature' : 'studio'; };
  var CN = { release: 'Release', beta: 'Closed testing', feature: 'Feature', fix: 'Fix', studio: 'Company' };
  var U = (F.updates || []).filter(function (u) {
    return !u.app || VIS.some(function (a) { return a.slug === u.app; });
  }).map(function (u) {
    return { date: u.date, app: u.app, text: u.text, more: u.more || '', ver: u.ver || '', cat: u.cat || catGuess(u.text), title: u.title || String(u.text).split(/[:;]|\.\s/)[0] };
  });

  var ledger = $('#ch-list');
  if (ledger) {
    var fa = 'all', fc = 'all', A = $('#ch-app'), C = $('#ch-cat'), E = $('#ch-empty');
    var cn = function (k) { return U.filter(function (u) { return (u.app || '') === k; }).length; };
    var tabs = [['all', 'All products', '', U.length]].concat(VIS.filter(function (a) { return cn(a.slug); }).map(function (a) { return [a.slug, a.name, url(a.icon), cn(a.slug)]; })).concat(cn('') ? [['', 'Company', '', cn('')]] : []);
    if (A) A.innerHTML = tabs.map(function (t, i) { return '<button type="button" class="filter-chip' + (i ? '' : ' is-active') + '" data-a="' + esc(t[0]) + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + (t[2] ? '<img src="' + esc(t[2]) + '" alt="" width="20" height="20">' : '') + esc(t[1]) + ' <em>' + t[3] + '</em></button>'; }).join('');
    if (C) C.innerHTML = '<option value="all">All categories</option>' + Object.keys(CN).filter(function (k) { return U.some(function (u) { return u.cat === k; }); }).map(function (k) { return '<option value="' + k + '">' + CN[k] + '</option>'; }).join('');
    var drawLedger = function () {
      var r = U.filter(function (u) { return (fa === 'all' || (u.app || '') === fa) && (fc === 'all' || u.cat === fc); });
      if (E) E.hidden = !!r.length;
      ledger.hidden = !r.length;
      var cnt = $('#ch-n'); if (cnt) cnt.textContent = r.length + ' update' + (r.length === 1 ? '' : 's') + ' · newest first';
      ledger.innerHTML = '<div class="led-hd" aria-hidden="true"><span>Date</span><span>Product</span><span>Type</span><span>Summary</span><span></span></div>' +
        r.map(function (u, i) {
          var a = bySlug(u.app), hasMore = u.title !== u.text || u.more;
          return '<div class="led-i' + (i === 0 && hasMore ? ' open' : '') + '" role="listitem">' +
            '<button type="button" class="led-r" aria-expanded="' + (i === 0 && hasMore ? 'true' : 'false') + '"' + (hasMore ? '' : ' disabled') + '>' +
              '<span class="led-d">' + esc(u.date) + '</span>' +
              '<span class="led-a">' + (a ? '<img src="' + esc(url(a.icon)) + '" alt="" width="20" height="20">' + esc(a.name) : 'Forge Apps') + '</span>' +
              '<span><span class="ch-cat ' + esc(u.cat) + '">' + esc(CN[u.cat] || u.cat) + '</span></span>' +
              '<span class="led-t">' + esc(u.title) + (u.ver ? '<span class="ver">' + esc(u.ver) + '</span>' : '') + '</span>' +
              '<span class="led-pl" aria-hidden="true">' + (hasMore ? '+' : '') + '</span>' +
            '</button>' +
            (hasMore ? '<div class="led-x">' + (u.title !== u.text ? '<p>' + esc(u.text) + '</p>' : '') + (u.more ? '<p>' + esc(u.more) + '</p>' : '') + '</div>' : '') +
          '</div>';
        }).join('');
    };
    ledger.addEventListener('click', function (ev) { var b = ev.target.closest('.led-r'); if (!b || b.disabled) return; var it = b.parentNode, o = !it.classList.contains('open'); it.classList.toggle('open', o); b.setAttribute('aria-expanded', String(o)); });
    if (A) A.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; fa = b.getAttribute('data-a'); $$('button', A).forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); }); drawLedger(); });
    if (C) C.addEventListener('change', function () { fc = C.value; drawLedger(); });
    drawLedger();
  }

  var insStream = $('#insights-stream');
  if (insStream) {
    var insFilter = $('#insights-filter'), curCat = 'all';
    if (insFilter) {
      var cats = [['all', 'All notes']].concat(Object.keys(CN).filter(function (k) { return U.some(function (u) { return u.cat === k; }); }).map(function (k) { return [k, CN[k]]; }));
      insFilter.innerHTML = cats.map(function (c, i) { return '<button type="button" class="filter-chip' + (i === 0 ? ' is-active' : '') + '" data-c="' + c[0] + '" aria-pressed="' + (i === 0) + '">' + c[1] + '</button>'; }).join('');
      insFilter.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        curCat = b.getAttribute('data-c');
        $$('button', insFilter).forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        drawInsights();
      });
    }
    var drawInsights = function () {
      var rows = U.filter(function (u) { return curCat === 'all' || u.cat === curCat; });
      if (!rows.length) {
        insStream.innerHTML = '<div class="empty-state"><h3>No entries in this category</h3><p>Check back as new product milestones and engineering updates are published.</p></div>';
        return;
      }
      insStream.innerHTML = rows.map(function (u) {
        var a = bySlug(u.app);
        return '<article class="insight-entry">' +
          '<div class="insight-meta">' +
            '<span>' + esc(u.date || '') + '</span>' +
            '<span>·</span>' +
            '<span class="ch-cat ' + esc(u.cat) + '">' + esc(CN[u.cat] || u.cat) + '</span>' +
            (a ? '<a class="rvc-app" href="' + root + esc(a.slug) + '/"><img src="' + esc(url(a.icon)) + '" alt="" width="20" height="20">' + esc(a.name) + '</a>' : '<span>Forge Apps</span>') +
          '</div>' +
          '<h2>' + esc(u.title) + '</h2>' +
          '<p>' + esc(u.text) + '</p>' +
          (u.more ? '<p>' + esc(u.more) + '</p>' : '') +
        '</article>';
      }).join('');
      if (window.forgeObserveReveals) window.forgeObserveReveals();
    };
    drawInsights();
  }
})();
