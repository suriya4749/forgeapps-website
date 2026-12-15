/* Forge Apps — home page renderers (Phase 2 redesign). Everything is built from assets/apps.js; nothing is hard-coded here.
   Renders: hero screen showcase (#hs), product catalogue (#products), featured spotlight (#spotlight),
   per-product privacy links (#v2-pols) and the updates feed (#news-feed).
   Other home sections are filled by site.js / v3.js: hero text, tester band, reviews strip, numbers, FAQ, section order. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var F = window.FORGE || { apps: [] };
  var V = (F.apps || []).filter(function (a) { return !a.hidden; });
  var bySlug = function (s) { return V.filter(function (a) { return a.slug === s; })[0]; };
  var shot = function (s) { return !s ? '' : typeof s === 'string' ? s : s.src; };
  var cap = function (s) { return !s || typeof s === 'string' ? '' : (s.caption || ''); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STAGE_WORD = { idea: 'Idea', build: 'Being built', test: 'In testing', live: 'On Google Play' };
  var RANK = { live: 0, test: 1, build: 2, idea: 3 };
  var featured = V.filter(function (a) { return a.featured; })[0] || V.slice().sort(function (a, b) { return (RANK[a.stage] || 9) - (RANK[b.stage] || 9); })[0];
  var ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var badge = function (a) { return '<span class="p-st st-' + esc(a.stage) + '"><i aria-hidden="true"></i>' + esc(STAGE_WORD[a.stage] || a.stage) + '</span>'; };

  /* ---------- hero: screen showcase ---------- */
  var hs = $('#hs');
  if (hs && V.length) {
    var items = [], seen = {};
    var add = function (src, slug, alt) { if (!src || seen[src]) return; var a = bySlug(slug); if (!a) return; seen[src] = 1; items.push({ src: src, a: a, alt: alt || a.name + ' screen' }); };
    ((F.home && F.home.hero && F.home.hero.screens) || []).forEach(function (x) {
      x = typeof x === 'string' ? { src: x } : x;
      var slug = x.app || ((String(x.src).match(/hero\/([a-z0-9-]+?)-/) || [])[1]);
      add(x.src, slug, x.label ? x.label + ' screen' : '');
    });
    if (featured) (featured.screens || []).slice(0, 5).forEach(function (s) { if (items.length < 5) add(shot(s), featured.slug, cap(s) || featured.name + ' screen'); });
    if (!items.length) V.forEach(function (a) { (a.screens || []).slice(0, 2).forEach(function (s) { add(shot(s), a.slug, cap(s)); }); });
    if (items.length) {
      var n = items.length, cur = 0, timer = null, held = false;
      hs.innerHTML = '<div class="h-phones">' + items.map(function (it, i) {
        return '<figure class="h-ph" data-i="' + i + '"><div class="h-ph-in"><img src="' + esc(it.src) + '" alt="' + esc(it.alt) + '" width="270" height="480"' + (i < 2 ? '' : ' loading="lazy"') + '></div></figure>';
      }).join('') + '</div><div class="h-cap"><a class="h-cap-app" href="#"></a>' +
        (n > 1 ? '<div class="h-dots" role="group" aria-label="Choose screen">' + items.map(function (it, i) { return '<button type="button" data-i="' + i + '" aria-label="Show screen ' + (i + 1) + ' of ' + n + '"></button>'; }).join('') + '</div>' : '') + '</div>';
      var figs = $$('.h-ph', hs), dots = $$('.h-dots button', hs), capA = $('.h-cap-app', hs);
      var show = function (i) {
        cur = (i + n) % n;
        figs.forEach(function (f, k) {
          var d = (k - cur + n) % n;
          f.className = 'h-ph' + (d === 0 ? ' is-cur' : d === 1 ? ' is-next' : (d === n - 1 && n > 2) ? ' is-prev' : '');
          f.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
        });
        dots.forEach(function (b, k) { b.setAttribute('aria-current', k === cur ? 'true' : 'false'); });
        var a = items[cur].a;
        capA.href = a.slug + '/'; capA.innerHTML = '<img src="' + esc(a.icon) + '" alt="" width="28" height="28"><span><b>' + esc(a.name) + '</b><small>' + esc(a.kind || '') + ' · ' + esc(STAGE_WORD[a.stage] || '') + '</small></span>' + ARROW;
      };
      var stop = function () { clearInterval(timer); timer = null; };
      var start = function () { if (reduce || n < 2 || timer || held) return; timer = setInterval(function () { show(cur + 1); }, 5000); };
      hs.addEventListener('click', function (e) {
        var b = e.target.closest('.h-dots button'), f = e.target.closest('.h-ph');
        var i = b ? +b.getAttribute('data-i') : f && !f.classList.contains('is-cur') ? +f.getAttribute('data-i') : -1;
        if (i > -1) { held = true; stop(); show(i); }
      });
      hs.addEventListener('mouseenter', stop); hs.addEventListener('mouseleave', start);
      hs.addEventListener('focusin', stop); hs.addEventListener('focusout', start);
      document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
      show(0); start();
    } else hs.hidden = true;
  } else if (hs) hs.hidden = true;

  /* ---------- products ---------- */
  var grid = $('#products');
  if (grid && V.length) {
    var list = V.slice(0, 4).sort(function (a, b) { return (b === featured) - (a === featured) || (RANK[a.stage] || 9) - (RANK[b.stage] || 9); });
    var ordinary = list.filter(function (a) { return a !== featured; }).length;
    grid.innerHTML = list.map(function (a) {
      var isF = a === featured && list.length > 1;
      var wide = isF || ordinary < 2;
      var shots = (a.screens || []).slice(0, isF ? 3 : 2);
      var acts = '<a class="btn btn-dark" href="' + esc(a.slug) + '/" data-track="product-' + esc(a.slug) + '">View product ' + ARROW + '</a>';
      if (a.stage === 'live' && a.playUrl) acts += '<a class="btn btn-glass" href="' + esc(a.playUrl) + '" target="_blank" rel="noopener" data-track="play-' + esc(a.slug) + '">Google Play</a>';
      else if (a.stage === 'test' && a.testUrl) acts += '<a class="btn btn-glass" href="#early" data-track="join-' + esc(a.slug) + '">Join the test</a>';
      return '<article class="p-card' + (isF ? ' is-featured' : '') + (wide ? ' is-wide' : '') + '">' +
        '<div class="p-body"><div class="p-id"><img src="' + esc(a.icon) + '" alt="" width="52" height="52"><div><h3><a href="' + esc(a.slug) + '/">' + esc(a.name) + '</a></h3><span class="p-kind">' + esc(a.kind || 'App') + '</span></div></div>' +
        '<div class="p-meta">' + badge(a) + (isF ? '<span class="p-feat">Featured</span>' : '') + '</div>' +
        '<p class="p-tag">' + esc(a.tagline) + '</p>' +
        ((a.points || []).length ? '<ul class="p-pts">' + a.points.slice(0, 3).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="p-acts">' + acts + '</div></div>' +
        (shots.length ? '<a class="p-media" href="' + esc(a.slug) + '/" tabindex="-1" aria-hidden="true">' + shots.map(function (s) { return '<span><img src="' + esc(shot(s)) + '" alt="" width="180" height="320" loading="lazy"></span>'; }).join('') + '</a>' : '') +
        '</article>';
    }).join('');
  }

  /* ---------- featured spotlight ---------- */
  var sp = $('#spotlight');
  if (sp && featured) {
    var P = (F.home && F.home.pitch && F.home.pitch.app === featured.slug) ? F.home.pitch : {};
    var facts = (featured.facts || []).slice(0, 4);
    var shots3 = (featured.screens || []).slice(0, 3);
    var lede = P.text || (featured.about && featured.about[0]) || featured.tagline;
    var live = featured.stage === 'live' && featured.playUrl;
    sp.innerHTML = '<div class="f-copy"><p class="x-k">Featured product</p><h2 class="h2">' + esc(P.title || featured.name + '. ' + featured.tagline) + '</h2>' +
      '<p class="lead">' + esc(lede) + '</p>' +
      (facts.length ? '<dl class="f-facts">' + facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>' : '') +
      '<div class="btns">' + (live ? '<a class="btn btn-accent" href="' + esc(featured.playUrl) + '" target="_blank" rel="noopener" data-track="spotlight-play">Get it on Google Play</a>' : '') +
      '<a class="btn btn-line" href="' + esc(featured.slug) + '/" data-track="spotlight-page">See ' + esc(featured.name) + '</a></div></div>' +
      (shots3.length ? '<div class="f-art" aria-hidden="false">' + shots3.map(function (s, i) { return '<span class="f-ph f-ph' + (i + 1) + '"><img src="' + esc(shot(s)) + '" alt="' + esc(cap(s) || featured.name + ' screen ' + (i + 1)) + '" width="240" height="427" loading="lazy"></span>'; }).join('') + '</div>' : '');
    var secF = $('#featured'); if (secF && !(secF.classList.contains('sec-off-d') && secF.classList.contains('sec-off-p'))) secF.hidden = false;
  }

  /* ---------- per-product privacy links ---------- */
  var pols = $('#v2-pols');
  if (pols) pols.insertAdjacentHTML('afterbegin', V.map(function (a) { return '<a href="' + esc(a.slug) + '/privacy/"><img src="' + esc(a.icon) + '" alt="" width="20" height="20">' + esc(a.name) + ' privacy policy →</a>'; }).join(''));

  /* ---------- updates feed (newest first, as listed in apps.js) ---------- */
  var feed = $('#news-feed');
  if (feed) {
    var title = function (u) { if (u.title) return u.title; var m = String(u.text).split(/[:;]|\.\s/)[0]; return m.length > 64 ? m.slice(0, 61) + '…' : m; };
    var ups = (F.updates || []).filter(function (u) { return !u.app || bySlug(u.app); }).slice(0, 4);
    feed.innerHTML = ups.length ? ups.map(function (u) {
      var a = bySlug(u.app);
      return '<li class="n-item"><time class="n-when">' + esc(u.date) + '</time><div class="n-what"><span class="n-app">' + (a ? '<img src="' + esc(a.icon) + '" alt="" width="20" height="20">' + esc(a.name) : 'Forge Apps') + '</span><h3>' + esc(title(u)) + '</h3><p>' + esc(u.text) + '</p></div></li>';
    }).join('') : '<li class="n-empty">Nothing new yet. Check back soon.</li>';
  }
})();
