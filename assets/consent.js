/* Forge Apps — consent + Google Analytics 4 (Consent Mode v2).
   Analytics is DENIED by default. gtag.js is not even downloaded until the visitor allows analytics,
   so no analytics cookies exist before consent. Choices are stored in localStorage and can be changed
   any time from "Cookie settings" in the footer. The GA4 Measurement ID comes from apps.js → analytics.ga4.
   (The numeric GA4 Property ID is for server-side Analytics Data API use only and never appears here.)
   The existing cookie-free Umami tracking in site.js is separate and untouched. */
(function () {
  'use strict';
  var F = window.FORGE || {}, A = F.analytics || {}, ID = A.ga4 || '';
  var KEY = 'fa-consent-v1';
  var preview = /[?&]preview=1/.test(location.search);
  var live = /(^|\.)forgeapps\.in$/.test(location.hostname) && !preview;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  // Consent Mode v2: everything denied until the visitor chooses.
  var DENY = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };
  gtag('consent', 'default', Object.assign({ wait_for_update: 500 }, DENY));
  gtag('set', 'ads_data_redaction', true);

  var read = function () { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && typeof v.analytics === 'boolean' ? v : null; } catch (e) { return null; } };
  var write = function (on) { try { localStorage.setItem(KEY, JSON.stringify({ analytics: on, t: Date.now() })); } catch (e) {} };
  var loaded = false, granted = false;

  function apply(on) {
    granted = !!on;
    gtag('consent', 'update', { analytics_storage: on ? 'granted' : 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    if (on && ID && !loaded) {
      loaded = true;
      gtag('js', new Date());
      gtag('config', ID, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false }); // one config = one page_view
      if (live) { var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID); document.head.appendChild(s); }
      if (window.__faQueued) { window.__faQueued.forEach(function (q) { gtag('event', q[0], q[1]); }); window.__faQueued = null; }
    }
    if (!on && loaded) { // withdrawn: stop sending; remove GA cookies set earlier
      document.cookie.split(';').forEach(function (c) { var n = c.split('=')[0].trim(); if (/^_ga/.test(n)) { document.cookie = n + '=; Max-Age=0; path=/'; document.cookie = n + '=; Max-Age=0; path=/; domain=.' + location.hostname.replace(/^www\./, ''); } });
      if (ID) window['ga-disable-' + ID] = true;
    } else if (ID) window['ga-disable-' + ID] = false;
  }

  // Send an event only after consent, with no personal data (callers pass only product/topic/domain names).
  var ev = function (name, p) { if (!ID || !granted) return; gtag('event', name, p || {}); };
  window.faGA = function (name, d) { // maps the site's existing tracking names to GA4 events, fired only on real success
    d = d || {};
    if (name === 'play-store-click') ev('play_store_click', { product: d.app || '' });
    else if (name === 'tester-request') ev('early_access_signup', { product: d.app || '' });
    else if (name === 'feedback-sent') ev('contact_form_submit', { form_topic: d.topic || '', product: d.app || '' });
  };

  /* ---------- banner ---------- */
  var CSS = '.fac{position:fixed;z-index:2147483000;left:16px;right:16px;bottom:16px;max-width:560px;background:#fff;color:#14161B;border:1px solid #C9CED6;border-radius:16px;box-shadow:0 12px 40px -12px rgba(20,22,27,.35);padding:20px;font:15px/1.5 Inter,system-ui,sans-serif}' +
    '.fac h2{margin:0 0 6px;font:600 18px/1.25 "Space Grotesk",system-ui,sans-serif;letter-spacing:-.02em;text-transform:none}.fac p{margin:0 0 14px;color:#363B45}' +
    '.fac .r{display:flex;flex-wrap:wrap;gap:10px}.fac button{min-height:44px;padding:0 18px;border-radius:999px;border:1px solid #14161B;background:#fff;color:#14161B;font:600 15px Inter,system-ui,sans-serif;cursor:pointer}' +
    '.fac button.p{background:#14161B;color:#fff}.fac button:hover{background:#FF6B35;border-color:#FF6B35;color:#14161B}.fac button:focus-visible{outline:3px solid #14161B;outline-offset:3px}' +
    '.fac .o{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid #E4E6EA}.fac .o:first-of-type{margin-top:6px}.fac .o input{width:22px;height:22px;margin-top:2px;accent-color:#14161B;flex:none}.fac .o b{display:block}.fac .o span{color:#5C6370;font-size:14px}' +
    '@media (min-width:640px){.fac{left:auto;right:24px;bottom:24px}}@media (prefers-reduced-motion:no-preference){.fac{animation:facin .3s ease-out}@keyframes facin{from{opacity:0;transform:translateY(8px)}}}';
  var box = null, opener = null;
  function close() { if (box) { box.remove(); box = null; if (opener && opener.focus) opener.focus(); } }
  function choose(on) { write(on); apply(on); close(); }
  function open(customise) {
    if (box) box.remove();
    opener = document.activeElement;
    if (!$('#fac-css')) { var st = document.createElement('style'); st.id = 'fac-css'; st.textContent = CSS; document.head.appendChild(st); }
    box = document.createElement('div'); box.className = 'fac'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'fac-t'); box.setAttribute('aria-modal', 'false');
    var cur = read();
    box.innerHTML = '<h2 id="fac-t">Your privacy choices</h2>' +
      (customise
        ? '<p>Choose what Forge Apps may use. You can change this any time from Cookie settings in the footer.</p>' +
          '<div class="o"><input type="checkbox" checked disabled id="fac-n" aria-describedby="fac-nd"><label for="fac-n"><b>Essential</b><span id="fac-nd">Needed for the site to work. Always on.</span></label></div>' +
          '<div class="o"><input type="checkbox" id="fac-a"' + (cur && cur.analytics ? ' checked' : '') + ' aria-describedby="fac-ad"><label for="fac-a"><b>Analytics</b><span id="fac-ad">Google Analytics, to see in aggregate which pages are useful. Off unless you allow it.</span></label></div>' +
          '<div class="r" style="margin-top:12px"><button class="p" type="button" data-a="save">Save choices</button><button type="button" data-a="back">Back</button></div>'
        : '<p>We use Google Analytics, only if you allow it, to understand which pages are useful. Nothing is measured until you choose.</p>' +
          '<div class="r"><button class="p" type="button" data-a="yes">Accept</button><button type="button" data-a="no">Reject</button><button type="button" data-a="cust">Customise</button></div>');
    document.body.appendChild(box);
    var first = $('button', box); (customise ? $('#fac-a', box) : first).focus();
    box.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('button'); if (!a) return; a = a.getAttribute('data-a');
      if (a === 'yes') choose(true); else if (a === 'no') choose(false); else if (a === 'cust') open(true);
      else if (a === 'back') open(false); else if (a === 'save') choose($('#fac-a', box).checked);
    });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && read()) close(); });
  }
  window.faConsentOpen = function () { open(false); };

  function footerLink() {
    var fb = $('.foot-bottom') || $('.foot-bot'); if (!fb || $('[data-consent-open]', fb)) return;
    var b = document.createElement('a'); b.href = '#'; b.setAttribute('data-consent-open', ''); b.textContent = 'Cookie settings';
    b.addEventListener('click', function (e) { e.preventDefault(); open(false); });
    fb.appendChild(b);
  }

  /* ---------- events that genuinely occur ---------- */
  var slugs = (F.apps || []).map(function (a) { return a.slug; });
  var pageApp = document.documentElement.getAttribute('data-app') || '';
  function wire() {
    if (pageApp) ev('product_view', { product: pageApp });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
      if (/^https?:$/.test(u.protocol) && u.hostname !== location.hostname && !/(^|\.)forgeapps\.in$/.test(u.hostname)) {
        if (!/play\.google\.com$/.test(u.hostname) || !/\/store\//.test(u.pathname)) ev('outbound_click', { link_domain: u.hostname });
      } else if (u.hostname === location.hostname) {
        var seg = u.pathname.replace(/^\/+/, '').split('/')[0];
        if (seg && slugs.indexOf(seg) > -1 && seg !== pageApp) ev('product_click', { product: seg });
      }
    }, true);
    var marks = [25, 50, 75, 90], hit = {};
    window.addEventListener('scroll', function () {
      var h = document.documentElement.scrollHeight - innerHeight; if (h < 400) return;
      var p = scrollY / h * 100; marks.forEach(function (m) { if (p >= m && !hit[m]) { hit[m] = 1; ev('scroll_depth', { percent: m }); } });
    }, { passive: true });
    document.addEventListener('toggle', function (e) {
      var d = e.target; if (d && d.tagName === 'DETAILS' && d.open && d.closest('.faq')) { var s = d.querySelector('summary'); ev('faq_expand', { question: s ? s.textContent.trim().slice(0, 100) : '' }); }
    }, true);
    var cf = $('#cform'), started = false;
    if (cf) cf.addEventListener('focusin', function () { if (!started) { started = true; ev('contact_form_start', {}); } });
  }

  var saved = read();
  if (saved) apply(saved.analytics);
  var ready = function () { footerLink(); wire(); if (!saved) open(false); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', ready) : ready();
})();
