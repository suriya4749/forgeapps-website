/* Forge Apps — Website Management Workspace.
   Edits assets/apps.js and assets/prices.js, validates changes, previews via ?preview=1,
   and publishes to GitHub using a fine-grained token encrypted with PBKDF2 + AES-GCM. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var clone = function (o) { return o == null ? o : JSON.parse(JSON.stringify(o)); };
  var J = function (o) { return JSON.stringify(o == null ? null : o); };
  var getPath = function (obj, path) { return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, obj); };
  var setPath = function (obj, path, val) { var ks = path.split('.'), last = ks.pop(); var o = ks.reduce(function (o, k, n) { if (o[k] == null) o[k] = /^\d+$/.test(ks[n + 1] || last) ? [] : {}; return o[k]; }, obj); o[last] = val; };
  var b64utf8 = function (s) { return btoa(unescape(encodeURIComponent(s))); };
  var utf8b64 = function (b) { return decodeURIComponent(escape(atob(String(b).replace(/\s/g, '')))); };
  var slugify = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'new-app'; };
  var ytId = function (u) { var m = String(u || '').match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : ''; };
  var bufB64 = function (b) { return btoa(String.fromCharCode.apply(null, new Uint8Array(b))); };
  var b64Buf = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };

  var STAGES = [['idea', 'Idea'], ['build', 'Build'], ['test', 'Test'], ['live', 'Live']];
  var DEFAULT_COLORS = { bg: '#101828', bg2: '#0B1120', accent: '#2563EB', accent2: '#F97316', soft: '#E2E8F0', text: '#FFFFFF', btnBg: '#2563EB', btnText: '#FFFFFF' };
  var COLOR_LABELS = { bg: 'Panel background', bg2: 'Secondary background', accent: 'Primary accent', accent2: 'Secondary accent', soft: 'Soft tint', text: 'Text on panel', btnBg: 'Button background', btnText: 'Button text' };
  var SEC = {
    featured: ['Featured product', 'Spotlight product configuration'],
    work: ['Product portfolio', 'Portfolio display order and visibility'],
    reviews: ['Google Play reviews', 'Display verified reviews from assets/reviews.json'],
    why: ['Company positioning', 'Editorial positioning and shared foundations'],
    how: ['Build process', 'Six-stage development sequence'],
    stats: ['Portfolio metrics', 'Factual counts derived from live products and reviews'],
    founder: ['Company story', 'About Forge Apps summary'],
    early: ['Closed testing', 'Tester opt-in section (shown when testUrl is configured)'],
    news: ['Latest updates', 'Three most recent release log items'],
    faq: ['Questions', 'FAQ entries managed in Website Content'],
    contact: ['Closing CTA', 'Final call-to-action panel']
  };
  var TABS = { home: 'Home', apps: 'Products', about: 'About', updates: 'Updates', approach: 'Ecosystem', contact: 'Contact' };
  var STAT_TILES = { rating: ['Play rating', 'Average stars from Reviews'], reviews: ['Reviews on Google Play', 'Verified ratings or reviews'], updates: ['Updates shipped', 'Counted from Updates & Insights'], apps: ['Active products', 'Visible products in portfolio'] };
  var LINKS = ['#products', '#foundations', '#how-we-build', '#updates', 'apps/', 'ecosystem/', 'about/', 'insights/', 'contact/', 'contact/?topic=idea', 'contact/?topic=launch'];

  var I = {
    home: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M16 12.5h2M3 9h18"/>',
    doc: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-5-5-11 10"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/>',
    palette: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.2"/><circle cx="13" cy="8.5" r="1.2"/><circle cx="15.5" cy="12" r="1.2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
  };
  var ico = function (n, s) { return '<svg width="' + (s || 16) + '" height="' + (s || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[n] || I.grid) + '</svg>'; };
  var LOGO = function (light) {
    var mainFill = light ? '#FFFFFF' : '#101828', cutFill = light ? '#101828' : '#FFFFFF';
    return '<svg width="26" height="26" viewBox="10 22 80 72" aria-hidden="true"><g transform="translate(0,3)">' +
      '<path transform="translate(0,14)" d="M16 42 H80 a4 4 0 0 1 4 4 V50 a4 4 0 0 1 -4 4 H66 L60 64 H68 V74 H32 V64 H40 L34 54 H30 C22 54 16 49 16 42 Z" fill="' + mainFill + '"/>' +
      '<rect x="40" y="36" width="20" height="20" rx="5" fill="#F97316"/>' +
      '<g fill="' + cutFill + '"><rect x="43.5" y="39.5" width="5.5" height="5.5" rx="1.4"/><rect x="51" y="39.5" width="5.5" height="5.5" rx="1.4"/><rect x="43.5" y="47" width="5.5" height="5.5" rx="1.4"/><rect x="51" y="49" width="5.5" height="1.6" rx=".8"/><rect x="52.95" y="47.05" width="1.6" height="5.5" rx=".8"/></g>' +
      '<g transform="translate(50,29.5) rotate(-25 0 6)" fill="' + mainFill + '"><rect x="5" y="-6" width="31" height="5" rx="2.5"/><rect x="-6" y="-12" width="12" height="18" rx="2"/></g>' +
      '</g></svg>';
  };
  var GRIP = '<span class="grip" title="Drag to reorder"><i></i><i></i><i></i><i></i><i></i><i></i></span>';

  /* ---------------- state ---------------- */
  var state, orig, prices, origPrices, pending = {}, existingSlugs = [];
  var view = 'overview', contentTab = 'hero', appTab = 'details', pricingApp = null, pvMode = 'dt';
  var gh = { repo: 'suriya4749/forgeapps-website', branch: 'main', token: '', ok: false, expires: '' };
  var RVDATA = null, RVLOAD = false, COMMITS = null, COMMITS_ERR = '';

  function withDefaults(F) {
    F = clone(F || {}); F.apps = F.apps || []; F.updates = F.updates || [];
    F.analytics = F.analytics || { umami: '', cloudflare: '' };
    F.faq = F.faq || [];
    F.home = F.home || {};
    F.home.hero = F.home.hero || { label: '', title: 'Independent products.\nShared foundations.', text: '', textPhone: '', btn1: { text: 'Explore Products', href: '#products' }, btn2: { text: 'Discover Our Approach', href: '#foundations' }, screens: [], stamp: '' };
    var have = (F.home.sections || []).map(function (s) { return s.id; });
    F.home.sections = (F.home.sections || []).filter(function (s) { return SEC[s.id]; });
    Object.keys(SEC).forEach(function (k) { if (have.indexOf(k) === -1) F.home.sections.push({ id: k, desktop: true, phone: true }); });
    F.theme = F.theme || 'soft'; if (F.playName == null) F.playName = 'Forge Apps Labs'; if (F.playDevUrl == null) F.playDevUrl = '';
    F.home.pitch = F.home.pitch || { app: '', title: '', text: '' };
    F.home.follow = F.home.follow || {};
    F.stats = F.stats && F.stats.tiles ? F.stats : { tiles: ['rating', 'reviews', 'updates', 'apps'], custom: [] }; F.stats.custom = F.stats.custom || [];
    F.reviews = F.reviews || {}; F.reviews.apps = F.reviews.apps || {}; F.reviews.hide = F.reviews.hide || []; F.reviews.pin = F.reviews.pin || []; F.reviews.rating = F.reviews.rating || {};
    F.home.hero.screens = (F.home.hero.screens || []).map(function (x) { return typeof x === 'string' ? { src: x, label: '' } : x; });
    F.phone = F.phone || {};
    F.phone.topRight = F.phone.topRight || 'getapp'; F.phone.getApp = F.phone.getApp || 'auto'; F.phone.under = F.phone.under || 'socials';
    var ht = (F.phone.tabs || []).map(function (t) { return t.id; });
    F.phone.tabs = (F.phone.tabs || []).filter(function (t) { return TABS[t.id]; });
    Object.keys(TABS).forEach(function (k) { if (ht.indexOf(k) === -1) F.phone.tabs.push({ id: k, on: false }); });
    return F;
  }
  function load(F, P) {
    state = withDefaults(F); orig = clone(state);
    prices = clone(P || null); origPrices = clone(prices);
    existingSlugs = state.apps.map(function (a) { return a.slug; });
    pending = {};
  }
  load(window.FORGE, window.FORGE_PRICES);

  /* ---------------- helpers & validation ---------------- */
  function toast(msg, kind) { var t = $('#toast'); t.textContent = msg; t.className = 'toast ' + (kind || ''); t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, kind === 'bad' ? 9000 : 4000); }
  function imgSrc(p) { if (!p) return ''; if (pending[p]) return pending[p].url; if (/^(https?:|data:|blob:)/.test(p)) return p; return '../' + p; }
  function appBySlug(s) { return state.apps.filter(function (a) { return a.slug === s; })[0]; }

  function validateState() {
    var checks = [], errors = 0, warnings = 0;
    var add = function (level, text) {
      if (level === 'bad') errors++;
      if (level === 'warn') warnings++;
      checks.push({ level: level, text: text });
    };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(state.email || '')) add('bad', 'Support email is invalid or empty.');
    else add('ok', 'Support email valid (' + state.email + ')');

    var seenSlugs = {};
    state.apps.forEach(function (a) {
      if (!a.name || !a.name.trim()) add('bad', 'A product is missing its name (' + a.slug + ').');
      if (!/^[a-z0-9][a-z0-9-]*$/.test(a.slug || '')) add('bad', 'Invalid product slug: ' + a.slug);
      if (seenSlugs[a.slug]) add('bad', 'Duplicate product slug: ' + a.slug);
      seenSlugs[a.slug] = true;
      if (a.stage === 'live' && !/^https:\/\//.test(a.playUrl || '')) add('warn', a.name + ' is marked Live but has no Google Play URL.');
      if (a.stage === 'test' && !a.testUrl) add('warn', a.name + ' is in Closed testing without a testUrl (tester signup form remains hidden).');
    });
    if (!errors && !warnings) add('ok', 'All ' + state.apps.length + ' products pass schema and link checks.');
    else if (!errors) add('ok', 'Schema valid (' + state.apps.length + ' products, ' + state.updates.length + ' updates).');
    return { checks: checks, errors: errors, warnings: warnings };
  }

  function changes() {
    var out = [];
    var add = function (icon, text, file) { out.push([icon, text, file]); };
    if (J(state.home.sections) !== J(orig.home.sections)) add('✎', 'Website Content: sections & order', 'apps.js');
    if (J(state.home.hero) !== J(orig.home.hero)) add('✎', 'Website Content: hero configuration', 'apps.js');
    if (J(state.home.pitch) !== J(orig.home.pitch) || J(state.home.follow) !== J(orig.home.follow) || J(state.stats) !== J(orig.stats)) add('✎', 'Website Content: featured & metrics', 'apps.js');
    if (J(state.phone) !== J(orig.phone)) add('✎', 'Pages & Navigation: mobile view settings', 'apps.js');
    if (J(state.faq) !== J(orig.faq)) add('✎', 'Website Content: FAQ entries', 'apps.js');
    if (J(state.updates) !== J(orig.updates)) add('✎', 'Updates & Insights feed', 'apps.js');
    if (J(state.reviews) !== J(orig.reviews)) add('✎', 'Reviews & Testimonials preferences', 'apps.js');
    if (['email', 'youtube', 'instagram', 'facebook', 'formKey', 'analytics', 'playName', 'playDevUrl', 'theme'].some(function (k) { return J(state[k]) !== J(orig[k]); })) add('✎', 'Site settings, SEO & analytics', 'apps.js');
    var os = orig.apps.map(function (a) { return a.slug; }), ns = state.apps.map(function (a) { return a.slug; });
    if (J(os.filter(function (s) { return ns.indexOf(s) > -1; })) !== J(ns.filter(function (s) { return os.indexOf(s) > -1; }))) add('↕', 'Product order', 'apps.js');
    state.apps.forEach(function (a) {
      var o = orig.apps.filter(function (x) { return x.slug === a.slug; })[0];
      if (!o) { add('＋', 'New product: ' + (a.name || a.slug), a.slug + '/'); return; }
      var a2 = normApp(a), o2 = normApp(o); var p1 = a2.pricing, p2 = o2.pricing; delete a2.pricing; delete o2.pricing;
      if (J(a2) !== J(o2)) add('✎', a.name + ': details & media', 'apps.js');
      if (J(p1) !== J(p2)) add('✎', a.name + ': pricing & plans', 'apps.js');
    });
    orig.apps.forEach(function (o) { if (ns.indexOf(o.slug) === -1) add('－', 'Removed product: ' + o.name, 'apps.js'); });
    if (J(prices) !== J(origPrices)) add('✎', 'Country pricing matrix', 'prices.js');
    var used = J(state);
    Object.keys(pending).forEach(function (p) { if (used.indexOf('"' + p + '"') > -1) add('↑', 'Upload image asset', p); });
    return out;
  }

  function normApp(a) {
    a = clone(a);
    ['points', 'about', 'screens', 'videos', 'facts'].forEach(function (k) { if (Array.isArray(a[k]) && !a[k].length) delete a[k]; });
    if (a.screens) a.screens = a.screens.map(function (x) { return typeof x === 'string' ? { src: x, caption: '' } : { src: x.src, caption: x.caption || '' }; });
    a.colors = Object.assign({}, DEFAULT_COLORS, a.colors || {});
    ['hidden', 'featured', 'testUrl'].forEach(function (k) { if (!a[k]) delete a[k]; });
    Object.keys(a).forEach(function (k) { if (a[k] === undefined) delete a[k]; });
    return JSON.parse(J(a));
  }
  function dirty() { return changes().length > 0; }
  function updateStatus() {
    var n = changes().length, c = $('#chg');
    if (c) { c.className = 'chg' + (n ? ' on' : ''); c.innerHTML = '<i></i><span>' + (n ? n + ' unpublished draft change' + (n > 1 ? 's' : '') : 'Published & in sync') + '</span>'; }
    var pb = $('#btn-publish'); if (pb) pb.disabled = !n;
  }
  function touched() { updateStatus(); schedulePreview(); }

  /* ---------------- preview ---------------- */
  function previewData() {
    var s = J(state);
    Object.keys(pending).forEach(function (p) { s = s.split('"' + p + '"').join(J(pending[p].url)); });
    return s;
  }
  function writePreview() { try { localStorage.setItem('forge-preview', previewData()); return true; } catch (e) { return false; } }
  var pvT;
  function schedulePreview() {
    clearTimeout(pvT);
    pvT = setTimeout(function () {
      var f = $('#pv-frame');
      if (f && writePreview()) {
        try {
          var y = f.contentWindow.scrollY;
          f.onload = function () { try { f.contentWindow.scrollTo(0, y); } catch (e) {} };
          f.contentWindow.location.reload();
        } catch (e) { f.src = f.src; }
      }
    }, 700);
  }

  /* ---------------- image resize ---------------- */
  function readImage(file, maxW, maxH, type) {
    return new Promise(function (res, rej) {
      var img = new Image(), u = URL.createObjectURL(file);
      img.onload = function () {
        var s = Math.min(1, maxW / img.width, maxH / img.height), w = Math.round(img.width * s), h = Math.round(img.height * s);
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        var g = c.getContext('2d'); if (type === 'image/jpeg') { g.fillStyle = '#101828'; g.fillRect(0, 0, w, h); }
        g.drawImage(img, 0, 0, w, h);
        var data = c.toDataURL(type, 0.86); URL.revokeObjectURL(u);
        res({ b64: data.split(',')[1], url: data });
      };
      img.onerror = function () { URL.revokeObjectURL(u); rej(new Error('Could not read that image')); };
      img.src = u;
    });
  }

  /* ---------------- GitHub API ---------------- */
  function api(path, opts) {
    opts = opts || {};
    var headers = { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + gh.token, 'X-GitHub-Api-Version': '2022-11-28' };
    if (opts.body) headers['Content-Type'] = 'application/json';
    return fetch('https://api.github.com' + path, { method: opts.method || 'GET', headers: headers, body: opts.body ? JSON.stringify(opts.body) : undefined, cache: 'no-store' }).then(function (r) {
      var ex = r.headers.get('github-authentication-token-expiration'); if (ex) gh.expires = ex;
      if (r.status === 404 && opts.allow404) return null;
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) { var e = new Error((j && j.message) || ('GitHub error ' + r.status)); e.status = r.status; throw e; }
        return j;
      });
    });
  }
  var cpath = function (p) { return '/repos/' + gh.repo + '/contents/' + p.split('/').map(encodeURIComponent).join('/'); };
  function getFile(p) { return api(cpath(p) + '?ref=' + encodeURIComponent(gh.branch), { allow404: true }); }
  function putFile(p, b64, message) {
    return getFile(p).then(function (cur) {
      var body = { message: message, content: b64, branch: gh.branch };
      if (cur && cur.sha) body.sha = cur.sha;
      return api(cpath(p), { method: 'PUT', body: body });
    });
  }
  function checkRepo() {
    return api('/repos/' + gh.repo).then(function (r) {
      if (r.permissions && !r.permissions.push) throw new Error('Token lacks Contents: Read and write permission.');
      return r;
    });
  }
  function pull() {
    return Promise.all([getFile('assets/apps.js'), getFile('assets/prices.js')]).then(function (fs) {
      if (!fs[0]) throw new Error('assets/apps.js not found in ' + gh.repo);
      var w = {}; new Function('window', utf8b64(fs[0].content))(w);
      if (!w.FORGE || !Array.isArray(w.FORGE.apps)) throw new Error('assets/apps.js could not be parsed.');
      var p = {}; if (fs[1]) { try { new Function('window', utf8b64(fs[1].content))(p); } catch (e) {} }
      load(w.FORGE, p.FORGE_PRICES || null);
    });
  }
  function appsJs() {
    var data = clone(state);
    data.apps.forEach(function (a) {
      if (Array.isArray(a.videos)) a.videos = a.videos.filter(function (v) { return v && (v.youtube || v.src); }).map(function (v) { if (v.youtube) { delete v.src; delete v.poster; } if (!v.vertical) delete v.vertical; return v; });
      ['points', 'about', 'screens', 'videos', 'facts'].forEach(function (k) { if (Array.isArray(a[k]) && !a[k].length) delete a[k]; });
      if (a.testUrl === '') delete a.testUrl;
      if (!a.hidden) delete a.hidden;
      if (!a.featured) delete a.featured;
    });
    return '/*\n  Forge Apps — site settings and the list of apps.\n  Edit this with the admin panel (/admin/) or by hand.\n' +
      '  The first 4 apps show on the home page. stage: idea | build | test | live.\n*/\nwindow.FORGE = ' + JSON.stringify(data, null, 2) + ';\n';
  }
  function pricesJs() {
    var today = new Date().toISOString().slice(0, 10);
    return '/*\n  Pro price in each country, copied from Google Play Console (updated ' + today + ' in the admin panel).\n' +
      '  The page shows the visitor\'s own price, found from their time zone. When a price changes in Play, update it here.\n' +
      '  Generated: country code -> price, and time zone -> country code.\n*/\nwindow.FORGE_PRICES = ' + JSON.stringify(prices) + ';\n';
  }

  /* ---------------- passcode lock ---------------- */
  var LS = 'forge-admin-v2';
  var saved = function () { try { return JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { return null; } };
  var save = function (o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} };
  function keyFrom(pin, salt) {
    return crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']).then(function (base) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  function seal(token, pin) {
    var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    return keyFrom(pin, salt).then(function (k) { return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, new TextEncoder().encode(token)); })
      .then(function (ct) { return { salt: bufB64(salt), iv: bufB64(iv), ct: bufB64(ct) }; });
  }
  function unseal(rec, pin) {
    return keyFrom(pin, b64Buf(rec.salt)).then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64Buf(rec.iv) }, k, b64Buf(rec.ct)); })
      .then(function (pt) { return new TextDecoder().decode(pt); });
  }
  var lastAct = Date.now(), locked = true;
  ['pointerdown', 'keydown', 'scroll'].forEach(function (ev) { window.addEventListener(ev, function () { lastAct = Date.now(); }, { passive: true }); });
  setInterval(function () {
    var rec = saved(); var mins = (rec && rec.idle) || 30;
    if (!locked && Date.now() - lastAct > mins * 60000) lock('Session locked after ' + mins + ' minutes of inactivity.');
  }, 20000);
  function lock(msg) { locked = true; gh.token = ''; gh.ok = false; showLogin(msg); }

  function pinBoxes(id) {
    var h = '<div class="pin" id="' + id + '">';
    for (var i = 0; i < 6; i++) h += '<input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="off" aria-label="Digit ' + (i + 1) + '">';
    return h + '</div>';
  }
  function wirePin(id, done) {
    var ins = $$('#' + id + ' input');
    ins.forEach(function (inp, i) {
      inp.addEventListener('input', function () {
        inp.value = inp.value.replace(/\D/g, '').slice(-1); inp.classList.toggle('f', !!inp.value);
        if (inp.value && ins[i + 1]) ins[i + 1].focus();
        var v = ins.map(function (x) { return x.value; }).join('');
        if (v.length === 6 && done) done(v);
      });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !inp.value && ins[i - 1]) { ins[i - 1].focus(); ins[i - 1].value = ''; ins[i - 1].classList.remove('f'); } });
      inp.addEventListener('paste', function (e) { var t = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (!t) return; e.preventDefault(); ins.forEach(function (x, k) { x.value = t[k] || ''; x.classList.toggle('f', !!x.value); }); if (t.length === 6 && done) done(t); });
    });
    return { val: function () { return ins.map(function (x) { return x.value; }).join(''); }, clear: function () { ins.forEach(function (x) { x.value = ''; x.classList.remove('f'); }); ins[0].focus(); }, focus: function () { ins[0].focus(); } };
  }
  var head = function () { return '<div class="logo-row">' + LOGO(false) + 'Forge Apps <em>Website Management</em></div>'; };

  function showLogin(msg) {
    var rec = saved();
    if (!rec) return showSetup();
    $('#app').innerHTML = '<div class="center">' + head() + '<div class="box lg"><h1>Unlock workspace</h1><p>Enter your 6-digit device passcode to manage website content and publishing.</p>' +
      pinBoxes('pin') + '<p class="err" id="err">' + esc(msg || '') + '</p><button class="b pri" id="unlock" type="button">Unlock</button>' +
      '<div class="row" style="justify-content:space-between;font-size:12.5px;color:var(--color-muted)"><span>' + ico('lock', 14) + ' Auto-locks after ' + (rec.idle || 30) + 'm</span><a href="#" id="forgot">Reset device token</a></div></div>' +
      '<span class="mono sm-l">' + esc(rec.repo) + ' · ' + esc(rec.branch) + '</span></div>';
    var busy = false;
    var go = function (pin) {
      if (busy) return; if (!pin || pin.length < 6) { $('#err').textContent = 'Enter all 6 digits.'; return; }
      busy = true; $('#unlock').textContent = 'Unlocking…'; $('#err').textContent = '';
      unseal(rec, pin).then(function (token) {
        rec.tries = 0; save(rec);
        gh.repo = rec.repo; gh.branch = rec.branch; gh.token = token;
        var wasDirty = state && dirty();
        return checkRepo().then(function () { return wasDirty ? null : pull(); }).then(function () { gh.ok = true; locked = false; lastAct = Date.now(); render(); });
      }, function () {
        rec.tries = (rec.tries || 0) + 1;
        if (rec.tries >= 10) { localStorage.removeItem(LS); showSetup('10 incorrect attempts wiped the encrypted token. Reconnect GitHub to continue.'); return; }
        save(rec); busy = false; $('#unlock').textContent = 'Unlock'; $('#err').textContent = 'Incorrect passcode. ' + (10 - rec.tries) + ' attempts remaining.'; pinCtl.clear();
      }).catch(function (e) {
        busy = false; $('#unlock').textContent = 'Unlock';
        $('#err').textContent = e.status === 401 ? 'GitHub rejected the saved token (it may have expired). Reset and connect a new token.' : e.message;
      });
    };
    var pinCtl = wirePin('pin', go); pinCtl.focus();
    $('#unlock').addEventListener('click', function () { go(pinCtl.val()); });
    $('#forgot').addEventListener('click', function (e) { e.preventDefault(); if (confirm('Remove the encrypted token from this browser?')) { localStorage.removeItem(LS); showSetup(); } });
  }

  function showSetup(msg) {
    var old = null; try { old = JSON.parse(localStorage.getItem('forge-admin') || 'null'); } catch (e) {}
    var stepView = function (n) { return '<div class="steps"><span class="' + (n > 1 ? 'd' : 'n') + '"><i>' + (n > 1 ? '✓' : '1') + '</i>GitHub</span>—<span class="' + (n === 2 ? 'n' : '') + '"><i>2</i>Passcode</span>—<span><i>3</i>Workspace</span></div>'; };
    $('#app').innerHTML = '<div class="center">' + head() + '<div id="steps">' + stepView(1) + '</div><div class="box lg" style="width:min(520px,100%)"><h1>Connect repository</h1>' +
      '<p class="err">' + esc(msg || '') + '</p>' +
      '<div id="s1"><label class="f"><span>Repository</span><input id="gh-repo" value="' + esc((old && old.repo) || gh.repo) + '" autocomplete="off"></label>' +
      '<label class="f"><span>Branch</span><input id="gh-branch" value="' + esc((old && old.branch) || gh.branch) + '" autocomplete="off"></label>' +
      '<label class="f"><span>GitHub fine-grained token</span><input id="gh-token" type="password" placeholder="github_pat_…" autocomplete="off" value="' + esc((old && old.token) || '') + '"></label>' +
      '<details class="help"><summary>Token requirements</summary><ol><li>GitHub → Settings → Developer settings → <b>Fine-grained tokens</b>.</li><li>Repository access: <b>Only select repositories</b> → forgeapps-website.</li><li>Permissions → Contents: <b>Read and write</b>.</li></ol></details>' +
      '<p class="err" id="err1"></p><button class="b pri" id="check" type="button">Verify &amp; Connect</button></div>' +
      '<div id="s2" hidden><div class="f"><span>Choose a 6-digit passcode</span>' + pinBoxes('p1') + '</div><div class="f"><span>Confirm passcode</span>' + pinBoxes('p2') + '</div>' +
      '<p class="note">' + ico('lock', 14) + ' Encrypted locally with AES-GCM (PBKDF2). Ten failed unlock attempts wipe the local key.</p>' +
      '<p class="err" id="err2"></p><button class="b pri" id="finish" type="button">Save &amp; Open Workspace</button></div></div></div>';
    var p1, p2;
    $('#check').addEventListener('click', function () {
      gh.repo = $('#gh-repo').value.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\/$/, '');
      gh.branch = $('#gh-branch').value.trim() || 'main'; gh.token = $('#gh-token').value.trim();
      if (!gh.token) { $('#err1').textContent = 'Paste a token first.'; return; }
      $('#check').textContent = 'Connecting…'; $('#err1').textContent = '';
      checkRepo().then(pull).then(function () {
        $('#s1').hidden = true; $('#s2').hidden = false; $('#steps').innerHTML = stepView(2);
        p1 = wirePin('p1', function () { p2.focus(); }); p2 = wirePin('p2'); p1.focus();
      }).catch(function (e) { $('#check').textContent = 'Verify & Connect'; $('#err1').textContent = e.status === 401 ? 'Token rejected by GitHub.' : e.message; });
    });
    $('#finish').addEventListener('click', function () {
      var a = p1.val(), b = p2.val();
      if (a.length < 6) { $('#err2').textContent = 'Enter all 6 digits.'; return; }
      if (a !== b) { $('#err2').textContent = 'Passcodes do not match.'; p2.clear(); return; }
      seal(gh.token, a).then(function (rec) {
        rec.repo = gh.repo; rec.branch = gh.branch; rec.idle = 30; rec.tries = 0; rec.device = navigator.platform || ''; save(rec);
        try { localStorage.removeItem('forge-admin'); } catch (e) {}
        gh.ok = true; locked = false; lastAct = Date.now(); render(); toast('Workspace connected.', 'ok');
      });
    });
  }

  /* ---------------- shell ---------------- */
  function shell(inner, withPreview) {
    var side = [
      ['WORKSPACE'],
      ['overview', 'Overview', ico('home')],
      ['content', 'Website Content', ico('grid')],
      ['navigation', 'Pages & Navigation', ico('phone')],
      ['apps', 'Product Portfolio', ico('list')]
    ].concat(state.apps.map(function (a, i) {
      return ['app:' + i, '<img src="' + esc(imgSrc(a.icon)) + '" alt="">' + esc(a.name || 'Untitled') + '<span class="tag">' + (a.hidden ? 'hidden' : a.stage) + '</span>', ''];
    })).concat([
      ['pricing', 'Pricing & Plans', ico('wallet')],
      ['news', 'Updates & Insights', ico('doc')],
      ['reviews', 'Reviews & Testimonials', ico('chat')],
      ['media', 'Media Library', ico('image')],
      ['MANAGEMENT'],
      ['analytics', 'Analytics & Performance', ico('chart')],
      ['seo', 'SEO & Social', ico('globe')],
      ['brand', 'Brand & Design', ico('palette')],
      ['history', 'Publishing History', ico('clock')],
      ['security', 'Access & Security', ico('lock')]
    ]);

    var nav = side.map(function (s) {
      if (s.length === 1) return '<span class="g">' + s[0] + '</span>';
      var on = view === s[0];
      return '<button type="button" data-view="' + s[0] + '" class="' + (on ? 'on' : '') + '">' + s[2] + (s[2] ? '<span>' + s[1] + '</span>' : s[1]) + '</button>';
    }).join('');

    var pv = withPreview ? '<aside class="pvw"><div class="seg" style="align-self:flex-start"><button type="button" data-pv="dt" class="' + (pvMode === 'dt' ? 'on' : '') + '">Desktop</button><button type="button" data-pv="ph" class="' + (pvMode === 'ph' ? 'on' : '') + '">Mobile</button></div>' +
      '<div class="frame ' + pvMode + '"><iframe id="pv-frame" title="Live Draft Preview" src="../?preview=1"></iframe></div><p class="note">' + ico('eye', 14) + '<span>Draft preview via localStorage (?preview=1). Changes are not live until published.</span></p></aside>' : '';

    $('#app').innerHTML =
      '<div class="shell">' +
        '<aside class="side" aria-label="Workspace navigation">' +
          '<a class="side-brand" href="../" target="_blank" rel="noopener">' + LOGO(true) + '<span>Forge Apps</span><em>Admin</em></a>' +
          nav +
        '</aside>' +
        '<div class="main-col">' +
          '<header class="top"><span class="top-title">Website Management</span><span class="sp"></span>' +
            '<span class="chg" id="chg"></span>' +
            '<button type="button" class="b pvbtn" id="btn-preview">' + ico('eye', 14) + ' Preview</button>' +
            '<button type="button" class="b pri" id="btn-publish">Publish Changes</button>' +
          '</header>' +
          '<div class="lay' + (withPreview ? ' pv' : '') + '"><main id="main">' + inner + '</main>' + pv + '</div>' +
        '</div>' +
      '</div>';

    if (withPreview) writePreview();
    updateStatus();
  }

  var H = function (k, t, p, right) { return '<div class="h"><div><span class="k">' + k + '</span><h1>' + t + '</h1>' + (p ? '<p>' + p + '</p>' : '') + '</div>' + (right || '') + '</div>'; };
  var fld = function (label, path, val, o) {
    o = o || {};
    var attrs = ' data-bind="' + path + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.ro ? ' readonly' : '') + (o.max ? ' data-max="' + o.max + '"' : '') + (o.list ? ' list="' + o.list + '"' : '') + (o.cls ? ' class="' + o.cls + '"' : '');
    var inp = o.ta ? '<textarea' + attrs + '>' + esc(val) + '</textarea>' : '<input type="' + (o.type || 'text') + '"' + attrs + ' value="' + esc(val) + '">';
    return '<label class="f"><span>' + label + '</span>' + inp + (o.max ? '<span class="cnt">' + String(val || '').length + ' / ' + o.max + '</span>' : '') + (o.note ? '<span class="note">' + o.note + '</span>' : '') + '</label>';
  };
  var tg = function (path, on, invert) { return '<button type="button" class="tg' + (on ? ' on' : '') + '" data-toggle="' + path + '"' + (invert ? ' data-invert="1"' : '') + ' aria-pressed="' + !!on + '"></button>'; };
  var moveBtns = function (list, i) { return '<button type="button" class="ib" data-act="up" data-list="' + list + '" data-i="' + i + '" aria-label="Move up">↑</button><button type="button" class="ib" data-act="down" data-list="' + list + '" data-i="' + i + '" aria-label="Move down">↓</button>'; };
  var delBtn = function (list, i) { return '<button type="button" class="ib x" data-act="del" data-list="' + list + '" data-i="' + i + '" aria-label="Remove">✕</button>'; };
  var dragRow = function (list, i, cls) { return '<div class="rw ' + (cls || '') + '" draggable="true" data-dlist="' + list + '" data-di="' + i + '">'; };

  /* ---------------- views ---------------- */
  function vOverview() {
    var vis = state.apps.filter(function (a) { return !a.hidden; });
    var live = vis.filter(function (a) { return a.stage === 'live'; }).length;
    var test = vis.filter(function (a) { return a.stage === 'test'; }).length;
    var val = validateState();
    var chg = changes();
    shell(
      H('Workspace', 'Overview', 'Summary of your published configuration, draft state, and pre-publish validation.') +
      '<div class="cols4" style="margin-bottom:18px">' +
        '<div class="stat-card"><span>Visible Products</span><b>' + vis.length + '</b><small>' + live + ' live · ' + test + ' in testing</small></div>' +
        '<div class="stat-card"><span>Updates &amp; Insights</span><b>' + state.updates.length + '</b><small>Entries in release log</small></div>' +
        '<div class="stat-card"><span>Draft Changes</span><b>' + chg.length + '</b><small>' + (chg.length ? 'Ready to preview/publish' : 'In sync with repo') + '</small></div>' +
        '<div class="stat-card"><span>Validation</span><b>' + (val.errors ? val.errors + ' Error' : 'Pass') + '</b><small>' + val.warnings + ' advisory note(s)</small></div>' +
      '</div>' +
      '<div class="cols">' +
        '<div class="box pad"><h3>Quick actions</h3><p class="hint">Jump directly to common editorial workflows.</p>' +
          '<div class="row"><button type="button" class="b pri" data-view="apps">Manage Products</button><button type="button" class="b" data-view="news">Post Update</button><button type="button" class="b" data-view="content">Edit Homepage</button><button type="button" class="b" data-view="history">View History</button></div>' +
        '</div>' +
        '<div class="box pad"><h3>Pre-publish validation</h3><p class="hint">Automated schema and link checks run on the current draft.</p>' +
          '<div class="inner">' + val.checks.map(function (c) { return '<div class="val-row"><span class="val-pill ' + c.level + '">' + c.level + '</span><span>' + esc(c.text) + '</span></div>'; }).join('') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="box pad"><h3>Operational scope &amp; Contact Inbox note</h3><p class="hint" style="margin:0">Contact form enquiries from <a href="../contact/" target="_blank" rel="noopener">/contact/</a> are delivered directly to <b>' + esc(state.email) + '</b> via Web3Forms. No server-side inbox database exists in this static GitHub Pages architecture.</p></div>'
    );
  }

  function vContent() {
    var tabs = '<div class="tabs">' +
      [['hero', 'Hero & Portfolio'], ['sections', 'Sections & Order'], ['faq', 'FAQ'], ['extras', 'Metrics & Follow']].map(function (t) {
        return '<button type="button" data-ctab="' + t[0] + '" class="' + (contentTab === t[0] ? 'on' : '') + '">' + t[1] + '</button>';
      }).join('') + '</div>';

    var body = '';
    if (contentTab === 'hero') {
      var h = state.home.hero, P = 'home.hero.';
      var dl = '<datalist id="links">' + LINKS.map(function (l) { return '<option value="' + l + '">'; }).join('') + '</datalist>';
      body = '<div class="box pad"><h3>Hero Copy &amp; Actions</h3><p class="hint">Stored in assets/apps.js for admin synchronization and preview.</p>' +
        fld('Eyebrow label', P + 'label', h.label) +
        fld('Main headline', P + 'title', h.title, { ta: true }) +
        '<div class="cols">' + fld('Supporting copy (desktop)', P + 'text', h.text, { ta: true, max: 160 }) + fld('Supporting copy (mobile)', P + 'textPhone', h.textPhone, { ta: true, max: 110 }) + '</div>' +
        '<div class="cols">' + fld('Primary CTA text', P + 'btn1.text', (h.btn1 || {}).text) + fld('Primary CTA target', P + 'btn1.href', (h.btn1 || {}).href, { list: 'links' }) + '</div>' +
        '<div class="cols">' + fld('Secondary CTA text', P + 'btn2.text', (h.btn2 || {}).text) + fld('Secondary CTA target', P + 'btn2.href', (h.btn2 || {}).href, { list: 'links' }) + '</div>' + dl + '</div>';
    } else if (contentTab === 'sections') {
      var rows = '<div class="rw hd"><span style="width:58px"></span><span class="grow">Section</span><span class="c">Desktop</span><span class="c">Phone</span><span style="width:70px"></span></div>' +
        state.home.sections.map(function (s, i) {
          var p = 'home.sections.' + i;
          return dragRow('home.sections', i, s.desktop === false && s.phone === false ? 'off' : '') + GRIP + '<span class="num">' + ('0' + (i + 1)).slice(-2) + '</span><span class="grow"><b>' + esc(SEC[s.id][0]) + '</b><small>' + esc(SEC[s.id][1]) + '</small></span>' +
            '<span class="c">' + tg(p + '.desktop', s.desktop !== false) + '</span><span class="c">' + tg(p + '.phone', s.phone !== false) + '</span><span style="width:70px;display:flex;gap:4px">' + moveBtns('home.sections', i) + '</span></div>';
        }).join('');
      body = '<div class="box rows">' + rows + '</div><button type="button" class="b sm" data-act="reset-sections">Reset section order</button>';
    } else if (contentTab === 'faq') {
      body = '<div class="row" style="margin-bottom:14px"><button type="button" class="b dk" data-act="add-faq">+ Add FAQ item</button></div>' +
        (state.faq.map(function (f, i) {
          return '<div class="box pad" draggable="true" data-dlist="faq" data-di="' + i + '"><div class="row" style="margin-bottom:8px">' + GRIP + '<span class="num">' + ('0' + (i + 1)).slice(-2) + '</span><span style="flex:1"></span>' + moveBtns('faq', i) + delBtn('faq', i) + '</div>' +
            fld('Question', 'faq.' + i + '.q', f.q) + fld('Answer (supports [label](url))', 'faq.' + i + '.a', f.a, { ta: true }) + '</div>';
        }).join('') || '<div class="box pad"><p class="empty">No FAQ entries configured.</p></div>');
    } else {
      var pi = state.home.pitch, opts = '<option value="">None</option>' + state.apps.filter(function (a) { return !a.hidden; }).map(function (a) { return '<option value="' + esc(a.slug) + '"' + (pi.app === a.slug ? ' selected' : '') + '>' + esc(a.name) + '</option>'; }).join('');
      var T = state.stats.tiles, keys = T.concat(Object.keys(STAT_TILES).filter(function (k) { return T.indexOf(k) === -1; }));
      var tiles = keys.map(function (k) { var on = T.indexOf(k) > -1, i = T.indexOf(k); return '<div class="rw' + (on ? '' : ' off') + '"><span class="grow"><b>' + STAT_TILES[k][0] + '</b><small>' + STAT_TILES[k][1] + '</small></span><button type="button" class="tg' + (on ? ' on' : '') + '" data-act="tile" data-k="' + k + '" aria-pressed="' + on + '"></button>' + (on ? moveBtns('stats.tiles', i) : '<span style="width:64px"></span>') + '</div>'; }).join('');
      body = '<div class="box pad"><h3>Featured product metadata</h3><label class="f"><span>Featured product</span><select data-bind="home.pitch.app">' + opts + '</select></label>' +
        fld('Featured title', 'home.pitch.title', pi.title) + fld('Featured summary', 'home.pitch.text', pi.text) + '</div>' +
        '<div class="box pad"><h3>Portfolio metrics</h3><p class="hint">Only verified counts derived from real products and Play reviews are displayed.</p><div class="inner rows">' + tiles + '</div></div>';
    }
    shell(H('Workspace', 'Website Content', 'Manage homepage copy, section configuration, FAQ, and featured product metadata.', tabs) + body, true);
  }

  function vNavigation() {
    var routes = [
      ['/', 'Homepage', 'index.html'],
      ['/apps/', 'Products Portfolio', 'apps/index.html'],
      ['/ecosystem/', 'Ecosystem & Shared Foundations', 'ecosystem/index.html'],
      ['/about/', 'About Forge Apps', 'about/index.html'],
      ['/insights/', 'Insights & Development Notes', 'insights/index.html'],
      ['/updates/', 'Release Log', 'updates/index.html'],
      ['/reviews/', 'Google Play Reviews', 'reviews/index.html'],
      ['/contact/', 'Contact & Support', 'contact/index.html'],
      ['/privacy/', 'Website Privacy Policy', 'privacy/index.html']
    ].concat(state.apps.map(function (a) {
      return ['/' + a.slug + '/', a.name + (a.hidden ? ' (hidden)' : ''), a.slug + '/index.html'];
    }));
    var ph = state.phone;
    var tabs = ph.tabs.map(function (t, i) { return dragRow('phone.tabs', i) + GRIP + '<span class="grow"><b>' + esc(TABS[t.id]) + '</b></span>' + tg('phone.tabs.' + i + '.on', t.on !== false) + moveBtns('phone.tabs', i) + '</div>'; }).join('');
    shell(
      H('Workspace', 'Pages &amp; Navigation', 'Active public routes in the repository and legacy navigation configuration in apps.js.') +
      '<div class="box"><div class="pad" style="padding-bottom:8px"><h3>Public Routes</h3><p class="hint">All public pages built on the shared Forge Apps design system.</p></div>' +
        '<div class="rows"><div class="rw hd"><span style="width:180px">Route</span><span class="grow">Page Title</span><span>File</span></div>' +
        routes.map(function (r) { return '<div class="rw"><span style="width:180px"><a href="..' + esc(r[0]) + '" target="_blank" rel="noopener" class="mono">' + esc(r[0]) + '</a></span><span class="grow"><b>' + esc(r[1]) + '</b></span><span class="mono sm-l">' + esc(r[2]) + '</span></div>'; }).join('') +
      '</div></div>' +
      '<div class="box pad"><h3>Mobile Navigation Preferences (apps.js)</h3><div class="inner rows">' + tabs + '</div></div>'
    );
  }

  function vApps() {
    var rows = '<div class="rw hd"><span style="width:24px"></span><span style="width:40px"></span><span class="grow">Product</span><span style="width:240px">Stage</span><span class="c">Visible</span><span class="c">Featured</span><span style="width:100px"></span></div>' +
      state.apps.map(function (a, i) {
        var seg = '<span class="seg">' + STAGES.map(function (s) { return '<button type="button" data-set="apps.' + i + '.stage" data-val="' + s[0] + '" class="' + (a.stage === s[0] ? 'on' : '') + '">' + s[1] + '</button>'; }).join('') + '</span>';
        return dragRow('apps', i, a.hidden ? 'off' : '') + GRIP + '<img src="' + esc(imgSrc(a.icon)) + '" alt="" style="width:36px;height:36px;border-radius:9px;border:1px solid var(--color-border-strong)"><span class="grow"><b>' + esc(a.name) + '</b><small>' + esc(a.kind || '') + '</small></span>' +
          '<span style="width:240px">' + seg + '</span><span class="c">' + tg('apps.' + i + '.hidden', !a.hidden, true) + '</span><span class="c"><input type="radio" name="spot" data-spot="' + i + '"' + (a.featured ? ' checked' : '') + ' style="width:18px;height:18px;accent-color:var(--color-blue)" aria-label="Featured"></span>' +
          '<span style="width:100px;display:flex;gap:4px">' + moveBtns('apps', i) + '<button type="button" class="ib" data-view="app:' + i + '" aria-label="Edit">›</button></span></div>';
      }).join('');
    shell(H('Workspace', 'Product Portfolio', 'Reorder products, manage release stages, toggle public visibility, or add a new product.', '<button type="button" class="b pri" data-act="new-app">+ New product</button>') +
      '<div class="box rows">' + rows + '</div>');
  }

  function vApp(i) {
    var a = state.apps[i]; if (!a) { view = 'apps'; return render(); }
    ['points', 'about', 'screens', 'videos', 'facts'].forEach(function (k) { if (!Array.isArray(a[k])) a[k] = []; });
    a.screens = a.screens.map(function (x) { return typeof x === 'string' ? { src: x, caption: '' } : x; });
    a.colors = Object.assign({}, DEFAULT_COLORS, a.colors || {});
    var P = 'apps.' + i + '.', isNew = existingSlugs.indexOf(a.slug) === -1, body = '';
    var listRows = function (key, ph) { return '<div class="inner rows">' + (a[key].map(function (t, k) { return dragRow(P + key, k) + GRIP + '<input class="grow" data-bind="' + P + key + '.' + k + '" value="' + esc(t) + '" placeholder="' + ph + '">' + delBtn(P + key, k) + '</div>'; }).join('') || '<p class="empty" style="padding:10px">No entries.</p>') + '</div>'; };
    if (appTab === 'details') {
      var stageOpts = [['idea', 'Planned'], ['build', 'In development'], ['test', 'Closed testing'], ['live', 'Live on Google Play']].map(function (s) { return '<option value="' + s[0] + '"' + (a.stage === s[0] ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('');
      body = '<div class="box pad"><h3>Identity &amp; Status</h3><div class="cols">' + fld('Product name', P + 'name', a.name) + fld('URL slug', P + 'slug', a.slug, { ro: !isNew, note: isNew ? 'forgeapps.in/' + esc(a.slug) + '/' : 'Immutable after publishing' }) +
        fld('Category', P + 'kind', a.kind, { ph: 'Personal finance' }) + fld('Platform', P + 'platform', a.platform, { ph: 'Android' }) + '</div>' + fld('Tagline', P + 'tagline', a.tagline) +
        '<div class="cols"><label class="f"><span>Stage</span><select data-bind="' + P + 'stage">' + stageOpts + '</select></label>' + fld('Stage note', P + 'stageNote', a.stageNote) + '</div>' +
        '<label class="chk"><input type="checkbox" data-bind="' + P + 'hidden"' + (a.hidden ? ' checked' : '') + '> Hide from public listings (individual routes remain accessible)</label></div>' +
        '<div class="box pad"><h3>Google Play Links</h3>' +
        fld('Google Play Store URL', P + 'playUrl', a.playUrl, { type: 'url', ph: 'https://play.google.com/store/apps/details?id=…' }) +
        fld('Closed testing opt-in URL', P + 'testUrl', a.testUrl || '', { type: 'url', ph: 'https://play.google.com/apps/testing/…' }) + '</div>' +
        '<div class="box pad"><h3>Overview Paragraphs</h3>' + listRows('about', 'Paragraph') + '<button type="button" class="b sm" data-act="add" data-list="' + P + 'about">+ Paragraph</button></div>' +
        '<div class="box pad"><h3>Key Highlights</h3>' + listRows('points', 'Highlight') + '<button type="button" class="b sm" data-act="add" data-list="' + P + 'points">+ Highlight</button></div>' +
        '<div class="box pad"><h3>Specification Rows</h3><div class="inner rows">' + (a.facts.map(function (f, k) { return dragRow(P + 'facts', k) + GRIP + '<input style="flex:0 0 34%" data-bind="' + P + 'facts.' + k + '.0" value="' + esc(f[0]) + '" placeholder="Label"><input class="grow" data-bind="' + P + 'facts.' + k + '.1" value="' + esc(f[1]) + '" placeholder="Value">' + delBtn(P + 'facts', k) + '</div>'; }).join('') || '<p class="empty" style="padding:10px">No entries.</p>') + '</div><button type="button" class="b sm" data-act="add-fact">+ Row</button></div>' +
        '<div class="box pad"><h3>Remove from portfolio</h3><p class="hint">Removes the product from assets/apps.js. Static HTML files remain in the repository.</p><button type="button" class="b sm danger" data-act="del-app">Remove ' + esc(a.name) + '</button></div>';
    } else if (appTab === 'media') {
      var shots = a.screens.map(function (s, k) {
        return '<div class="shot" draggable="true" data-dlist="' + P + 'screens" data-di="' + k + '"><div class="im"><img src="' + esc(imgSrc(s.src)) + '" alt="">' + (pending[s.src] ? '<span class="bd">New</span>' : /^https?:/.test(s.src) ? '<span class="bd l">Link</span>' : '') + '</div>' +
          '<input data-bind="' + P + 'screens.' + k + '.caption" value="' + esc(s.caption || '') + '" placeholder="Caption"><div class="tools"><span><button type="button" class="ib" data-act="up" data-list="' + P + 'screens" data-i="' + k + '">←</button> <button type="button" class="ib" data-act="down" data-list="' + P + 'screens" data-i="' + k + '">→</button></span>' + delBtn(P + 'screens', k) + '</div></div>';
      }).join('');
      var vids = a.videos.map(function (v, k) {
        var id = ytId(v.youtube), tall = v.vertical || /\/shorts\//.test(v.youtube || '');
        return '<div class="vid" draggable="true" data-dlist="' + P + 'videos" data-di="' + k + '">' + GRIP + '<span class="th' + (tall ? ' v' : '') + '" style="' + (id ? 'background-image:url(https://i.ytimg.com/vi/' + id + '/hqdefault.jpg)' : '') + '"></span><span class="grow"><input data-bind="' + P + 'videos.' + k + '.title" value="' + esc(v.title || '') + '" placeholder="Title"><input type="url" data-bind="' + P + 'videos.' + k + '.youtube" value="' + esc(v.youtube || '') + '" placeholder="YouTube URL"></span>' +
          '<label class="chk"><input type="checkbox" data-bind="' + P + 'videos.' + k + '.vertical"' + (tall ? ' checked' : '') + '> Vertical</label>' + delBtn(P + 'videos', k) + '</div>';
      }).join('');
      body = '<div class="cols" style="grid-template-columns:240px 1fr"><div class="box pad"><h3>Product Icon</h3><img class="icon-big" src="' + esc(imgSrc(a.icon)) + '" alt=""><span class="b sm file">Upload icon (512×512 PNG)<input type="file" accept="image/*" data-upload="icon"></span><div style="margin-top:12px">' + fld('Asset path / URL', P + 'icon', a.icon) + '</div></div>' +
        '<div class="box pad"><h3>Screenshots</h3><p class="hint">Drag to reorder. Uploaded images resize to 540×960 JPEG on publish.</p><div class="shots">' + (shots || '<p class="empty">No screenshots yet.</p>') + '</div>' +
        '<div class="drop" id="drop"><span class="grow"><b>Drop screenshots here</b><br><span class="note">Uploaded to ' + esc(a.slug) + '/screens/ on publish.</span></span><span class="b sm file">Choose files<input type="file" accept="image/*" multiple data-upload="screens"></span></div>' +
        '<div class="row" style="margin-top:10px"><input class="in" style="flex:1" type="url" id="add-shot-url" placeholder="https://… image URL"><button type="button" class="b sm" data-act="add-shot-url">Add URL</button></div></div></div>' +
        '<div class="box"><div class="pad" style="padding-bottom:6px"><h3>Videos (YouTube)</h3></div><div>' + (vids || '<p class="empty" style="padding:0 22px 12px">No videos added.</p>') + '</div>' +
        '<div class="pad row" style="padding-top:10px"><input class="in" style="flex:2;min-width:220px" type="url" id="add-yt" placeholder="https://www.youtube.com/watch?v=…"><input class="in" style="flex:1;min-width:140px" id="add-yt-title" placeholder="Title"><button type="button" class="b sm" data-act="add-yt">+ Add video</button></div></div>';
    } else {
      var colors = Object.keys(COLOR_LABELS).map(function (k) { return '<label class="f"><span>' + COLOR_LABELS[k] + '</span><input type="color" data-bind="' + P + 'colors.' + k + '" value="' + esc(a.colors[k]) + '"></label>'; }).join('');
      body = '<div class="box pad"><h3>Product Palette Metadata</h3><p class="hint">Stored per product in apps.js.</p><div class="colors">' + colors + '</div>' +
        '<div class="chip-prev" id="chipprev" style="background:linear-gradient(150deg,' + a.colors.bg + ',' + a.colors.bg2 + ');color:' + a.colors.text + '"><img src="' + esc(imgSrc(a.icon)) + '" alt="" width="36" height="36" style="border-radius:8px"><b style="flex:1">' + esc(a.name) + '</b><span style="background:' + a.colors.btnBg + ';color:' + a.colors.btnText + ';padding:6px 12px;border-radius:6px;font-weight:600;font-size:12.5px">View Product</span></div></div>';
    }
    var tabs = '<div class="tabs">' + [['details', 'Details'], ['media', 'Media'], ['colours', 'Colours']].map(function (t) { return '<button type="button" data-apptab="' + t[0] + '" class="' + (appTab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '<button type="button" data-view="pricing" data-papp="' + esc(a.slug) + '">Pricing</button></div>';
    shell(H(esc(a.name || 'Product'), appTab === 'details' ? 'Details' : appTab === 'media' ? 'Media' : 'Colours', isNew ? 'New product · pages scaffolded on publish.' : '<a href="../' + esc(a.slug) + '/" target="_blank" rel="noopener">/' + esc(a.slug) + '/</a>', tabs) + body);
  }

  function vPricing() {
    var vis = state.apps;
    if (!pricingApp || !appBySlug(pricingApp)) pricingApp = (vis.filter(function (a) { return a.pricing; })[0] || vis[0] || {}).slug;
    var a = appBySlug(pricingApp); if (!a) return shell(H('Workspace', 'Pricing &amp; Plans', 'Add a product first.'));
    var i = state.apps.indexOf(a), P = 'apps.' + i + '.pricing.';
    var chips = '<div class="chips">' + vis.map(function (x) { return '<button type="button" class="chip' + (x.slug === pricingApp ? ' on' : '') + '" data-papp="' + esc(x.slug) + '"><img src="' + esc(imgSrc(x.icon)) + '" alt="">' + esc(x.name) + '</button>'; }).join('') + '</div>';
    if (!a.pricing) {
      return shell(H('Workspace', 'Pricing &amp; Plans', 'Configure Free and Pro plans plus localized country pricing.', chips) +
        '<div class="box pad"><h3>' + esc(a.name) + ' has no pricing section</h3><p class="hint">Add a pricing configuration to render plan cards on its product page.</p><button type="button" class="b pri" data-act="add-pricing">+ Add pricing section</button></div>');
    }
    var pr = a.pricing; pr.free = pr.free || { name: 'Free', amount: '₹0', items: [] }; pr.free.items = pr.free.items || [];
    var pro = pr.pro;
    var freeRows = '<div class="inner rows">' + (pr.free.items.map(function (t, k) { return dragRow(P + 'free.items', k) + GRIP + '<input class="grow" data-bind="' + P + 'free.items.' + k + '" value="' + esc(t) + '">' + delBtn(P + 'free.items', k) + '</div>'; }).join('') || '<p class="empty" style="padding:10px">No items.</p>') + '</div>';
    var groups = pro ? (pro.groups || []).map(function (g, gi) {
      var GP = P + 'pro.groups.' + gi;
      return '<div style="margin-top:12px"><div class="row"><input class="in" style="flex:1;font-weight:600" data-bind="' + GP + '.title" value="' + esc(g.title) + '" placeholder="Group title">' + moveBtns(P + 'pro.groups', gi) + delBtn(P + 'pro.groups', gi) + '</div><div class="inner rows">' +
        ((g.items || []).map(function (it, k) { return dragRow(GP + '.items', k) + GRIP + '<input class="grow" data-bind="' + GP + '.items.' + k + '.text" value="' + esc(it.text) + '" placeholder="Feature"><input style="flex:0 0 32%" data-bind="' + GP + '.items.' + k + '.note" value="' + esc(it.note || '') + '" placeholder="free note">' + delBtn(GP + '.items', k) + '</div>'; }).join('') || '<p class="empty" style="padding:10px">No items.</p>') +
        '</div><button type="button" class="b sm" data-act="add-item" data-list="' + GP + '.items">+ Line</button></div>';
    }).join('') : '';
    var table = '';
    var map = prices && prices[a.slug];
    if (map) {
      var dn; try { dn = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) { dn = null; }
      var codes = Object.keys(map).sort(function (x, y) { return x === 'IN' ? -1 : y === 'IN' ? 1 : ((dn ? dn.of(x) : x) < (dn ? dn.of(y) : y) ? -1 : 1); });
      table = '<div class="box pad"><div class="row" style="justify-content:space-between"><h3>Localized Pro Prices (assets/prices.js)</h3><span class="mono sm-l">' + codes.length + ' countries</span></div><p class="hint">Matches visitor timezone to Google Play Console regional pricing.</p>' +
        '<input class="in" id="pfilter" placeholder="Filter country…" style="margin-bottom:10px"><div class="inner rows ptable" id="ptable">' + codes.map(function (c) { return '<div class="rw" data-cn="' + esc(((dn ? dn.of(c) : c) + ' ' + c).toLowerCase()) + '"><span class="cc">' + c + '</span><span class="grow">' + esc(dn ? dn.of(c) : c) + '</span><input data-price="' + c + '" value="' + esc(map[c]) + '"' + (c === 'IN' ? ' class="hl"' : '') + '></div>'; }).join('') + '</div>' +
        '<details class="help" style="margin-top:12px"><summary>Paste price export from Google Play Console</summary><textarea class="in" id="paste" rows="5" placeholder="Paste Play Console country/price lines here"></textarea><div class="row" style="margin-top:8px"><button type="button" class="b sm" data-act="paste-prices">Parse prices</button><span class="note" id="paste-out"></span></div></details></div>';
    }
    if (!map && pro && prices) table = '<div class="box pad"><h3>Localized Pro Prices</h3><button type="button" class="b sm" data-act="add-price-map">+ Start country price list</button></div>';
    shell(H(esc(a.name), 'Pricing &amp; Plans', 'Free and Pro plan details.', chips) +
      '<div class="box pad"><label class="chk"><input type="checkbox" data-bind="' + P + 'show"' + (pr.show !== false ? ' checked' : '') + '> Display pricing section on product page</label><div class="cols" style="margin-top:12px">' + fld('Heading', P + 'title', pr.title) + fld('Subheading', P + 'lead', pr.lead) + '</div></div>' +
      '<div class="cols"><div class="box pad"><h3>Free Tier</h3><div class="cols">' + fld('Name', P + 'free.name', pr.free.name) + fld('Amount', P + 'free.amount', pr.free.amount) + '</div>' + freeRows + '<button type="button" class="b sm" data-act="add-item" data-list="' + P + 'free.items">+ Line</button></div>' +
      '<div class="box pad"><h3>Pro Tier</h3>' + (pro ? '<div class="cols">' + fld('Name', P + 'pro.name', pro.name) + fld('Badge', P + 'pro.badge', pro.badge) + '</div>' + fld('Note', P + 'pro.note', pro.note || '') +
        '<label class="chk" style="margin:4px 0 10px"><input type="checkbox" data-bind="' + P + 'pro.soon"' + (pro.soon ? ' checked' : '') + '> Coming later (hide numeric price)</label>' + (pro.soon ? fld('Fallback label', P + 'pro.soonText', pro.soonText || '') : '') +
        groups + '<div class="row" style="margin-top:14px"><button type="button" class="b sm" data-act="add-group">+ Group</button><button type="button" class="b sm danger" data-act="del-pro">Remove Pro</button></div>'
        : '<button type="button" class="b sm" data-act="add-pro">+ Add Pro tier</button>') + '</div></div>' + table);
  }

  function vNews() {
    var opts = function (v) { return '<option value="">Forge Apps</option>' + state.apps.map(function (a) { return '<option value="' + esc(a.slug) + '"' + (a.slug === v ? ' selected' : '') + '>' + esc(a.name) + '</option>'; }).join(''); };
    shell(H('Workspace', 'Updates &amp; Insights', 'Entries render across the Homepage Release Log, /updates/, and /insights/.', '<button type="button" class="b pri" data-act="add-update">+ New update</button>') +
      '<div class="box rows">' + (state.updates.map(function (u, i) {
        var CT = [['', 'Auto'], ['release', 'Release'], ['beta', 'Testing'], ['feature', 'Feature'], ['fix', 'Fix'], ['studio', 'Company']].map(function (c) { return '<option value="' + c[0] + '"' + ((u.cat || '') === c[0] ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('');
        return dragRow('updates', i) + GRIP + '<div class="grow" style="display:flex;flex-direction:column;gap:6px"><div class="row"><input style="flex:0 0 110px" data-bind="updates.' + i + '.date" value="' + esc(u.date) + '" placeholder="Dec 2026"><select style="flex:0 0 150px" data-bind="updates.' + i + '.app">' + opts(u.app) + '</select><select style="flex:0 0 140px" data-bind="updates.' + i + '.cat">' + CT + '</select><input style="flex:0 0 90px" data-bind="updates.' + i + '.ver" value="' + esc(u.ver || '') + '" placeholder="v1.0"></div><input style="font-weight:600" data-bind="updates.' + i + '.title" value="' + esc(u.title || '') + '" placeholder="Title"><input data-bind="updates.' + i + '.text" value="' + esc(u.text) + '" placeholder="Summary"><input data-bind="updates.' + i + '.more" value="' + esc(u.more || '') + '" placeholder="Additional details (optional)"></div>' + moveBtns('updates', i) + delBtn('updates', i) + '</div>';
      }).join('') || '<p class="empty pad">No updates recorded.</p>') + '</div>');
  }

  function vReviews() {
    var R = state.reviews, live = state.apps.filter(function (a) { return !a.hidden; });
    if (!RVDATA && !RVLOAD) { RVLOAD = true; fetch('../assets/reviews.json?ts=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (d) { RVDATA = d || {}; RVLOAD = false; if (view === 'reviews') rerender(); }); }
    var appRows = live.map(function (a) { var rt = R.rating[a.slug] || {}; return '<div class="rw"><img src="' + esc(imgSrc(a.icon)) + '" alt="" style="width:32px;height:32px;border-radius:8px;border:1px solid var(--color-border-strong)"><span class="grow"><b>' + esc(a.name) + '</b><small>Show Play reviews on product page</small></span>' + tg('reviews.apps.' + a.slug, R.apps[a.slug] !== false) +
      '<input style="flex:0 0 74px" type="number" min="0" max="5" step="0.1" data-bind="reviews.rating.' + a.slug + '.stars" value="' + esc(rt.stars || '') + '" placeholder="Stars"><input style="flex:0 0 90px" type="number" min="0" step="1" data-bind="reviews.rating.' + a.slug + '.count" value="' + esc(rt.count || '') + '" placeholder="Count"></div>'; }).join('');
    var list = [];
    if (RVDATA && RVDATA.apps) Object.keys(RVDATA.apps).forEach(function (k) { ((RVDATA.apps[k] || {}).reviews || []).forEach(function (r) { r.app = k; list.push(r); }); });
    list.sort(function (x, y) { return String(y.date).localeCompare(String(x.date)); });
    var rows = list.map(function (r) { var a = state.apps.filter(function (x) { return x.slug === r.app; })[0] || {}, hid = R.hide.indexOf(r.id) > -1, pin = R.pin.indexOf(r.id) > -1;
      return '<div class="rw' + (hid ? ' off' : '') + '"><img src="' + esc(imgSrc(a.icon)) + '" alt="" style="width:28px;height:28px;border-radius:6px"><span class="grow"><b>' + '★★★★★'.slice(0, r.stars) + ' · ' + esc(r.author || 'Google Play user') + '</b><small>' + esc(String(r.date || '').slice(0, 10)) + ' · ' + esc(String(r.text || '(rating only)').slice(0, 160)) + '</small></span>' +
        '<button type="button" class="b sm' + (pin ? ' dk' : '') + '" data-act="rv-pin" data-id="' + esc(r.id) + '">' + (pin ? 'Pinned' : 'Pin') + '</button><button type="button" class="b sm' + (hid ? ' danger' : '') + '" data-act="rv-hide" data-id="' + esc(r.id) + '">' + (hid ? 'Hidden' : 'Hide') + '</button></div>'; }).join('');
    shell(H('Workspace', 'Reviews &amp; Testimonials', 'Verified Google Play reviews synced daily via GitHub Actions into assets/reviews.json.', '<button type="button" class="b sm" data-act="rv-reload">Reload JSON</button>') +
      '<div class="box pad"><h3>Display Settings</h3><div class="inner rows"><div class="rw"><span class="grow"><b>Homepage review strip</b></span>' + tg('reviews.home', R.home !== false) + '</div></div>' +
      '<h3 style="margin-top:16px">Per-Product Overrides</h3><div class="inner rows">' + appRows + '</div></div>' +
      '<div class="box"><div class="pad" style="padding-bottom:6px"><h3>Synced Reviews' + (list.length ? ' (' + list.length + ')' : '') + '</h3><p class="hint">Last updated: ' + esc(RVDATA && RVDATA.updated ? String(RVDATA.updated).slice(0, 10) : 'Unknown') + '</p></div>' +
      (RVLOAD && !RVDATA ? '<p class="empty pad">Loading…</p>' : rows ? '<div class="rows">' + rows + '</div>' : '<p class="empty pad">No reviews stored in assets/reviews.json.</p>') + '</div>');
  }

  function vMedia() {
    var items = [];
    state.apps.forEach(function (a, idx) {
      if (a.icon) items.push({ label: a.name + ' Icon', src: a.icon, view: 'app:' + idx, tab: 'media' });
      (a.screens || []).forEach(function (s, k) {
        var src = typeof s === 'string' ? s : s.src;
        items.push({ label: a.name + ' Screen ' + (k + 1), src: src, view: 'app:' + idx, tab: 'media' });
      });
    });
    ((state.home && state.home.hero && state.home.hero.screens) || []).forEach(function (s, k) {
      items.push({ label: 'Hero Screen ' + (k + 1), src: s.src || s, view: 'content', tab: '' });
    });
    var pendCount = Object.keys(pending).length;
    shell(
      H('Workspace', 'Media Library', 'Registered icons and screenshots referenced across assets/apps.js (' + items.length + ' assets, ' + pendCount + ' pending upload).') +
      '<div class="box pad"><div class="shots">' + items.map(function (it) {
        return '<div class="shot"><div class="im"><img src="' + esc(imgSrc(it.src)) + '" alt="" loading="lazy">' + (pending[it.src] ? '<span class="bd">Pending</span>' : '') + '</div><small style="font-size:11.5px;font-weight:600;color:var(--color-navy)">' + esc(it.label) + '</small><small class="mono sm-l" style="word-break:break-all">' + esc(it.src) + '</small></div>';
      }).join('') + '</div></div>'
    );
  }

  function vAnalytics() {
    shell(
      H('Management', 'Analytics &amp; Performance', 'Cookie-free visitor measurement configuration. Analytics only runs on forgeapps.in outside ?preview=1.') +
      '<div class="box pad"><h3>Telemetry Configuration</h3>' +
        fld('Umami Website ID', 'analytics.umami', state.analytics.umami || '', { note: 'Cookie-free analytics script loaded on production domain only.' }) +
        fld('Cloudflare Web Analytics Token (optional)', 'analytics.cloudflare', state.analytics.cloudflare || '') +
      '</div>' +
      '<div class="box pad"><h3>Privacy Posture</h3><p class="hint" style="margin:0">No advertising pixels or tracking cookies are installed. Any analytics change is reflected in <a href="../privacy/" target="_blank" rel="noopener">/privacy/</a>.</p></div>'
    );
  }

  function vSeo() {
    shell(
      H('Management', 'SEO &amp; Social', 'Organization attribution, Google Play developer details, contact channels, and Web3Forms endpoint key.') +
      '<div class="cols">' +
        '<div class="box pad"><h3>Google Play Attribution</h3>' + fld('Developer Name', 'playName', state.playName) + fld('Developer Store URL', 'playDevUrl', state.playDevUrl, { type: 'url' }) + '</div>' +
        '<div class="box pad"><h3>Contact &amp; Form Delivery</h3>' + fld('Support Email', 'email', state.email) + fld('Web3Forms Access Key', 'formKey', state.formKey || '') + '</div>' +
      '</div>' +
      '<div class="box pad"><h3>Official Social Profiles</h3><div class="cols3">' +
        fld('Instagram URL', 'instagram', state.instagram || '', { type: 'url' }) +
        fld('YouTube URL', 'youtube', state.youtube || '', { type: 'url' }) +
        fld('Facebook URL', 'facebook', state.facebook || '', { type: 'url' }) +
      '</div></div>'
    );
  }

  function vBrand() {
    var swatches = [
      ['Midnight Navy', '#101828', 'Headings, dark bands, footer'],
      ['Forge Blue', '#2563EB', 'Primary interactive & links'],
      ['Forge Orange', '#F97316', 'Brand accent & index markers'],
      ['Cloud White', '#F8FAFC', 'Main page background'],
      ['Pure White', '#FFFFFF', 'Cards & navigation'],
      ['Slate', '#475569', 'Secondary body copy']
    ];
    shell(
      H('Management', 'Brand &amp; Design', 'Design system tokens defined in assets/tokens.css.') +
      '<div class="box pad"><h3>Colour System</h3><div class="cols3" style="margin-top:12px">' +
        swatches.map(function (s) {
          return '<div style="display:flex;align-items:center;gap:12px;padding:10px;border:1px solid var(--color-border);border-radius:var(--radius-sm)"><span style="width:34px;height:34px;border-radius:6px;background:' + s[1] + ';border:1px solid var(--color-border-strong);flex:none"></span><div><b style="font-size:13px">' + s[0] + '</b><span class="mono sm-l" style="display:block">' + s[1] + '</span><span style="font-size:12px;color:var(--color-slate)">' + s[2] + '</span></div></div>';
        }).join('') +
      '</div></div>' +
      '<div class="box pad"><h3>Typography</h3><p class="hint" style="margin:0">Display: <b>Space Grotesk</b> · Interface &amp; Body: <b>Inter</b> · Technical Metadata: <b>JetBrains Mono</b></p></div>'
    );
  }

  function vHistory() {
    var chg = changes(), val = validateState();
    if (!COMMITS && gh.token) {
      api('/repos/' + gh.repo + '/commits?sha=' + encodeURIComponent(gh.branch) + '&per_page=10')
        .then(function (d) { COMMITS = Array.isArray(d) ? d : []; if (view === 'history') rerender(); })
        .catch(function (e) { COMMITS_ERR = e.message; COMMITS = []; if (view === 'history') rerender(); });
    }
    var commitRows = COMMITS === null ? '<p class="empty pad">Fetching recent commits from GitHub…</p>'
      : COMMITS.length ? '<div class="rows">' + COMMITS.map(function (c) {
        return '<div class="rw"><span class="mono" style="width:76px">' + esc(String(c.sha || '').slice(0, 7)) + '</span><span class="grow"><b>' + esc((c.commit && c.commit.message || '').split('\n')[0]) + '</b><small>' + esc(c.commit && c.commit.author && c.commit.author.name || '') + ' · ' + esc((c.commit && c.commit.author && c.commit.author.date || '').slice(0, 10)) + '</small></span><a class="b sm" href="' + esc(c.html_url || '#') + '" target="_blank" rel="noopener">View</a></div>';
      }).join('') + '</div>'
      : '<p class="empty pad">' + esc(COMMITS_ERR || 'No commit history available.') + '</p>';

    shell(
      H('Management', 'Publishing History &amp; Validation', 'Review pending draft changes, run validation checks, and inspect recent GitHub commits.', '<button type="button" class="b sm" data-act="refresh-commits">Refresh history</button>') +
      '<div class="cols">' +
        '<div class="box pad"><h3>Current Draft Changes (' + chg.length + ')</h3>' +
          (chg.length ? '<div class="chl">' + chg.map(function (c) { return '<div><span>' + c[0] + '</span><span>' + esc(c[1]) + '</span><span class="mono">' + esc(c[2]) + '</span></div>'; }).join('') + '</div>' : '<p class="empty">No unpublished edits.</p>') +
        '</div>' +
        '<div class="box pad"><h3>Validation Gate</h3><div class="inner">' + val.checks.map(function (c) { return '<div class="val-row"><span class="val-pill ' + c.level + '">' + c.level + '</span><span>' + esc(c.text) + '</span></div>'; }).join('') + '</div></div>' +
      '</div>' +
      '<div class="box"><div class="pad" style="padding-bottom:6px"><h3>Recent GitHub Commits (' + esc(gh.repo + '@' + gh.branch) + ')</h3></div>' + commitRows + '</div>'
    );
  }

  function vSecurity() {
    var rec = saved() || {};
    var exp = gh.expires ? new Date(gh.expires.replace(' UTC', 'Z').replace(' ', 'T')) : null;
    var days = exp && !isNaN(exp) ? Math.round((exp - Date.now()) / 864e5) : null;
    var line = function (k, v) { return '<div class="row" style="justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--color-border)"><span>' + k + '</span><b>' + v + '</b></div>'; };
    shell(
      H('Management', 'Access &amp; Security', 'Device-local encrypted GitHub publishing session and planned Console architecture.') +
      '<div class="cols">' +
        '<div class="box pad"><h3>GitHub Publishing Connection</h3>' +
          line('Repository', esc(gh.repo)) + line('Branch', esc(gh.branch)) +
          line('Status', gh.ok ? '<span class="ok">● Connected (Contents R/W)</span>' : 'Disconnected') +
          line('Token expiry', exp && !isNaN(exp) ? exp.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) + (days != null ? ' (' + days + 'd)' : '') : 'Unknown') +
          '<div class="row" style="margin-top:14px"><button type="button" class="b sm" data-act="reload">Pull latest from GitHub</button><button type="button" class="b sm" data-act="replace-token">Replace token</button></div>' +
        '</div>' +
        '<div class="box pad"><h3>Device Passcode Lock</h3>' +
          line('Passcode', '<button type="button" class="b sm" data-act="change-pin">Change passcode</button>') +
          line('Idle auto-lock', '<select class="in" style="width:auto;padding:5px 8px" id="idle">' + [10, 30, 60, 240].map(function (m) { return '<option value="' + m + '"' + ((rec.idle || 30) === m ? ' selected' : '') + '>' + (m < 60 ? m + ' min' : m / 60 + ' hr') + '</option>'; }).join('') + '</select>') +
          line('Max failed attempts', '10 (wipes local key)') +
          '<div class="row" style="margin-top:14px"><button type="button" class="b sm" data-act="lock">Lock session</button><button type="button" class="b sm danger" data-act="forget">Wipe device token</button></div>' +
        '</div>' +
      '</div>' +
      '<div class="box pad"><h3>Planned Architecture: Forge Apps Console Integration</h3><p class="hint" style="margin-bottom:8px">Notice: The current browser-side encrypted PAT workflow is scoped to single-owner GitHub Pages editing and is <b>not</b> a multi-user backend. Planned Console migration requires:</p>' +
        '<ul style="margin:0;padding-left:18px;color:var(--color-slate);line-height:1.65"><li>Server-side publishing API using short-lived GitHub App / server secrets (no client-stored PATs)</li><li>Central authentication and role-based access control (RBAC)</li><li>Server-side schema validation and immutable audit logging</li></ul>' +
      '</div>'
    );
  }

  function render() {
    if (locked) return;
    var y = window.scrollY;
    if (view === 'overview') vOverview();
    else if (view === 'content') vContent();
    else if (view === 'navigation') vNavigation();
    else if (view === 'apps') vApps();
    else if (view === 'pricing') vPricing();
    else if (view === 'news') vNews();
    else if (view === 'reviews') vReviews();
    else if (view === 'media') vMedia();
    else if (view === 'analytics') vAnalytics();
    else if (view === 'seo') vSeo();
    else if (view === 'brand') vBrand();
    else if (view === 'history') vHistory();
    else if (view === 'security') vSecurity();
    else if (view.indexOf('app:') === 0) vApp(parseInt(view.split(':')[1], 10));
    else { view = 'overview'; vOverview(); }
    window.scrollTo(0, render.keep ? y : 0); render.keep = false;
  }
  var rerender = function () { render.keep = true; render(); };

  /* ---------------- publish ---------------- */
  function publishDialog() {
    var list = changes(); if (!list.length) return;
    var val = validateState();
    var ov = document.createElement('div'); ov.className = 'ov';
    ov.innerHTML = '<div class="box dlg" role="dialog" aria-modal="true" aria-label="Publish changes"><div class="row" style="justify-content:space-between"><h2>Publish to site</h2><span class="mono sm-l">' + esc(gh.repo + '@' + gh.branch) + '</span></div>' +
      '<div class="inner">' + val.checks.map(function (c) { return '<div class="val-row"><span class="val-pill ' + c.level + '">' + c.level + '</span><span>' + esc(c.text) + '</span></div>'; }).join('') + '</div>' +
      '<div class="chl">' + list.map(function (c) { return '<div><span>' + c[0] + '</span><span>' + esc(c[1]) + '</span><span class="mono">' + esc(c[2]) + '</span></div>'; }).join('') + '</div>' +
      '<label class="f" style="margin:0"><span>Commit message note (optional)</span><input id="pub-note" placeholder="Describe this update"></label>' +
      '<div class="bar2" hidden><i></i></div><ul class="plist" id="plist"></ul><div class="row end"><button type="button" class="b" id="pub-cancel">Cancel</button><button type="button" class="b pri" id="pub-go"' + (val.errors ? ' disabled' : '') + '>Publish</button></div></div>';
    document.body.appendChild(ov);
    $('#pub-cancel', ov).addEventListener('click', function () { ov.remove(); });
    $('#pub-go', ov).addEventListener('click', function () { if (ov.getAttribute('data-done')) ov.remove(); else publish(ov); });
  }

  function publish(ov) {
    var note = $('#pub-note', ov).value.trim(), go = $('#pub-go', ov), cancel = $('#pub-cancel', ov), pl = $('#plist', ov), bar = $('.bar2', ov);
    go.disabled = true; cancel.disabled = true; go.textContent = 'Publishing…'; bar.hidden = false;
    var steps = [], newOnes = state.apps.filter(function (a) { return existingSlugs.indexOf(a.slug) === -1; });
    var msg = function (m) { return note ? m + ': ' + note : m; };
    newOnes.forEach(function (a) {
      steps.push(['Scaffolding pages for ' + a.name, function () {
        return getFile(a.slug + '/index.html').then(function (exists) {
          if (exists) return;
          var files = ['index.html', 'privacy/index.html', 'terms/index.html', 'delete-account/index.html'];
          return files.reduce(function (p, f) {
            return p.then(function () {
              return getFile('_template/' + f).then(function (t) {
                if (!t) return;
                var txt = utf8b64(t.content).replace(/\{\{NAME\}\}/g, a.name).replace(/\{\{SLUG\}\}/g, a.slug).replace(/\{\{TAGLINE\}\}/g, a.tagline || '');
                if (f === 'index.html' && !/\.svg$/.test(a.icon || '')) txt = txt.replace(/src="icon\.svg"/g, 'src="' + (/^(https?:)/.test(a.icon) ? a.icon : '../' + a.icon) + '"');
                return putFile(a.slug + '/' + f, b64utf8(txt), 'Add ' + a.name + ' pages');
              });
            });
          }, Promise.resolve()).then(function () {
            if (a.icon === a.slug + '/icon.svg') return getFile('_template/icon.svg').then(function (t) { if (t) return putFile(a.slug + '/icon.svg', t.content.replace(/\s/g, ''), 'Add ' + a.name + ' icon'); });
          });
        });
      }]);
    });
    var used = J(state);
    Object.keys(pending).forEach(function (p) { if (used.indexOf('"' + p + '"') > -1) steps.push(['Uploading ' + p, function () { return putFile(p, pending[p].b64, msg('Add ' + p)); }]); });
    if (J(prices) !== J(origPrices)) steps.push(['Saving assets/prices.js', function () { return putFile('assets/prices.js', b64utf8(pricesJs()), msg('Update prices from admin')); }]);
    steps.push(['Saving assets/apps.js', function () { return putFile('assets/apps.js', b64utf8(appsJs()), msg('Update site from admin')); }]);
    pl.innerHTML = steps.map(function (s, k) { return '<li id="ps' + k + '" style="color:var(--color-muted)">○ ' + esc(s[0]) + '</li>'; }).join('') + '<li style="color:var(--color-muted)">○ GitHub Pages deploys within ~1–2 minutes</li>';
    var k = 0;
    steps.reduce(function (p, s, n) {
      return p.then(function () { $('#ps' + n, ov).innerHTML = '● ' + esc(s[0]) + '…'; $('#ps' + n, ov).style.color = ''; return s[1](); })
        .then(function () { k++; $('#ps' + n, ov).innerHTML = '<span class="ok">✓</span> ' + esc(s[0]); $('i', bar).style.width = Math.round(k / steps.length * 100) + '%'; });
    }, Promise.resolve()).then(function () {
      Object.keys(pending).forEach(function (p) { if (used.indexOf('"' + p + '"') > -1) delete pending[p]; });
      orig = clone(state); origPrices = clone(prices); existingSlugs = state.apps.map(function (a) { return a.slug; });
      COMMITS = null;
      go.textContent = 'Done'; go.disabled = false; ov.setAttribute('data-done', '1'); cancel.disabled = false; cancel.textContent = 'Close';
      pl.lastChild.innerHTML = '<span class="ok">✓</span> Published to GitHub.';
      updateStatus(); rerender();
    }).catch(function (e) {
      go.disabled = false; go.textContent = 'Retry'; cancel.disabled = false;
      pl.insertAdjacentHTML('beforeend', '<li style="color:var(--color-error)">Error: ' + esc(e.message) + '</li>');
    });
  }

  /* ---------------- prices paste ---------------- */
  function parsePrices(text) {
    var dn; try { dn = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) {}
    var names = {}, A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (dn) for (var x = 0; x < 26; x++) for (var y = 0; y < 26; y++) { var c = A[x] + A[y]; try { var n = dn.of(c); if (n && n !== c) names[n.toLowerCase()] = c; } catch (e) {} }
    var out = {}, bad = 0;
    text.split(/\r?\n/).forEach(function (line) {
      line = line.trim(); if (!line) return;
      var parts = line.split(/\t|,(?=\S)|;|\s{2,}/).map(function (p) { return p.trim().replace(/^"|"$/g, ''); }).filter(Boolean);
      var code = null, rest = [];
      parts.forEach(function (p) {
        if (!code && /^[A-Z]{2}$/.test(p) && (!dn || names[(dn.of(p) || '').toLowerCase()] === p)) code = p;
        else if (!code && names[p.toLowerCase()]) code = names[p.toLowerCase()];
        else rest.push(p);
      });
      if (!code) { bad++; return; }
      var price = null, cur = rest.filter(function (p) { return /^[A-Z]{3}$/.test(p); })[0], num = rest.filter(function (p) { return /\d/.test(p); })[0];
      if (!num) { bad++; return; }
      var m = num.match(/^([A-Z]{3})\s*([\d.,]+)$/); if (m) { cur = m[1]; num = m[2]; }
      if (cur && /^[\d.,]+$/.test(num)) {
        var v = parseFloat(num.replace(/,(?=\d{3}\b)/g, '').replace(',', '.'));
        try { price = new Intl.NumberFormat('en', { style: 'currency', currency: cur, currencyDisplay: 'narrowSymbol' }).format(v).replace(/\.00$/, ''); } catch (e) { price = cur + ' ' + num; }
      } else price = num;
      out[code] = price;
    });
    return { map: out, bad: bad };
  }

  /* ---------------- events ---------------- */
  var moveIn = function (arr, from, to) { if (to < 0 || to >= arr.length || from === to) return false; arr.splice(to, 0, arr.splice(from, 1)[0]); return true; };
  document.addEventListener('click', function (e) {
    if (locked) return;
    var t;
    if ((t = e.target.closest('[data-view]')) && !e.target.closest('.ov')) {
      view = t.getAttribute('data-view'); if (t.hasAttribute('data-papp')) pricingApp = t.getAttribute('data-papp');
      if (view.indexOf('app:') === 0 && t.closest('.side')) appTab = 'details';
      render(); return;
    }
    if ((t = e.target.closest('[data-ctab]'))) { contentTab = t.getAttribute('data-ctab'); render(); return; }
    if ((t = e.target.closest('[data-apptab]'))) { appTab = t.getAttribute('data-apptab'); render(); return; }
    if ((t = e.target.closest('[data-papp]'))) { pricingApp = t.getAttribute('data-papp'); render(); return; }
    if ((t = e.target.closest('[data-pv]'))) { pvMode = t.getAttribute('data-pv'); rerender(); return; }
    if ((t = e.target.closest('#btn-publish'))) { publishDialog(); return; }
    if ((t = e.target.closest('#btn-preview'))) { if (writePreview()) window.open('../?preview=1', '_blank'); else toast('Preview exceeded localStorage quota.', 'bad'); return; }
    if ((t = e.target.closest('[data-toggle]'))) {
      var p = t.getAttribute('data-toggle'); if (!p) return;
      var inv = t.hasAttribute('data-invert'), cur = getPath(state, p);
      if (inv) setPath(state, p, cur ? undefined : true); else setPath(state, p, cur === false ? true : false);
      touched(); rerender(); return;
    }
    if ((t = e.target.closest('[data-set]'))) { setPath(state, t.getAttribute('data-set'), t.getAttribute('data-val')); touched(); rerender(); return; }

    var b = e.target.closest('[data-act]'); if (!b) return;
    var act = b.getAttribute('data-act'), i = view.indexOf('app:') === 0 ? parseInt(view.split(':')[1], 10) : -1, a = state.apps[i];
    var list = b.getAttribute('data-list'), n = parseInt(b.getAttribute('data-i'), 10), lst = list ? getPath(state, list) : null;
    var rid = b.getAttribute('data-id');

    if (act === 'rv-hide' || act === 'rv-pin') { var L = state.reviews[act === 'rv-hide' ? 'hide' : 'pin'], q = L.indexOf(rid); if (q > -1) L.splice(q, 1); else L.push(rid); touched(); rerender(); return; }
    if (act === 'tile') { var T = state.stats.tiles, tk = b.getAttribute('data-k'), tq = T.indexOf(tk); if (tq > -1) T.splice(tq, 1); else T.push(tk); touched(); rerender(); return; }
    if (act === 'rv-reload') { RVDATA = null; rerender(); return; }
    if (act === 'refresh-commits') { COMMITS = null; COMMITS_ERR = ''; rerender(); return; }
    if (act === 'del' && lst) lst.splice(n, 1);
    else if (act === 'up' && lst) { if (!moveIn(lst, n, n - 1)) return; if (list === 'apps') view = 'apps'; }
    else if (act === 'down' && lst) { if (!moveIn(lst, n, n + 1)) return; }
    else if (act === 'add' && lst) lst.push('');
    else if (act === 'add-item' && lst) lst.push(/free\.items$/.test(list) ? '' : { text: '', note: '' });
    else if (act === 'add-fact') a.facts.push(['', '']);
    else if (act === 'add-update') state.updates.unshift({ date: new Date().toLocaleString('en', { month: 'short', year: 'numeric' }), app: '', title: '', text: '' });
    else if (act === 'add-faq') state.faq.push({ q: '', a: '' });
    else if (act === 'reset-sections') { state.home.sections = Object.keys(SEC).map(function (k) { return { id: k, desktop: true, phone: true }; }); }
    else if (act === 'add-shot-url') { var u = $('#add-shot-url').value.trim(); if (!/^https?:\/\//.test(u)) return toast('Enter a valid https:// URL.', 'bad'); a.screens.push({ src: u, caption: '' }); }
    else if (act === 'add-yt') { var link = $('#add-yt').value.trim(); if (!ytId(link)) return toast('Invalid YouTube URL.', 'bad'); var v = { youtube: link, title: $('#add-yt-title').value.trim() || 'Video' }; if (/\/shorts\//.test(link)) v.vertical = true; a.videos.push(v); }
    else if (act === 'new-app') {
      var nn = 1, slug = 'new-app'; while (appBySlug(slug)) slug = 'new-app-' + (++nn);
      state.apps.unshift({ slug: slug, name: 'New Product', kind: '', tagline: '', points: [], platform: 'Android', stage: 'build', stageNote: 'In development', icon: slug + '/icon.svg', playUrl: '', colors: clone(DEFAULT_COLORS), about: [], screens: [], videos: [], facts: [] });
      view = 'app:0'; appTab = 'details'; touched(); render(); return;
    }
    else if (act === 'del-app') { if (!confirm('Remove ' + (a.name || 'this product') + ' from apps.js?')) return; state.apps.splice(i, 1); view = 'apps'; touched(); render(); return; }
    else if (act === 'add-price-map') { if (prices) prices[pricingApp] = { IN: '₹199' }; }
    else if (act === 'add-pricing') { var pa = appBySlug(pricingApp); pa.pricing = { show: true, title: 'Free to use', lead: '', free: { name: 'Free', amount: '₹0', items: [] } }; }
    else if (act === 'add-pro') { var pa2 = appBySlug(pricingApp); pa2.pricing.pro = { name: pa2.name + ' Pro', badge: 'One payment', note: 'pay once, keep it', groups: [{ title: '', items: [] }] }; }
    else if (act === 'del-pro') { if (!confirm('Remove the Pro tier?')) return; delete appBySlug(pricingApp).pricing.pro; }
    else if (act === 'add-group') { appBySlug(pricingApp).pricing.pro.groups.push({ title: '', items: [] }); }
    else if (act === 'paste-prices') {
      var r = parsePrices($('#paste').value), cnt = Object.keys(r.map).length;
      if (!cnt) { $('#paste-out').textContent = 'No valid prices detected.'; return; }
      if (!confirm('Update ' + cnt + ' country prices?')) return;
      Object.keys(r.map).forEach(function (c) { prices[pricingApp][c] = r.map[c]; });
      toast(cnt + ' prices updated.', 'ok');
    }
    else if (act === 'reload') { if (dirty() && !confirm('Discard unpublished edits and reload from GitHub?')) return; pull().then(function () { render(); toast('Reloaded from GitHub.', 'ok'); }).catch(function (er) { toast(er.message, 'bad'); }); return; }
    else if (act === 'replace-token') { if (confirm('Disconnect and replace GitHub token?')) { localStorage.removeItem(LS); locked = true; showSetup(); } return; }
    else if (act === 'change-pin') { var rec = saved(); if (rec) changePin(rec); return; }
    else if (act === 'lock') { lock(); return; }
    else if (act === 'forget') { if (confirm('Wipe encrypted token from this browser?')) { localStorage.removeItem(LS); try { localStorage.removeItem('forge-preview'); } catch (er) {} locked = true; showSetup(); } return; }
    else return;
    touched(); rerender();
  });

  function changePin(rec) {
    var ov = document.createElement('div'); ov.className = 'ov';
    ov.innerHTML = '<div class="box dlg" style="width:min(440px,100%)"><h2>Change passcode</h2><div class="f"><span>New 6-digit passcode</span>' + pinBoxes('n1') + '</div><div class="f"><span>Confirm passcode</span>' + pinBoxes('n2') + '</div><p class="err" id="nerr"></p><div class="row end"><button type="button" class="b" id="n-cancel">Cancel</button><button type="button" class="b pri" id="n-save">Save</button></div></div>';
    document.body.appendChild(ov);
    var a1 = wirePin('n1', function () { a2.focus(); }), a2 = wirePin('n2'); a1.focus();
    $('#n-cancel', ov).addEventListener('click', function () { ov.remove(); });
    $('#n-save', ov).addEventListener('click', function () {
      if (a1.val().length < 6 || a1.val() !== a2.val()) { $('#nerr', ov).textContent = 'Enter matching 6-digit passcodes.'; return; }
      seal(gh.token, a1.val()).then(function (r) { r.repo = rec.repo; r.branch = rec.branch; r.idle = rec.idle; r.tries = 0; save(r); ov.remove(); toast('Passcode updated.', 'ok'); });
    });
  }

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.id === 'pfilter') { var q = el.value.trim().toLowerCase(); $$('#ptable .rw').forEach(function (r) { r.hidden = q && r.getAttribute('data-cn').indexOf(q) === -1; }); return; }
    if (el.hasAttribute && el.hasAttribute('data-price')) { prices[pricingApp][el.getAttribute('data-price')] = el.value; updateStatus(); return; }
    var path = el.getAttribute && el.getAttribute('data-bind'); if (!path) return;
    var val = el.type === 'checkbox' ? (el.checked || (/\.show$/.test(path) ? false : undefined)) : el.value;
    if (/\.slug$/.test(path)) {
      val = slugify(val);
      var app = getPath(state, path.replace(/\.slug$/, '')), was = app.slug;
      if (app.icon && app.icon.indexOf(was + '/') === 0 && !pending[app.icon]) app.icon = val + app.icon.slice(was.length);
    }
    setPath(state, path, val);
    var mx = el.getAttribute('data-max'); if (mx) { var c = el.parentNode.querySelector('.cnt'); if (c) { c.textContent = el.value.length + ' / ' + mx; c.classList.toggle('over', el.value.length > +mx); } }
    if (/\.colors\./.test(path)) { var a = state.apps[parseInt(view.split(':')[1], 10)], ch = $('#chipprev'); if (a && ch) { ch.style.background = 'linear-gradient(150deg,' + a.colors.bg + ',' + a.colors.bg2 + ')'; ch.style.color = a.colors.text; var sp = ch.querySelector('span'); sp.style.background = a.colors.btnBg; sp.style.color = a.colors.btnText; } }
    touched();
  });

  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.id === 'idle') { var rec = saved(); if (rec) { rec.idle = parseInt(el.value, 10); save(rec); toast('Idle timeout saved.', 'ok'); } return; }
    if (el.hasAttribute && el.hasAttribute('data-spot')) { var k = parseInt(el.getAttribute('data-spot'), 10); state.apps.forEach(function (a, n) { if (n === k) a.featured = true; else delete a.featured; }); touched(); rerender(); return; }
    var path = el.getAttribute && el.getAttribute('data-bind');
    if (path && (/\.(slug|name|stage|hidden|vertical|show)$/.test(path) || el.tagName === 'SELECT')) rerender();

    var up = el.getAttribute && el.getAttribute('data-upload'); if (!up || !el.files.length) return;
    var files = Array.prototype.slice.call(el.files);
    if (up === 'icon') {
      var a = state.apps[parseInt(view.split(':')[1], 10)];
      readImage(files[0], 512, 512, 'image/png').then(function (r) { var p = a.slug + '/icon.png'; pending[p] = r; a.icon = p; touched(); rerender(); }).catch(function (er) { toast(er.message, 'bad'); });
    } else if (up === 'screens') {
      var a2 = state.apps[parseInt(view.split(':')[1], 10)], next = a2.screens.length + 1;
      Promise.all(files.map(function (f, k) {
        return readImage(f, 540, 960, 'image/jpeg').then(function (r) {
          var p = a2.slug + '/screens/' + (next + k) + '-' + Date.now().toString(36).slice(-4) + '.jpg';
          pending[p] = r; a2.screens.push({ src: p, caption: '' });
        });
      })).then(function () { touched(); rerender(); }).catch(function (er) { toast(er.message, 'bad'); });
    }
  });

  // Drag reorder
  var drag = null;
  document.addEventListener('dragstart', function (e) { var r = e.target.closest('[data-dlist]'); if (!r) return; drag = { list: r.getAttribute('data-dlist'), i: parseInt(r.getAttribute('data-di'), 10) }; r.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; });
  document.addEventListener('dragend', function () { $$('.dragging,.drag-over').forEach(function (x) { x.classList.remove('dragging', 'drag-over'); }); drag = null; });
  document.addEventListener('dragover', function (e) {
    if (drag) { var r = e.target.closest('[data-dlist]'); if (r && r.getAttribute('data-dlist') === drag.list) { e.preventDefault(); $$('.drag-over').forEach(function (x) { x.classList.remove('drag-over'); }); r.classList.add('drag-over'); } }
    else if (e.target.closest('#drop')) { e.preventDefault(); $('#drop').classList.add('over'); }
  });
  document.addEventListener('drop', function (e) {
    if (drag) {
      var r = e.target.closest('[data-dlist]'); if (!r || r.getAttribute('data-dlist') !== drag.list) return;
      e.preventDefault();
      var to = parseInt(r.getAttribute('data-di'), 10);
      if (moveIn(getPath(state, drag.list), drag.i, to)) { touched(); rerender(); }
      return;
    }
    var d = e.target.closest('#drop'); if (!d) return;
    e.preventDefault(); d.classList.remove('over');
    var fs = Array.prototype.filter.call(e.dataTransfer.files || [], function (f) { return /^image\//.test(f.type); });
    if (!fs.length) return;
    var a = state.apps[parseInt(view.split(':')[1], 10)], next = a.screens.length + 1;
    Promise.all(fs.map(function (f, k) {
      return readImage(f, 540, 960, 'image/jpeg').then(function (r) { var p = a.slug + '/screens/' + (next + k) + '.jpg'; pending[p] = r; a.screens.push({ src: p, caption: '' }); });
    })).then(function () { touched(); rerender(); });
  });

  window.addEventListener('beforeunload', function (e) { if (!locked && dirty()) { e.preventDefault(); e.returnValue = ''; } });

  showLogin();
})();
