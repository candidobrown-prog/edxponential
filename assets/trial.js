/* School trial page: reads /api/config, shows the right hold wording, and sends the form. No card data here;
   the card check happens on Stripe's own page. */
(function () {
  'use strict';
  var API = '/api';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var HOLD = {
    release_24h: 'It is a hold, not a charge, and we release it within 24 hours. Your bank may take a few days to show it gone.',
    refund_after_trial: 'It is charged when you start and refunded in full when your 7-day trial ends. Your bank may take a few days to show the refund.'
  };
  var cfg = { recaptchaSiteKey: '', trialLive: false, trialHoldMode: 'release_24h' };
  var started = Date.now();
  function token(action) {
    if (!cfg.recaptchaSiteKey || !window.grecaptcha) return Promise.resolve('');
    return new Promise(function (ok) { window.grecaptcha.ready(function () { window.grecaptcha.execute(cfg.recaptchaSiteKey, { action: action }).then(ok, function () { ok(''); }); }); });
  }
  function status(form, kind, html) { var s = $('.status', form); s.hidden = false; s.className = 'status ' + kind; s.innerHTML = html; s.focus(); }
  fetch(API + '/config', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (c) {
    cfg = c;
    document.querySelectorAll('[data-hold-copy]').forEach(function (n) { n.textContent = HOLD[c.trialHoldMode] || HOLD.release_24h; });
    var st = $('[data-trial-state]'); if (st) st.hidden = !!c.trialLive;
    document.querySelectorAll('[data-recaptcha-notice]').forEach(function (n) { n.hidden = !c.recaptchaSiteKey; });
    if (c.recaptchaSiteKey) { var s = document.createElement('script'); s.src = 'https://www.google.com/recaptcha/api.js?render=' + encodeURIComponent(c.recaptchaSiteKey); s.async = true; document.head.appendChild(s); }
  }).catch(function () {});
  var form = $('form[data-trial-form]');
  if (!form) return;
  if (/cancelled=1/.test(location.search)) status(form, 'err', '<p>The card check was cancelled, so nothing was held. You can start again below.</p>');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, miss = [];
    [['first_name', 'your first name'], ['last_name', 'your last name'], ['role', 'your role'], ['school', 'your school or network']].forEach(function (x) { var el = f[x[0]]; var bad = !el.value.trim(); el.setAttribute('aria-invalid', String(bad)); if (bad) miss.push(x[1]); });
    var em = f.email.value.trim(), emBad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em); f.email.setAttribute('aria-invalid', String(emBad)); if (emBad) miss.push('a valid work email');
    if (!f.agree.checked) miss.push('your agreement to the terms');
    if (miss.length) return status(form, 'err', '<p>Please add ' + miss.join(', ') + '.</p>');
    var btn = $('button[type=submit]', form); btn.disabled = true;
    token('trial').then(function (t) {
      var body = { first_name: f.first_name.value, last_name: f.last_name.value, role: f.role.value, school: f.school.value, email: em, agree: f.agree.checked, website: f.website.value, started_at: started, recaptcha: t };
      return fetch(API + '/trial-start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json().then(function (j) { return { r: r, j: j }; }); });
    }).then(function (x) {
      btn.disabled = false;
      if (x.j.url) { location.assign(x.j.url); return; }
      if (x.j.queued) { form.reset(); return status(form, 'ok', '<p>Thank you. School trials are not open yet; we will email you as soon as they are. Nothing was charged or held.</p>'); }
      if (x.j.error === 'not_configured') return status(form, 'err', '<p>Our form is not connected yet. Please email <a href="mailto:' + x.j.to + '">' + x.j.to + '</a> and we will set up your trial. Nothing was charged or held.</p>');
      status(form, 'err', '<p>Something went wrong and nothing was charged or held. Please try again.</p>');
    }).catch(function () { btn.disabled = false; status(form, 'err', '<p>Something went wrong and nothing was charged or held. Please try again.</p>'); });
  });
})();
