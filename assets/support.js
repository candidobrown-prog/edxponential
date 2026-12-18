/* Support and partner forms (shared by edxponential.org and betteredsolutions.org).
   Reads /api/config for the reCAPTCHA site key and whether payments are live. Never claims success it did not get:
   if email delivery is not connected yet, it offers the visitor a ready-to-send email instead, so nothing is lost. */
(function () {
  'use strict';
  var API = (document.documentElement.getAttribute('data-api') || '/api').replace(/\/$/, '');
  var cfg = { recaptchaSiteKey: '', paymentsLive: false, studentPrivacyPledgeSigned: false };
  var started = Date.now();

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function usd(n) { return '$' + Number(n).toLocaleString('en-US'); }

  function loadRecaptcha() {
    if (!cfg.recaptchaSiteKey || window.grecaptcha) return Promise.resolve();
    return new Promise(function (ok) {
      var s = document.createElement('script');
      s.src = 'https://www.google.com/recaptcha/api.js?render=' + encodeURIComponent(cfg.recaptchaSiteKey);
      s.async = true; s.onload = function () { window.grecaptcha.ready(ok); }; s.onerror = function () { ok(); };
      document.head.appendChild(s);
    });
  }
  function token(action) {
    if (!cfg.recaptchaSiteKey || !window.grecaptcha) return Promise.resolve('');
    return window.grecaptcha.execute(cfg.recaptchaSiteKey, { action: action }).catch(function () { return ''; });
  }

  function showStatus(form, cls, html) {
    var st = $('.status', form);
    st.className = 'status ' + cls; st.innerHTML = html; st.hidden = false; st.focus();
  }
  function mailtoFallback(form, to, subject, lines) {
    var href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
    showStatus(form, 'err', '<p><b>Our form is not connected to email yet, so nothing was sent.</b> Your details are ready to go as an email instead.</p>' +
      '<p><a class="btn" href="' + href + '">Open a ready-to-send email</a></p><p class="small">Or write to <a href="mailto:' + to + '">' + to + '</a>.</p>');
  }

  function fields(form) {
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    $$('input[type=checkbox]', form).forEach(function (c) { data[c.name] = c.checked; });
    data.started_at = String(started);
    return data;
  }

  function amountOf(form) {
    var picked = $('input[name=tier]:checked', form);
    if (!picked) return 0;
    if (picked.value === 'other') return Math.round(Number(($('input[name=other_amount]', form).value || '').replace(/[^0-9.]/g, '')));
    return Number(picked.value);
  }

  function setupSupport(form) {
    var other = $('input[name=other_amount]', form);
    var max = Number(form.getAttribute('data-checkout-max') || 999999);
    var btn = $('button[type=submit]', form);
    function label() {
      var a = amountOf(form);
      var monthly = ($('input[name=frequency]:checked', form) || {}).value === 'monthly';
      if (cfg.paymentsLive && a > 0 && a <= max) btn.textContent = 'Continue to secure payment, ' + usd(a) + (monthly ? ' a month' : '');
      else btn.textContent = a > 0 ? 'Send my intention to give ' + usd(a) + (monthly ? ' a month' : '') : 'Send my intention to give';
    }
    $$('input[name=tier], input[name=frequency]', form).forEach(function (i) { i.addEventListener('change', label); });
    if (other) other.addEventListener('input', function () { $('input[name=tier][value=other]', form).checked = true; label(); });
    label();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var a = amountOf(form);
      var d = fields(form);
      var missing = [];
      if (!a || a < 1) missing.push('an amount');
      if (!d.first_name) missing.push('your first name');
      if (!d.last_name) missing.push('your last name');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email || '')) missing.push('a valid email');
      if (missing.length) { showStatus(form, 'err', '<p>Please add ' + missing.join(', ') + '.</p>'); return; }
      d.amount = a; d.page = form.getAttribute('data-page') || 'donate';
      var live = cfg.paymentsLive && a <= max;
      btn.disabled = true;
      token('support').then(function (t) {
        d.recaptcha = t;
        return fetch(API + (live ? '/checkout' : '/support'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
      }).then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); }).then(function (x) {
        btn.disabled = false;
        if (x.j.ok && x.j.url) { window.location.href = x.j.url; return; }
        if (x.j.ok) { form.reset(); label(); showStatus(form, 'ok', '<p><b>Thank you, ' + d.first_name + '.</b> We received your intention to give ' + usd(a) + (d.frequency === 'monthly' ? ' a month' : '') + '. No payment was taken. We will email you when contributions open, and before anything is charged.</p>'); return; }
        if (x.s === 503 && x.j.error === 'not_configured') {
          mailtoFallback(form, x.j.to || form.getAttribute('data-to'), 'Intention to give ' + usd(a) + ' to the BetterEd Foundation',
            ['Intended contribution: ' + usd(a) + ' ' + (d.frequency === 'monthly' ? 'monthly' : 'one time'), 'Name: ' + d.first_name + ' ' + d.last_name, 'Email: ' + d.email,
             'Show my name on the supporters wall: ' + (d.wall ? 'Yes' : 'No'), '', d.note || '']);
          return;
        }
        if (x.j.error === 'recaptcha') { showStatus(form, 'err', '<p>We could not confirm this came from a person. Reload the page and try again.</p>'); return; }
        showStatus(form, 'err', '<p>Something went wrong and nothing was sent. Please try again, or email <a href="mailto:' + form.getAttribute('data-to') + '">' + form.getAttribute('data-to') + '</a>.</p>');
      }).catch(function () { btn.disabled = false; showStatus(form, 'err', '<p>We could not reach the server and nothing was sent. Please try again.</p>'); });
    });

    var q = new URLSearchParams(location.search);
    if (q.get('thanks')) showStatus(form, 'ok', '<p><b>Thank you.</b> Your contribution to the BetterEd Foundation went through. Stripe will email your receipt.</p>');
    if (q.get('cancelled')) showStatus(form, 'err', '<p>Payment was cancelled and nothing was charged.</p>');
  }

  function setupPartner(form) {
    var btn = $('button[type=submit]', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = fields(form);
      var missing = [];
      [['first_name', 'your first name'], ['last_name', 'your last name'], ['role', 'your role'], ['organization', 'your organization or affiliation'], ['category', 'a partner category'], ['message', 'a message']].forEach(function (p) { if (!d[p[0]]) missing.push(p[1]); });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email || '')) missing.push('a valid email');
      if (missing.length) { showStatus(form, 'err', '<p>Please add ' + missing.join(', ') + '.</p>'); return; }
      btn.disabled = true;
      token('partner').then(function (t) {
        d.recaptcha = t;
        return fetch(API + '/partner', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
      }).then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); }).then(function (x) {
        btn.disabled = false;
        if (x.j.ok) { form.reset(); showStatus(form, 'ok', '<p><b>Thank you, ' + d.first_name + '.</b> Your message went to our partnerships team. We will reply to set up a conversation. Nothing about your organization goes public without your permission and a confirming email from us.</p>'); return; }
        if (x.s === 503 && x.j.error === 'not_configured') {
          mailtoFallback(form, x.j.to || form.getAttribute('data-to'), 'Partnership: ' + d.organization,
            ['Category: ' + d.category, 'Name: ' + d.first_name + ' ' + d.last_name, 'Role: ' + d.role, 'Organization: ' + d.organization, 'School: ' + (d.school || 'n/a'),
             'Email: ' + d.email, 'Phone: ' + (d.phone || 'n/a'), 'Permission to use our logo and branding: ' + (d.logo_permission ? 'Yes' : 'No'),
             'Permission to name us publicly as a partner: ' + (d.name_permission ? 'Yes' : 'No'), 'Newsletter: ' + (d.newsletter ? 'Yes' : 'No'), '', d.message]);
          return;
        }
        if (x.j.error === 'recaptcha') { showStatus(form, 'err', '<p>We could not confirm this came from a person. Reload the page and try again.</p>'); return; }
        showStatus(form, 'err', '<p>Something went wrong and nothing was sent. Please try again, or email <a href="mailto:' + form.getAttribute('data-to') + '">' + form.getAttribute('data-to') + '</a>.</p>');
      }).catch(function () { btn.disabled = false; showStatus(form, 'err', '<p>We could not reach the server and nothing was sent. Please try again.</p>'); });
    });
  }

  function applyConfig() {
    $$('[data-recaptcha-notice]').forEach(function (n) { n.hidden = !cfg.recaptchaSiteKey; });
    $$('[data-badge=recaptcha]').forEach(function (n) { n.hidden = !cfg.recaptchaSiteKey; });
    $$('[data-badge=stripe]').forEach(function (n) { n.hidden = !cfg.paymentsLive; });
    $$('[data-badge=pledge-earned]').forEach(function (n) { n.hidden = !cfg.studentPrivacyPledgeSigned; });
    $$('[data-badge=pledge-progress]').forEach(function (n) { n.hidden = !!cfg.studentPrivacyPledgeSigned; });
    $$('[data-payments-state]').forEach(function (n) {
      n.textContent = cfg.paymentsLive ? 'Payments are open through Stripe. Amounts above ' + usd(999999) + ' are arranged in a conversation, not by card.'
        : 'Payments are not open yet. Tell us what you intend to give and we will email you when contributions open, before anything is charged.';
    });
  }

  function loadWall() {
    var wall = $('[data-wall]');
    if (!wall) return;
    fetch(wall.getAttribute('data-wall'), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : []; }).then(function (list) {
      if (!Array.isArray(list) || !list.length) return;
      var ul = document.createElement('ul'); ul.className = 'wall';
      list.forEach(function (name) { var li = document.createElement('li'); li.textContent = String(name); ul.appendChild(li); });
      wall.innerHTML = ''; wall.appendChild(ul);
    }).catch(function () {});
  }

  fetch(API + '/config', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : cfg; }).catch(function () { return cfg; }).then(function (c) {
    cfg = Object.assign(cfg, c || {});
    applyConfig();
    $$('form[data-support-form]').forEach(setupSupport);
    $$('form[data-partner-form]').forEach(setupPartner);
    loadRecaptcha();
    loadWall();
  });
})();
