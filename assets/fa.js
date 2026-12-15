/* Forge Apps — page renderer v4. Builds the shared shell (navigation, mobile sheet, footer) and every
   section of the new pages from assets/apps.js. Pages only contain <div data-fa="..."> placeholders;
   there is no hard-coded product copy here. Sections:
   hero · eco · showcase · lifecycle · capabilities · core · progress · about · contact · catalogue */
(function () {
  'use strict';
  // The admin's "Preview" shows unpublished changes (same mechanism as the rest of the site).
  if (/[?&]preview=1/.test(location.search)) { try { var PV = JSON.parse(localStorage.getItem('forge-preview') || 'null'); if (PV && PV.apps) window.FORGE = PV; } catch (e) {} }
  var F = window.FORGE || { apps: [] };
  var R = document.documentElement.getAttribute('data-root') || '';
  var PAGE = document.documentElement.getAttribute('data-page') || '';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var url = function (p) { return !p ? '' : /^(https?:|data:|\/)/.test(p) ? p : R + p; };
  var shot = function (s) { return !s ? '' : typeof s === 'string' ? s : s.src; };
  var cap = function (s) { return !s || typeof s === 'string' ? '' : (s.caption || ''); };
  var ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var RANK = { live: 0, test: 1, build: 2, idea: 3 };
  var E = F.ecosystem || {}, S = F.story || {};
  var visible = (F.apps || []).filter(function (a) { return !a.hidden; });
  var byRank = visible.slice().sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (RANK[a.stage] || 9) - (RANK[b.stage] || 9); });
  var apps = byRank.filter(function (a) { return (a.category || 'application') === 'application'; });
  var sites = byRank.filter(function (a) { return a.category === 'website'; });
  var bySlug = function (s) { return visible.filter(function (a) { return a.slug === s; })[0]; };
  // status vocabulary: Active · In development · Internal · Planned · Public service
  var status = function (a) { return a.stage === 'live' ? ['Active', 'active'] : a.stage === 'test' ? ['In development · closed testing', 'dev'] : ['In development', 'dev']; };
  var chip = function (a) { var s = status(a); return '<span class="chip ' + s[1] + '"><i aria-hidden="true"></i>' + esc(s[0]) + '</span>'; };
  var accent = function (t) { return esc(t).replace(/\*([^*]+)\*/g, '<span class="accent">$1</span>').replace(/\n/g, '<br>'); };
  var pad = function (n) { return ('0' + n).slice(-2); };
  var phones = function (a, n, eager) {
    var list = (a.screens || []).slice(0, n || 3);
    return list.map(function (s, i) { return '<figure class="ph"><img src="' + esc(url(shot(s))) + '" alt="' + esc(cap(s) || a.name + ' screen ' + (i + 1)) + '" width="270" height="480"' + (eager ? '' : ' loading="lazy"') + '></figure>'; }).join('');
  };
  var lum = function (h) { var c = [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  var pcol = function (a) { var c = a.colors || {}; return c.bg && lum(c.bg) > .04 ? c.bg : (c.accent || '#FF6B35'); };
  var shead = function (eyebrow, title, lede, aside) {
    return '<div class="g12 shead rv"><p class="eyebrow">' + esc(eyebrow) + '</p><h2 class="h2">' + accent(title) + '</h2>' + (aside || '') + (lede ? '<p class="lede">' + esc(lede) + '</p>' : '') + '</div>';
  };

  /* ---------------- shell ---------------- */
  var LOGO = '<svg viewBox="12 12 76 82" aria-hidden="true"><g transform="translate(0,3)"><path transform="translate(0,14)" d="M16 42 H80 a4 4 0 0 1 4 4 V50 a4 4 0 0 1 -4 4 H66 L60 64 H68 V74 H32 V64 H40 L34 54 H30 C22 54 16 49 16 42 Z" fill="#111318"/><rect x="40" y="36" width="20" height="20" rx="5" fill="#FF6A2B"/><g fill="#111318"><rect x="43.5" y="39.5" width="5.5" height="5.5" rx="1.4"/><rect x="51" y="39.5" width="5.5" height="5.5" rx="1.4"/><rect x="43.5" y="47" width="5.5" height="5.5" rx="1.4"/><rect x="51" y="49" width="5.5" height="1.6" rx="0.8"/><rect x="52.95" y="47.05" width="1.6" height="5.5" rx="0.8"/></g><g transform="translate(50,29.5) rotate(-25 0 6)" fill="#111318"><rect x="5" y="-6" width="31" height="5" rx="2.5"/><rect x="-6" y="-12" width="12" height="18" rx="2"/></g><path d="M35 44 L27 40 M34 52 L25 52 M65 46 L73 43 M66 53 L75 53" stroke="#FF6A2B" stroke-width="3" stroke-linecap="round" fill="none"/></g></svg>';
  var SOC = {
    instagram: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    youtube: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-3.2.5-4.8s-.1-3.2-.5-4.8zM9.8 15.1V8.9l5.4 3.1z"/></svg>',
    facebook: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3.1h-3V8.5c0-.9.3-1.5 1.6-1.5h1.6V4.2c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.3H7.9v3.1h2.6V21z"/></svg>'
  };
  var navItems = F.nav || [{ label: 'Home', href: '' }, { label: 'Ecosystem', href: 'ecosystem/' }, { label: 'Products', href: 'products/' }, { label: 'About', href: 'about/' }, { label: 'Updates', href: 'updates/' }, { label: 'Contact', href: 'contact/' }];
  var cta = F.navCta || { label: 'Explore products', href: 'products/' };
  var isCur = function (it) { var h = it.href.replace(/#.*/, ''); return (h === '' && PAGE === 'home') || (h && PAGE === h.replace(/\/$/, '').split('/')[0]); };
  var mount = $('#fa-nav');
  if (mount) {
    var CHEV = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4.5l4 4 4-4"/></svg>';
    var inSection = function (it) { var h = it.href.replace(/#.*/, ''); return h && (PAGE === h.replace(/\/$/, '').split('/')[0] || (it.children || []).some(function (c) { return PAGE === c.href.replace(/#.*/, '').replace(/\/$/, '').split('/')[0]; })); };
    var links = navItems.map(function (it, i) {
      var kids = it.children || [];
      if (!kids.length) return '<li><a class="l" href="' + R + esc(it.href) + '"' + (isCur(it) ? ' aria-current="page"' : '') + '><span class="lt">' + esc(it.label) + '</span></a></li>';
      var id = 'sub-' + i;
      return '<li class="has-sub"><button class="l' + (inSection(it) ? ' is-cur' : '') + '" type="button" aria-expanded="false" aria-controls="' + id + '" aria-haspopup="true"><span class="lt">' + esc(it.label) + '</span>' + CHEV + '</button>' +
        '<div class="sub" id="' + id + '"><a href="' + R + esc(it.href) + '"><b>All ' + esc(it.label.toLowerCase()) + '</b><small>The full catalogue</small></a>' +
        kids.map(function (c) { return '<a href="' + R + esc(c.href) + '"><b>' + esc(c.label) + '</b><small>' + esc(c.note || '') + '</small></a>'; }).join('') + '</div></li>';
    }).join('');
    var ctaHtml = '<a class="btn sm" href="' + R + esc(cta.href) + '" data-track="nav-cta"><span class="t-lg">' + esc(cta.label) + '</span><span class="t-sm">Explore</span> ' + ARROW + '</a>';
    var mItems = navItems.map(function (it) {
      var kids = it.children || [];
      if (!kids.length) return '<li><a class="m" href="' + R + esc(it.href) + '"' + (isCur(it) ? ' aria-current="page"' : '') + '>' + esc(it.label) + '</a></li>';
      return '<li><p class="grp">' + esc(it.label) + '</p><div class="kids">' + kids.map(function (c) { return '<a class="m" href="' + R + esc(c.href) + '"><span>' + esc(c.label) + '<small>' + esc(c.note || '') + '</small></span>' + ARROW + '</a>'; }).join('') + '</div></li>';
    }).join('');
    mount.outerHTML = '<a class="skip" href="#main">Skip to content</a><header class="nav"><a class="brand" href="' + (R || './') + '" aria-label="Forge Apps home">' + LOGO + '<span class="wm"><i>Forge</i> Apps</span></a>' +
      '<nav aria-label="Main"><ul class="nav-links">' + links + '</ul></nav>' +
      '<div class="nav-cta">' + ctaHtml + '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="mnav" aria-label="Open menu">' +
      '<svg class="bars" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>' +
      '<svg class="x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div></header>' +
      '<div class="mnav" id="mnav"><div class="dim"></div><nav class="panel" aria-label="Mobile"><ul>' + mItems + '</ul><a class="btn mcta" href="' + R + esc(cta.href) + '" data-track="nav-cta-mobile">' + esc(cta.label) + ' ' + ARROW + '</a></nav></div>';

    /* desktop dropdowns: hover + click + keyboard */
    var hoverOK = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches, timer;
    var subs = $$('.has-sub');
    var setSub = function (li, o) { li.classList.toggle('open', o); $('.l', li).setAttribute('aria-expanded', String(o)); };
    var closeSubs = function (except) { subs.forEach(function (li) { if (li !== except) setSub(li, false); }); };
    subs.forEach(function (li) {
      var btn = $('.l', li), items = $$('.sub a', li);
      btn.addEventListener('click', function () { clearTimeout(timer); var o = !li.classList.contains('open'); closeSubs(li); setSub(li, o); });
      btn.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); closeSubs(li); setSub(li, true); items[0].focus(); } });
      if (hoverOK) {
        li.addEventListener('mouseenter', function () { clearTimeout(timer); closeSubs(li); setSub(li, true); });
        li.addEventListener('mouseleave', function () { timer = setTimeout(function () { setSub(li, false); }, 140); });
      }
      li.addEventListener('keydown', function (e) {
        var k = e.key, i = items.indexOf(document.activeElement);
        if (k === 'Escape' && li.classList.contains('open')) { e.preventDefault(); setSub(li, false); btn.focus(); }
        else if (k === 'ArrowDown' && i > -1) { e.preventDefault(); items[(i + 1) % items.length].focus(); }
        else if (k === 'ArrowUp' && i > -1) { e.preventDefault(); (i === 0 ? btn : items[i - 1]).focus(); }
      });
      li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) setSub(li, false); });
      $('.sub', li).addEventListener('click', function (e) { if (e.target.closest('a')) setSub(li, false); });
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.has-sub')) closeSubs(); });

    /* mobile panel */
    var mnav = $('#mnav'), mbtn = $('.menu-btn'), mq = window.matchMedia('(max-width:960px)');
    var setM = function (o) {
      mnav.classList.toggle('open', o); mbtn.setAttribute('aria-expanded', String(o)); mbtn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
      document.documentElement.style.overflow = o ? 'hidden' : '';
      if (o) closeSubs();
    };
    mbtn.addEventListener('click', function () { setM(!mnav.classList.contains('open')); });
    mnav.addEventListener('click', function (e) { if (e.target.classList.contains('dim') || e.target.closest('a')) setM(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mnav.classList.contains('open')) { setM(false); mbtn.focus(); } });
    var leave = function () { if (!mq.matches) setM(false); };
    mq.addEventListener ? mq.addEventListener('change', leave) : mq.addListener(leave);
    $$('a', mnav).forEach(function (a) { a.tabIndex = 0; });
    mnav.setAttribute('inert', ''); // inert while closed, so hidden links never take focus
    new MutationObserver(function () { mnav.classList.contains('open') ? mnav.removeAttribute('inert') : mnav.setAttribute('inert', ''); }).observe(mnav, { attributes: true, attributeFilter: ['class'] });
  }
  var fm = $('#fa-foot');
  if (fm) {
    var soc = ['instagram', 'youtube', 'facebook'].filter(function (k) { return F[k]; }).map(function (k) { return '<a href="' + esc(F[k]) + '" target="_blank" rel="noopener" aria-label="Forge Apps on ' + k.charAt(0).toUpperCase() + k.slice(1) + '">' + SOC[k] + '</a>'; }).join('');
    fm.outerHTML = '<footer class="foot"><div class="foot-top"><div class="foot-brand"><a class="brand" href="' + (R || './') + '">' + LOGO + '<span class="wm"><i>Forge</i> Apps</span></a>' +
      '<p>An independent product studio building digital products on a shared engineering foundation. Made in India.</p><div class="socials">' + soc + '</div></div>' +
      '<div class="foot-col c1"><h4>Explore</h4>' + navItems.map(function (it) { return '<a href="' + R + esc(it.href) + '">' + esc(it.label) + '</a>'; }).join('') + '</div>' +
      '<div class="foot-col c2"><h4>Products</h4>' + apps.concat(sites).map(function (a) { return '<a href="' + R + esc(a.slug) + '/">' + esc(a.name) + '</a>'; }).join('') + '<a href="' + R + 'products/">All products</a></div>' +
      '<div class="foot-col c3"><h4>Legal &amp; contact</h4><a href="' + R + 'privacy/">Website privacy</a>' + visible.map(function (a) { return '<a href="' + R + esc(a.slug) + '/privacy/">' + esc(a.name) + ' privacy</a>'; }).join('') +
      '<a href="mailto:' + esc(F.email) + '">' + esc(F.email) + '</a></div></div>' +
      '<div class="foot-bot"><span>© ' + new Date().getFullYear() + ' Forge Apps · Google Play developer: ' + esc(F.playName || 'Forge Apps Labs') + '</span><span>Made in India</span></div></footer>';
  }

  /* ---------------- section renderers ---------------- */
  var R_ = {};
  R_.hero = function () {
    var h = S.hero || {}, art = apps.slice(0, 3).filter(function (a) { return (a.screens || []).length; });
    var index = apps.concat(sites).map(function (a, i) {
      return '<a href="' + R + esc(a.slug) + '/"><span class="n">' + pad(i + 1) + '</span><span class="nm">' + esc(a.name) + '</span><span class="kd">' + esc(a.kind || '') + '</span><span class="st">' + chip(a) + '</span><span class="go">' + ARROW + '</span></a>';
    }).join('') || '<p class="none">Products will be listed here.</p>';
    return '<section class="hero" aria-labelledby="h-title"><div class="g12 hero-main"><div class="hero-copy"><p class="eyebrow">' + esc(h.eyebrow) + '</p>' +
      '<h1 class="display" id="h-title">' + accent(h.title) + '</h1><p class="lede">' + esc(h.text) + '</p>' +
      '<div class="btns"><a class="btn" href="' + R + 'products/" data-track="hero-products">Explore products ' + ARROW + '</a><a class="btn line" href="' + R + 'ecosystem/" data-track="hero-ecosystem">How the ecosystem works</a></div></div>' +
      '<div class="hero-art" role="img" aria-label="Screens from Forge Apps products">' + art.map(function (a, i) { var s = a.screens[0]; return '<figure class="ph"><img src="' + esc(url(shot(s))) + '" alt="' + esc(cap(s) || a.name + ' app screen') + '" width="270" height="480"' + (i ? '' : ' fetchpriority="high"') + '></figure>'; }).join('') + '</div></div>' +
      '<nav class="index" aria-label="Products">' + index + '</nav></section>';
  };
  R_.eco = function () {
    var L = E.layers || [], cnt = { Applications: apps.length, Websites: sites.length };
    var rows = L.map(function (l) {
      var body = '';
      if (l.id === 'products') body = (l.items || []).map(function (n) {
        var list = n === 'Applications' ? apps : sites;
        return '<div class="node big"><b>' + esc(n) + '</b><small>' + (cnt[n] ? cnt[n] + ' in the catalogue' : 'None in the public catalogue yet') + '</small>' +
          list.map(function (a) { return '<a class="node app" style="--pc:' + pcol(a) + '" href="' + R + esc(a.slug) + '/"><img src="' + esc(url(a.icon)) + '" alt="" width="52" height="52"><span><b>' + esc(a.name) + '</b>' + chip(a) + '</span></a>'; }).join('') + '</div>';
      }).join('');
      else if (l.id === 'core') body = (E.coreSystems || []).map(function (c) { return '<div class="node big"><b>' + esc(c.name) + ' <span class="chip internal"><i></i>Internal</span></b><small>Not a product</small></div>'; }).join('');
      else if (l.id === 'capabilities') body = (l.items || []).map(function (n) { return '<span class="pill">' + esc(n) + '</span>'; }).join('');
      else body = '<div class="node big dash"><b>' + esc((E.console || {}).name || l.name) + ' <span class="chip internal"><i></i>Internal</span></b><small>Private operating platform, not public</small></div>';
      return '<div class="eco-row rv"><div class="lab"><b>' + esc(l.name) + '</b><p>' + esc(l.text) + '</p></div><div class="body-c">' + body + '</div></div>';
    }).join('');
    return '<section class="s" id="ecosystem">' + shead('The ecosystem', 'One foundation. Many *products.*', E.intro, '<a class="aside arrow" href="' + R + 'ecosystem/">Read how it works ' + ARROW + '</a>') + '<div class="eco">' + rows + '</div></section>';
  };
  R_.showcase = function (el) {
    var list = el.getAttribute('data-which') === 'websites' ? sites : apps;
    return '<section class="s" id="products">' + shead('Products', 'Built for a *purpose.*', 'Each product does one job properly. Real screens, real status.', '<a class="aside arrow" href="' + R + 'products/">View the catalogue ' + ARROW + '</a>') +
      list.map(function (a, i) {
        var acts = '<a class="btn" href="' + R + esc(a.slug) + '/" data-track="product-' + esc(a.slug) + '">View ' + esc(a.name) + ' ' + ARROW + '</a>' +
          (a.stage === 'live' && a.playUrl ? '<a class="btn line" href="' + esc(a.playUrl) + '" target="_blank" rel="noopener" data-track="play-' + esc(a.slug) + '">Get it on Google Play</a>' : '<a class="arrow" href="' + R + 'contact/?app=' + esc(a.slug) + '&topic=launch">Notify me at launch</a>');
        return '<article class="g12 prod rv' + (i % 2 ? ' flip' : '') + '" style="--pc:' + pcol(a) + '"><div class="txt"><img class="pico" src="' + esc(url(a.icon)) + '" alt="" width="56" height="56"><span class="num">' + pad(i + 1) + ' · ' + esc(a.kind || 'Application') + '</span><h3 class="h1">' + esc(a.name) + '</h3>' + chip(a) +
          '<p class="lede">' + esc(a.tagline) + '</p>' + ((a.points || []).length ? '<ul class="facts">' + a.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '') + '<div class="acts">' + acts + '</div></div>' +
          '<div class="vis vv' + (i % 3) + '" role="group" aria-label="' + esc(a.name) + ' screenshots">' + phones(a, 3) + '</div></article>';
      }).join('') + '</section>';
  };
  R_.lifecycle = function () {
    var L = E.lifecycle || [], P = E.phases || [];
    return '<section class="s" id="how">' + shead('How we build', 'Discover. Research. Build. *Launch.* Improve.', 'Every product follows the same path, from the first question to the hundredth update.') +
      '<ol class="life rv">' + L.map(function (s) { return '<li><span class="n">' + esc(s.n) + '</span><h3>' + esc(s.name) + '</h3><p>' + esc(s.text) + '</p></li>'; }).join('') + '</ol>' +
      (P.length ? '<div class="phases rv">' + P.map(function (p) { return '<div><b>' + esc(p.name) + '</b><span>' + esc(p.text) + '</span></div>'; }).join('') + '</div>' : '') + '</section>';
  };
  R_.capabilities = function () {
    return '<section class="s" id="capabilities"><div class="g12 split"><div class="stick rv"><p class="eyebrow">Engineering capabilities</p><h2 class="h2">What every product can draw on.</h2><p class="lede">Shared engineering means each product does not start from zero. These are capabilities of the ecosystem, not services we sell.</p></div>' +
      '<div class="list rv">' + (E.capabilities || []).map(function (c) {
        return '<div class="row3"><h3>' + esc(c.name) + '</h3><p>' + esc(c.text) + '</p>' + (c.example ? '<p class="ex"><b>In practice</b>' + esc(c.example) + '</p>' : '<p class="ex"></p>') + '</div>';
      }).join('') + '</div></div></section>';
  };
  R_.core = function () {
    var items = (E.coreSystems || []).map(function (c) {
      return '<div class="item"><div class="tt"><h3 class="h3">' + esc(c.name) + '</h3><span class="chip internal"><i></i>Internal</span></div><p class="body">' + esc(c.text) + '</p></div>';
    }).join('');
    var con = E.console ? '<div class="item"><div class="tt"><h3 class="h3">' + esc(E.console.name) + '</h3><span class="chip internal"><i></i>Internal</span></div><p class="body">' + esc(E.console.text) + '</p></div>' : '';
    return '<section class="s" id="core"><div class="g12 core"><div class="big rv"><p class="eyebrow">Core systems</p><h2 class="h1" style="margin-top:22px">Some systems are <span class="accent">permanent.</span></h2></div><div class="items rv">' + items + con + '</div></div></section>';
  };
  R_.progress = function (el) {
    var n = +el.getAttribute('data-count') || 5;
    var ups = (F.updates || []).filter(function (u) { return !u.app || bySlug(u.app); }).slice(0, n);
    var title = function (u) { if (u.title) return u.title; var m = String(u.text).split(/[:;]|\.\s/)[0]; return m.length > 64 ? m.slice(0, 61) + '…' : m; };
    return '<section class="s" id="progress"><div class="g12 split"><div class="stick rv"><p class="eyebrow">Product progress</p><h2 class="h2">What changed lately.</h2><p class="lede">Launches, releases and improvements, as they happen.</p><a class="arrow" href="' + R + 'updates/">All updates ' + ARROW + '</a></div>' +
      '<ol class="list feed rv">' + (ups.length ? ups.map(function (u) {
        var a = bySlug(u.app);
        return '<li><time>' + esc(u.date) + '</time><div><span class="pr">' + (a ? '<img src="' + esc(url(a.icon)) + '" alt="" width="20" height="20">' + esc(a.name) : 'Forge Apps') + '</span><h3>' + esc(title(u)) + '</h3><p>' + esc(u.text) + '</p></div></li>';
      }).join('') : '<li><p class="muted">No updates yet.</p></li>') + '</ol></div></section>';
  };
  R_.about = function () {
    var A = S.about || {};
    return '<section class="s" id="about"><div class="g12"><p class="eyebrow rv" style="grid-column:1/-1;margin-bottom:28px">About Forge Apps</p><h2 class="about-st rv">' + esc(A.statement) + '</h2><p class="lede about-tx rv">' + esc(A.text) + '</p></div>' +
      '<ol class="pri rv">' + (A.principles || []).map(function (p, i) { return '<li><span class="n">' + pad(i + 1) + '</span><b>' + esc(p.name) + '</b><p>' + esc(p.text) + '</p></li>'; }).join('') + '</ol>' +
      '<div class="g12" style="margin-top:36px"><a class="arrow" href="' + R + 'about/" style="grid-column:1/-1;justify-self:start">Read about Forge Apps ' + ARROW + '</a></div></section>';
  };
  R_.contact = function () {
    var C = S.contact || {};
    return '<section class="s rule" id="contact" style="margin-top:clamp(72px,11vw,176px);padding-top:clamp(48px,7vw,112px)"><div class="g12 contact"><h2 class="h1 rv">' + esc(C.title) + '</h2><div class="side rv"><p class="lede">' + esc(C.text) + '</p><a class="mail" href="mailto:' + esc(F.email) + '" data-track="contact-mail">' + esc(F.email) + '</a><a class="btn" href="' + R + 'contact/" data-track="contact-form">Open the contact form ' + ARROW + '</a></div></div></section>';
  };
  R_.catalogue = function () {
    var card = function (a, i) {
      return '<article class="g12 prod rv' + (i % 2 ? ' flip' : '') + '" style="--pc:' + pcol(a) + '"><div class="txt"><img class="pico" src="' + esc(url(a.icon)) + '" alt="" width="56" height="56"><span class="num">' + pad(i + 1) + ' · ' + esc(a.kind || '') + '</span><h3 class="h1">' + esc(a.name) + '</h3>' + chip(a) + '<p class="lede">' + esc(a.tagline) + '</p>' +
        '<div class="acts"><a class="btn" href="' + R + esc(a.slug) + '/" data-track="product-' + esc(a.slug) + '">View ' + esc(a.name) + ' ' + ARROW + '</a>' + (a.stage === 'live' && a.playUrl ? '<a class="btn line" href="' + esc(a.playUrl) + '" target="_blank" rel="noopener" data-track="play-' + esc(a.slug) + '">Google Play</a>' : '') + '</div></div>' +
        '<div class="vis vv' + (i % 3) + '" role="group" aria-label="' + esc(a.name) + ' screenshots">' + phones(a, 3) + '</div></article>';
    };
    return '<section class="cat-sec" id="applications"><div class="cat-title"><h2 class="h2">Applications</h2><span class="muted">' + apps.length + ' in the catalogue</span></div>' + (apps.length ? apps.map(card).join('') : '<div class="empty"><b>No applications yet.</b></div>') + '</section>' +
      '<section class="cat-sec" id="websites"><div class="cat-title"><h2 class="h2">Websites</h2><span class="muted">' + sites.length + ' in the catalogue</span></div>' +
      (sites.length ? sites.map(card).join('') : '<div class="empty"><b>No public websites yet.</b><span>Websites in the Forge Apps ecosystem will be listed here once they are approved for the public catalogue.</span></div>') + '</section>' +
      '<div class="legend"><span><b>Active</b> verified and available</span><span><b>In development</b> being built or in testing, not yet public</span><span><b>Internal</b> used by Forge Apps, not a product</span></div>';
  };


  R_.product = function (el) {
    var a = bySlug(el.getAttribute('data-slug')); if (!a) return '';
    var C = a.colors || {}, pc = pcol(a), live = a.stage === 'live';
    var play = live && a.playUrl;
    var priceNow = function () { try { var P = window.FORGE_PRICES, z = Intl.DateTimeFormat().resolvedOptions().timeZone, c = P.zones[z], m = P[a.slug]; return (c && m && m[c]) || null; } catch (e) { return null; } };
    var acts = (play ? '<a class="btn" href="' + esc(a.playUrl) + '" target="_blank" rel="noopener" data-track="play-' + esc(a.slug) + '">Get it on Google Play ' + ARROW + '</a>'
      : '<a class="btn" href="' + R + 'contact/?app=' + esc(a.slug) + '&topic=launch">Notify me at launch ' + ARROW + '</a>') +
      '<a class="btn line" href="' + R + 'contact/?app=' + esc(a.slug) + '&topic=feedback">Send feedback</a>';
    var hero = '<section class="g12 pp-hero" aria-labelledby="pp-title"><div class="pp-copy"><nav class="crumbs" aria-label="Breadcrumb"><a href="' + (R || './') + '">Home</a><span>/</span><a href="' + R + 'products/">Products</a><span>/</span><span aria-current="page">' + esc(a.name) + '</span></nav>' +
      '<div class="pp-id"><img src="' + esc(url(a.icon)) + '" alt="' + esc(a.name) + ' app icon" width="72" height="72"><span>' + esc(a.kind || '') + ' · ' + esc(a.platform || 'Android') + '</span></div>' +
      '<h1 class="display" id="pp-title">' + esc(a.name) + '</h1>' + chip(a) + '<p class="lede">' + esc(a.tagline) + '</p><div class="acts">' + acts + '</div>' +
      (a.stageNote ? '<p class="pp-note">' + esc(a.stageNote) + (play ? '' : '. Not yet on Google Play.') + '</p>' : '') + '</div>' +
      '<div class="pp-art" role="group" aria-label="' + esc(a.name) + ' screenshots">' + phones(a, 3, true) + '</div></section>';
    var facts = (a.facts || []).length ? '<dl class="pp-facts rv">' + a.facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>' : '';
    var ab = a.about || [], lead = ab[0] || '';
    var more = ab.slice(1).map(function (t) { var m = /^([^:.]{3,44}):\s+([\s\S]+)$/.exec(t); return '<p>' + (m ? '<b>' + esc(m[1]) + '.</b> ' + esc(m[2]) : esc(t)) + '</p>'; }).join('');
    var about = lead ? '<section class="s"><div class="g12 pp-about"><h2 class="lead rv">' + esc(lead) + '</h2><div class="more rv">' + more + '</div></div>' +
      ((a.points || []).length ? '<ol class="pts rv">' + a.points.map(function (p, i) { return '<li><span>' + pad(i + 1) + '</span>' + esc(p) + '</li>'; }).join('') + '</ol>' : '') + '</section>' : '';
    var shots = (a.screens || []).length ? '<section class="s" id="screens">' + shead('Screens', 'A look *inside.*', '', '<div class="arrows" aria-label="Scroll screenshots"><button type="button" data-dir="-1" aria-label="Previous screens">' + ARROW + '</button><button type="button" data-dir="1" aria-label="Next screens">' + ARROW + '</button></div>') +
      '<div class="pp-shots rv" tabindex="0" role="region" aria-label="' + esc(a.name) + ' screenshots">' + a.screens.map(function (s, i) { return '<figure><img src="' + esc(url(shot(s))) + '" alt="' + esc(cap(s) || a.name + ' screen ' + (i + 1)) + '" loading="lazy" width="360" height="780">' + (cap(s) ? '<figcaption>' + esc(cap(s)) + '</figcaption>' : '') + '</figure>'; }).join('') + '</div></section>' : '';
    var PR = a.pricing, pricing = '';
    if (PR && PR.show !== false) {
      var li = function (it) { return typeof it === 'string' ? '<li>' + esc(it) + '</li>' : '<li>' + esc(it.text) + (it.note ? ' <em class="fn">' + esc(it.note) + '</em>' : '') + '</li>'; };
      var fr = PR.free || {}, pro = PR.pro, pp = priceNow();
      pricing = '<section class="s" id="pricing">' + shead('Pricing', PR.title || 'Pricing', PR.lead || '') + '<div class="price2 rv"><div><p class="pn">' + esc(fr.name || 'Free') + '</p><p class="amt">' + esc(fr.amount || '0') + '</p><ul>' + (fr.items || []).map(li).join('') + '</ul></div>' +
        (pro ? '<div><p class="pn">' + esc(pro.name || 'Pro') + (pro.badge ? ' <span class="chip"><i></i>' + esc(pro.badge) + '</span>' : '') + '</p><p class="amt">' + (pro.soon ? esc(pro.soonText || 'Coming later') : esc(pp || pro.fallback || 'Pay once')) + (pro.note || (!pro.soon && pp) ? '<small>' + esc(pro.note || '') + (!pro.soon && pp ? ' Price shown for your country, as on Google Play.' : '') + '</small>' : '') + '</p>' +
          (pro.groups || []).map(function (g) { return (g.title ? '<h4>' + esc(g.title) + '</h4>' : '') + '<ul>' + (g.items || []).map(li).join('') + '</ul>'; }).join('') + '</div>' : '') + '</div></section>';
    }
    var vid = (a.videos || [])[0];
    var video = vid ? '<p class="vid rv"><a class="arrow" href="' + esc(vid.youtube) + '" target="_blank" rel="noopener" data-track="video-' + esc(a.slug) + '">Watch the video on YouTube: ' + esc(vid.title || a.name) + ' ' + ARROW + '</a></p>' : '';
    var ups = (F.updates || []).filter(function (u) { return u.app === a.slug; }).slice(0, 4);
    var upd = ups.length ? '<section class="s"><div class="g12 split"><div class="stick rv"><p class="eyebrow">Updates</p><h2 class="h2">Progress on ' + esc(a.name) + '.</h2></div><ol class="list feed rv">' + ups.map(function (u) { return '<li><time>' + esc(u.date) + '</time><div><h3>' + esc(u.title || u.text.split(/[:;]|\.\s/)[0]) + '</h3><p>' + esc(u.text) + '</p></div></li>'; }).join('') + '</ol></div></section>' : '';
    var rev = play ? '<section class="s" id="reviews">' + shead('Reviews', 'What people say on *Google Play.*', '') + '<div id="pp-rv"></div></section>' : '';
    var links = '<section class="s"><div class="pp-links rv"><a href="privacy/">Privacy policy<small>What ' + esc(a.name) + ' does with data</small>' + ARROW + '</a><a href="terms/">Terms<small>Using ' + esc(a.name) + '</small>' + ARROW + '</a><a href="delete-account/">Delete your data<small>How to remove your data</small>' + ARROW + '</a><a href="' + R + 'contact/?app=' + esc(a.slug) + '">Contact about ' + esc(a.name) + '<small>' + esc(F.email) + '</small>' + ARROW + '</a></div></section>';
    if (play) window.setTimeout(function () { loadReviews(a); }, 0);
    return '<div class="pp" style="--pc:' + pc + '">' + hero + facts + about + shots + pricing + video + upd + rev + links + '</div>';
  };
  function loadReviews(a) {
    var box = $('#pp-rv'); if (!box || !window.fetch) return;
    var RC = F.reviews || {}, HIDE = RC.hide || [], PIN = RC.pin || [];
    fetch(R + 'assets/reviews.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (d) {
      var all = ((d && d.apps && d.apps[a.slug] && d.apps[a.slug].reviews) || []).filter(function (r) { return r && r.id && r.stars; });
      var list = all.filter(function (r) { return r.text && HIDE.indexOf(r.id) === -1; });
      list.sort(function (x, y) { var px = PIN.indexOf(x.id), py = PIN.indexOf(y.id); if (px !== py) return (px === -1 ? 99 : px) - (py === -1 ? 99 : py); return String(y.date).localeCompare(String(x.date)); });
      var man = (RC.rating || {})[a.slug], rate = null;
      if (man && +man.stars > 0) rate = { s: +man.stars, n: +man.count || 0, manual: 1 };
      else if (all.length) rate = { s: all.reduce(function (t, r) { return t + r.stars; }, 0) / all.length, n: all.length };
      var st = function (n) { return new Array(Math.round(n) + 1).join('★') + new Array(5 - Math.round(n) + 1).join('☆'); };
      var sum = rate ? '<div class="rvsum"><b>' + rate.s.toFixed(1) + '</b><span class="muted">' + (rate.n ? rate.n + (rate.manual ? ' ratings' : (rate.n === 1 ? ' review' : ' reviews')) + ' on Google Play' : 'Rating on Google Play') + '</span></div>' : '';
      box.innerHTML = sum + (list.length ? '<div class="rv3">' + list.slice(0, 3).map(function (r) {
        return '<article><span class="st" aria-label="' + r.stars + ' out of 5 stars">' + st(r.stars) + '</span><p>' + esc(r.text) + '</p><small>' + esc(r.author || 'A Google Play user') + (r.date ? ' · ' + esc(new Date(r.date).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })) : '') + '</small></article>';
      }).join('') + '</div>' : '<div class="rvempty"><b class="h3">No reviews yet.</b><p class="body">Tried ' + esc(a.name) + '? A review on Google Play helps other people find it.</p><a class="btn line" href="' + esc(a.playUrl) + '" target="_blank" rel="noopener">Write a review on Google Play</a></div>') +
        (list.length > 3 ? '<p style="padding:24px var(--g) 0"><a class="arrow" href="' + R + 'reviews/?app=' + esc(a.slug) + '">All ' + list.length + ' reviews ' + ARROW + '</a></p>' : '');
    });
  }

  $$('[data-fa]').forEach(function (el) { var f = R_[el.getAttribute('data-fa')]; if (f) el.outerHTML = f(el); });

  document.addEventListener('click', function (e) { var b = e.target.closest('.arrows button'); if (!b) return; var sc = $('.pp-shots'); if (sc) sc.scrollBy({ left: +b.getAttribute('data-dir') * sc.clientWidth * .8, behavior: 'smooth' }); });

  /* ---------------- gentle reveal on scroll ---------------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (n) { io.observe(n); });
  } else rv.forEach(function (n) { n.classList.add('in'); });
})();
