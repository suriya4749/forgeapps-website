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
  var shead = function (eyebrow, title, lede, aside) {
    return '<div class="g12 shead rv"><p class="eyebrow">' + esc(eyebrow) + '</p><h2 class="h2">' + accent(title) + '</h2>' + (aside || '') + (lede ? '<p class="lede">' + esc(lede) + '</p>' : '') + '</div>';
  };

  /* ---------------- shell ---------------- */
  var LOGO = '<svg viewBox="10 22 80 72" aria-hidden="true"><g transform="translate(0,3)"><path transform="translate(0,14)" d="M16 42 H80 a4 4 0 0 1 4 4 V50 a4 4 0 0 1 -4 4 H66 L60 64 H68 V74 H32 V64 H40 L34 54 H30 C22 54 16 49 16 42 Z" fill="#14161B"/><rect x="40" y="36" width="20" height="20" rx="5" fill="#FF6B35"/><g transform="translate(50,29.5) rotate(-25 0 6)" fill="#14161B"><rect x="5" y="-6" width="31" height="5" rx="2.5"/><rect x="-6" y="-12" width="12" height="18" rx="2"/></g></g></svg>';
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
    var links = navItems.map(function (it) {
      var kids = (it.children || []).map(function (c) { return '<a href="' + R + esc(c.href) + '"><b>' + esc(c.label) + '</b><small>' + esc(c.note || '') + '</small></a>'; }).join('');
      return '<li><a class="l" href="' + R + esc(it.href) + '"' + (isCur(it) ? ' aria-current="page"' : '') + '>' + esc(it.label) + '</a>' + (kids ? '<div class="sub">' + kids + '</div>' : '') + '</li>';
    }).join('');
    mount.outerHTML = '<a class="skip" href="#main">Skip to content</a><header class="nav"><a class="brand" href="' + (R || './') + '" aria-label="Forge Apps home">' + LOGO + '<span>Forge Apps</span></a>' +
      '<nav aria-label="Main"><ul class="nav-links">' + links + '</ul></nav>' +
      '<div class="nav-cta"><a class="btn sm" href="' + R + esc(cta.href) + '" data-track="nav-cta">' + esc(cta.label) + ' ' + ARROW + '</a>' +
      '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="sheet"><i aria-hidden="true"></i>Menu</button></div></header>' +
      '<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-label="Menu" aria-hidden="true"><div class="dim"></div><div class="panel"><div class="top"><span class="brand">' + LOGO + '<span>Forge Apps</span></span><button class="menu-btn" type="button" data-close>Close</button></div>' +
      '<ol>' + navItems.map(function (it) {
        return '<li><a class="big" href="' + R + esc(it.href) + '"' + (isCur(it) ? ' aria-current="page"' : '') + '>' + esc(it.label) + '</a>' + ((it.children || []).length ? '<div class="kids">' + it.children.map(function (c) { return '<a href="' + R + esc(c.href) + '">' + esc(c.label) + '</a>'; }).join('') + '</div>' : '') + '</li>';
      }).join('') + '</ol>' +
      '<div class="sfoot"><a class="btn" href="' + R + esc(cta.href) + '">' + esc(cta.label) + ' ' + ARROW + '</a><a class="arrow" href="mailto:' + esc(F.email) + '" style="align-self:flex-start">' + esc(F.email) + '</a></div></div></div>';
    var sheet = $('#sheet'), openBtn = $('.nav .menu-btn'), last = null;
    var setOpen = function (o) {
      sheet.classList.toggle('open', o); sheet.setAttribute('aria-hidden', String(!o)); openBtn.setAttribute('aria-expanded', String(o));
      document.documentElement.style.overflow = o ? 'hidden' : '';
      if (o) { last = document.activeElement; var f = $('[data-close]', sheet); f && f.focus(); } else if (last) last.focus();
    };
    openBtn.addEventListener('click', function () { setOpen(true); });
    sheet.addEventListener('click', function (e) { if (e.target.classList.contains('dim') || e.target.closest('[data-close]') || e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (!sheet.classList.contains('open')) return;
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'Tab') { var f = $$('a,button', $('.panel', sheet)); var a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
  }
  var fm = $('#fa-foot');
  if (fm) {
    var soc = ['instagram', 'youtube', 'facebook'].filter(function (k) { return F[k]; }).map(function (k) { return '<a href="' + esc(F[k]) + '" target="_blank" rel="noopener" aria-label="Forge Apps on ' + k.charAt(0).toUpperCase() + k.slice(1) + '">' + SOC[k] + '</a>'; }).join('');
    fm.outerHTML = '<footer class="foot"><div class="foot-top"><div class="foot-brand"><a class="brand" href="' + (R || './') + '">' + LOGO + '<span>Forge Apps</span></a>' +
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
      if (l.id === 'products') body = (l.items || []).map(function (n) { return '<div class="node big"><b>' + esc(n) + '</b><small>' + (cnt[n] ? cnt[n] + ' in the catalogue' : 'None in the public catalogue yet') + '</small></div>'; }).join('');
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
        return '<article class="g12 prod rv' + (i % 2 ? ' flip' : '') + '"><div class="txt"><span class="num">' + pad(i + 1) + ' · ' + esc(a.kind || 'Application') + '</span><h3 class="h1">' + esc(a.name) + '</h3>' + chip(a) +
          '<p class="lede">' + esc(a.tagline) + '</p>' + ((a.points || []).length ? '<ul class="facts">' + a.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '') + '<div class="acts">' + acts + '</div></div>' +
          '<div class="vis" role="group" aria-label="' + esc(a.name) + ' screenshots">' + phones(a, 3) + '</div></article>';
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
      return '<article class="g12 prod rv' + (i % 2 ? ' flip' : '') + '"><div class="txt"><span class="num">' + pad(i + 1) + ' · ' + esc(a.kind || '') + '</span><h3 class="h1">' + esc(a.name) + '</h3>' + chip(a) + '<p class="lede">' + esc(a.tagline) + '</p>' +
        '<div class="acts"><a class="btn" href="' + R + esc(a.slug) + '/" data-track="product-' + esc(a.slug) + '">View ' + esc(a.name) + ' ' + ARROW + '</a>' + (a.stage === 'live' && a.playUrl ? '<a class="btn line" href="' + esc(a.playUrl) + '" target="_blank" rel="noopener" data-track="play-' + esc(a.slug) + '">Google Play</a>' : '') + '</div></div>' +
        '<div class="vis" role="group" aria-label="' + esc(a.name) + ' screenshots">' + phones(a, 3) + '</div></article>';
    };
    return '<section class="cat-sec" id="applications"><div class="cat-title"><h2 class="h2">Applications</h2><span class="muted">' + apps.length + ' in the catalogue</span></div>' + (apps.length ? apps.map(card).join('') : '<div class="empty"><b>No applications yet.</b></div>') + '</section>' +
      '<section class="cat-sec" id="websites"><div class="cat-title"><h2 class="h2">Websites</h2><span class="muted">' + sites.length + ' in the catalogue</span></div>' +
      (sites.length ? sites.map(card).join('') : '<div class="empty"><b>No public websites yet.</b><span>Websites in the Forge Apps ecosystem will be listed here once they are approved for the public catalogue.</span></div>') + '</section>' +
      '<div class="legend"><span><b>Active</b> verified and available</span><span><b>In development</b> being built or in testing, not yet public</span><span><b>Internal</b> used by Forge Apps, not a product</span></div>';
  };

  $$('[data-fa]').forEach(function (el) { var f = R_[el.getAttribute('data-fa')]; if (f) el.outerHTML = f(el); });

  /* ---------------- gentle reveal on scroll ---------------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (n) { io.observe(n); });
  } else rv.forEach(function (n) { n.classList.add('in'); });
})();
