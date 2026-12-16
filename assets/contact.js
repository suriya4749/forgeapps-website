/* Forge Apps — contact form.
   Sends through Web3Forms to support@forgeapps.in, with mailto fallback if no formKey. */
(function () {
  var F = window.FORGE || { apps: [] };
  var VIS = (F.apps || []).filter(function (a) { return !a.hidden; });
  var root = document.documentElement.getAttribute('data-root') || '';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var form = $('#cform'); if (!form) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var track = function (n, d) { if (window.forgeTrack) window.forgeTrack(n, d); };
  var TOPIC = { feedback: 'Feedback', bug: 'Bug report', idea: 'App suggestion', question: 'General enquiry', partner: 'Collaboration', launch: 'Launch alert' };

  // App picker: Forge Apps + visible portfolio apps from apps.js
  var apps = [{ slug: 'general', name: 'Forge Apps', icon: 'assets/favicon.svg', note: 'General enquiry' }].concat(VIS.map(function (a) {
    return { slug: a.slug, name: a.name, icon: a.icon, note: a.stage === 'live' ? 'On Google Play' : a.stage === 'test' ? 'Closed testing' : a.stage === 'build' ? 'In development' : 'Planned', stage: a.stage };
  }));
  var sel = $('#cf-app'), ico = $('#cf-app-icon');
  sel.innerHTML = apps.map(function (a) {
    return '<option value="' + esc(a.slug) + '">' + esc(a.slug === 'general' ? 'Forge Apps (general)' : a.name + ' · ' + a.note) + '</option>';
  }).join('');
  var syncIcon = function () {
    var a = apps.filter(function (x) { return x.slug === sel.value; })[0] || apps[0];
    ico.src = root + a.icon;
  };
  sel.addEventListener('change', syncIcon);
  syncIcon();

  var side = $('#cs-apps');
  if (side) side.innerHTML = VIS.map(function (a) {
    var b = root + esc(a.slug) + '/';
    return '<div class="cs-app"><img src="' + esc(root + a.icon) + '" alt="" width="26" height="26"><b>' + esc(a.name) + '</b><a href="' + b + 'privacy/">Privacy</a><a href="' + b + 'delete-account/">Delete data</a></div>';
  }).join('');

  // Query param preselect (?app=wealthon&topic=bug)
  var q = new URLSearchParams(location.search);
  var pick = function (name, val) {
    if (name === 'app') {
      if (apps.some(function (a) { return a.slug === val; })) { sel.value = val; syncIcon(); }
      return;
    }
    var el = form.querySelector('input[name="' + name + '"][value="' + val + '"]');
    if (el) el.checked = true;
  };
  if (q.get('app')) pick('app', q.get('app'));
  if (q.get('topic')) pick('topic', q.get('topic'));

  var val = function (n) {
    var el = form.elements[n]; if (!el) return '';
    if (el.length && !el.tagName) { for (var i = 0; i < el.length; i++) if (el[i].checked) return el[i].value; return ''; }
    return String(el.value || '').trim();
  };
  var appName = function () {
    var s = val('app');
    var a = apps.filter(function (x) { return x.slug === s; })[0];
    return a ? a.name : 'Forge Apps';
  };

  // Topic wording
  var msg = form.elements.message, label = $('#msg-label');
  function onTopic() {
    var t = val('topic');
    var ph = {
      feedback: 'Share what works well or what could be improved.',
      bug: 'Describe what happened, what you expected, and your device or steps if possible.',
      idea: 'Describe the problem or workflow you would like addressed.',
      question: 'How can we help?',
      partner: 'Tell us about your team or collaboration enquiry.',
      launch: 'Any notes or features you are interested in? (optional)'
    };
    msg.placeholder = ph[t] || '';
    msg.required = t !== 'launch';
    label.innerHTML = t === 'launch' ? 'Message <i>optional</i>' : 'Message';
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'topic') onTopic(); });
  onTopic();

  // Character count
  var count = $('.cf-count b');
  msg.addEventListener('input', function () { count.textContent = msg.value.length; });

  // Validation
  var showErr = function (name, on) {
    var f = form.elements[name].closest('.cf-field');
    if (f) f.classList.toggle('bad', on);
  };
  form.elements.email.addEventListener('input', function () { showErr('email', false); });
  msg.addEventListener('input', function () { showErr('message', false); });
  function valid() {
    var ok = true, first = null;
    var em = val('email');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { showErr('email', true); ok = false; first = first || form.elements.email; }
    if (msg.required && val('message').length < 3) { showErr('message', true); ok = false; first = first || msg; }
    if (first) first.focus();
    return ok;
  }

  var status = $('#cf-status'), btn = $('.cf-send'), btnLabel = btn.querySelector('span');
  function busy(on) { btn.disabled = on; btnLabel.textContent = on ? 'Sending…' : 'Send message'; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.hidden = true;
    if (!valid()) return;
    if (form.elements.botcheck && form.elements.botcheck.checked) return;

    var t = val('topic'), name = val('name'), email = val('email');
    var subject = '[Forge Apps] ' + (TOPIC[t] || 'Enquiry') + ' · ' + appName() + (name ? ' · from ' + name : '');
    var device = navigator.userAgent.replace(/\s*\([^)]*\)\s*/, ' ').slice(0, 160);
    var body = {
      access_key: F.formKey, subject: subject, from_name: 'Forge Apps website',
      name: name || '(no name)', email: email, replyto: email,
      topic: TOPIC[t] || t, app: appName(), message: val('message') || '(no message)',
      page: location.href, device: navigator.userAgent.slice(0, 300), botcheck: false
    };

    if (!F.formKey) {
      var text = (val('message') || '') + '\n\n—\nTopic: ' + (TOPIC[t] || t) + '\nProduct: ' + appName() + (name ? '\nName: ' + name : '') + '\nDevice: ' + device;
      location.href = 'mailto:' + F.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
      track('feedback-mailto', { topic: t, app: val('app') });
      done('mail', t, name, email);
      return;
    }

    busy(true);
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body)
    })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.success === false) throw new Error(j.message || 'failed'); }); })
      .then(function () { busy(false); track('feedback-sent', { topic: t, app: val('app') }); done('sent', t, name, email); })
      .catch(function () {
        busy(false); track('feedback-error', { topic: t });
        status.hidden = false;
        status.innerHTML = 'Could not send just now. Check your connection and try again, or email <a href="mailto:' + esc(F.email) + '">' + esc(F.email) + '</a>.';
      });
  });

  var doneBox = $('#cf-done');
  function done(mode, topic, name, email) {
    var first = name ? name.split(/\s+/)[0] : '';
    var t = $('#cf-title'), p = $('#cf-text'), k = $('#cf-kicker');
    if (mode === 'mail') {
      k.textContent = 'Email client opened';
      t.textContent = 'Ready to send';
      p.innerHTML = 'Your email client opened with the details prefilled. Send the draft to reach <b>' + esc(F.email) + '</b>.';
    } else if (topic === 'launch') {
      k.textContent = 'Launch notification';
      t.textContent = first ? 'Thanks, ' + first + '.' : 'Request received.';
      p.innerHTML = 'We will notify <b>' + esc(email) + '</b> when ' + esc(appName()) + ' reaches public release.';
    } else {
      k.textContent = 'Message delivered';
      t.textContent = 'Thank you for reaching out';
      p.innerHTML = (first ? 'Thanks, ' + esc(first) + '. ' : 'Thanks. ') + 'Your message has been received. We typically reply to <b>' + esc(email) + '</b> within 1–2 business days.';
    }
    form.hidden = true;
    doneBox.hidden = false;
    doneBox.focus({ preventScroll: true });
    var top = doneBox.getBoundingClientRect().top;
    if (top < 96) window.scrollTo({ top: Math.max(0, window.scrollY + top - 96), behavior: reduce ? 'auto' : 'smooth' });
  }

  $('#cf-again').addEventListener('click', function () {
    doneBox.hidden = true;
    form.hidden = false;
    form.reset();
    onTopic();
    count.textContent = '0';
    var a = q.get('app');
    if (a) pick('app', a);
    syncIcon();
    form.elements.email.focus();
  });
})();
