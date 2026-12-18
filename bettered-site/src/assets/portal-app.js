/* BetterEd Client Portal: invitation-only accounts (Supabase Auth), the client library and a
   page-turning reader. Pages are pre-rendered images in a PRIVATE bucket; the reader asks Supabase for
   links that expire in an hour, and row-level security refuses any document not granted to the account.
   No build step, no framework. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= Reader (works on any list of page image URLs) ================= */
  function Reader(root, doc, pageUrls, hooks) {
    hooks = hooks || {};
    var n = pageUrls.length, book = $('[data-book]', root), busy = false;
    var title = doc.title + (doc.subtitle ? ', ' + doc.subtitle : '');
    var ratio = (doc.page_height || 1650) / (doc.page_width || 1275);
    var spreadMode = function () { return root.clientWidth >= 900; };
    var page = 1;
    var m = /[#&]p=(\d+)/.exec(location.hash); if (m) page = Math.min(n, Math.max(1, +m[1]));

    $('[data-reader-title]', root).textContent = title;
    document.title = title + ' | BetterEd Client Portal';
    $('[data-reader-count]', root).textContent = 'of ' + n;
    var jump = $('[data-reader-jump]', root); jump.max = n;

    var links = Array.isArray(doc.links) ? doc.links : [];
    function hot(p, live) {
      return links.filter(function (l) { return l.p === p; }).map(function (l) {
        var st = 'left:' + (l.b[0] * 100) + '%;top:' + (l.b[1] * 100) + '%;width:' + (l.b[2] * 100) + '%;height:' + (l.b[3] * 100) + '%';
        var tab = live ? '' : ' tabindex="-1" aria-hidden="true"';
        if (l.to) return '<a class="hot" href="#p=' + l.to + '" data-go="' + l.to + '" style="' + st + '"' + tab + ' aria-label="Go to page ' + l.to + '"></a>';
        return '<a class="hot" href="' + esc(l.uri) + '" target="_blank" rel="noopener" style="' + st + '"' + tab + ' aria-label="Open link: ' + esc(l.uri) + '"></a>';
      }).join('');
    }
    function img(p, cls) {
      if (!p || p > n) return '<div class="leaf-face blank ' + (cls || '') + '" aria-hidden="true"></div>';
      return '<div class="leaf-face ' + (cls || '') + '"><img src="' + esc(pageUrls[p - 1]) + '" alt="Page ' + p + ' of ' + n + ', ' + esc(title) + '" decoding="async" draggable="false">' + hot(p, !cls) + '</div>';
    }
    // In spread mode the cover sits alone on the right; then 2-3, 4-5, ...
    function spreadOf(p) { return p <= 1 ? [0, 1] : (p % 2 === 0 ? [p, p + 1] : [p - 1, p]); }
    function size() {
      var stage = $('[data-reader-stage]', root);
      var availW = stage.clientWidth - 96, availH = Math.max(320, window.innerHeight - stage.getBoundingClientRect().top - 48);
      var cols = spreadMode() ? 2 : 1;
      var w = Math.min(availW / cols, availH / ratio), h = w * ratio;
      book.style.setProperty('--pw', Math.floor(w) + 'px'); book.style.setProperty('--ph', Math.floor(h) + 'px');
      book.classList.toggle('is-spread', cols === 2); book.classList.toggle('is-single', cols === 1);
    }
    function label() {
      if (spreadMode()) { var s = spreadOf(page); return s[0] && s[1] <= n ? 'Pages ' + s[0] + ' and ' + s[1] + ' of ' + n : 'Page ' + (s[0] || s[1]) + ' of ' + n; }
      return 'Page ' + page + ' of ' + n;
    }
    function draw() {
      size();
      if (spreadMode()) { var s = spreadOf(page); book.innerHTML = '<div class="half left">' + img(s[0]) + '</div><div class="half right">' + img(s[1]) + '</div>'; }
      else book.innerHTML = '<div class="half single">' + img(page) + '</div>';
      book.setAttribute('aria-label', label());
      jump.value = page;
      $('[data-reader-prev]', root).disabled = page <= 1;
      $('[data-reader-next]', root).disabled = spreadMode() ? spreadOf(page)[1] >= n : page >= n;
      history.replaceState(null, '', '#p=' + page);
      [page + 1, page + 2, page + 3, page - 1].forEach(function (p) { if (p >= 1 && p <= n) { var i = new Image(); i.src = pageUrls[p - 1]; } });
      $$('[data-thumb]', root).forEach(function (t) { t.setAttribute('aria-current', +t.getAttribute('data-thumb') === page ? 'page' : 'false'); });
      if (hooks.onPage) hooks.onPage(page);
    }
    function go(target, dir) {
      if (busy) return;
      target = Math.min(n, Math.max(1, target));
      if (spreadMode()) { if (spreadOf(target)[0] === spreadOf(page)[0]) return; } else if (target === page) return;
      dir = dir || (target > page ? 1 : -1);
      var adjacent = spreadMode() ? (dir > 0 ? spreadOf(page)[1] + 1 === spreadOf(target)[0] || (page <= 1 && target <= 3) : spreadOf(target)[1] + 1 === spreadOf(page)[0] || spreadOf(target)[0] === 0) : Math.abs(target - page) === 1;
      if (reduce || !adjacent) { page = target; draw(); return; }
      busy = true;
      var leaf;
      if (spreadMode()) {
        var cur = spreadOf(page), nxt = spreadOf(target);
        if (dir > 0) {
          book.innerHTML = '<div class="half left">' + img(cur[0]) + '</div><div class="half right">' + img(nxt[1]) + '</div>' +
            '<div class="leaf turn-fwd">' + img(cur[1], 'front') + img(nxt[0], 'back') + '</div>';
        } else {
          book.innerHTML = '<div class="half left">' + img(nxt[0]) + '</div><div class="half right">' + img(cur[1]) + '</div>' +
            '<div class="leaf turn-back">' + img(cur[0], 'front') + img(nxt[1], 'back') + '</div>';
        }
      } else {
        if (dir > 0) book.innerHTML = '<div class="half single">' + img(target) + '</div><div class="leaf single-out">' + img(page, 'front') + '</div>';
        else book.innerHTML = '<div class="half single">' + img(page) + '</div><div class="leaf single-in">' + img(target, 'front') + '</div>';
      }
      leaf = $('.leaf', book);
      requestAnimationFrame(function () { requestAnimationFrame(function () { leaf.classList.add('go'); }); });
      var done = false, finish = function () { if (done) return; done = true; busy = false; page = target; draw(); };
      leaf.addEventListener('transitionend', finish); setTimeout(finish, 900);
    }
    function next() { go(spreadMode() ? spreadOf(page)[1] + 1 : page + 1, 1); }
    function prev() { go(spreadMode() ? (spreadOf(page)[0] || 1) - 1 : page - 1, -1); }

    $('[data-reader-next]', root).addEventListener('click', next);
    $('[data-reader-prev]', root).addEventListener('click', prev);
    jump.addEventListener('change', function () { var v = parseInt(jump.value, 10); if (v) go(v); });
    document.addEventListener('keydown', function (e) {
      if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
      else if (e.key === 'Home') { e.preventDefault(); go(1); }
      else if (e.key === 'End') { e.preventDefault(); go(n); }
    });
    var sx = null, sy = null;
    book.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    book.addEventListener('touchend', function (e) {
      if (sx === null) return; var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) next(); else prev(); }
    });
    book.addEventListener('click', function (e) {
      var h = e.target.closest && e.target.closest('a.hot');
      if (h) { var to = +h.getAttribute('data-go'); if (to) { e.preventDefault(); go(to); } return; }
      var r = book.getBoundingClientRect(); if (e.clientX - r.left > r.width / 2) next(); else prev(); });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (!busy) draw(); }, 120); });

    // Page list
    var thumbs = $('[data-reader-thumbs]', root), tBtn = $('[data-reader-contents]', root);
    thumbs.innerHTML = '<ol role="list">' + pageUrls.map(function (u, i) { return '<li><button type="button" data-thumb="' + (i + 1) + '"><img src="' + esc(u) + '" alt="" loading="lazy"><span>Page ' + (i + 1) + '</span></button></li>'; }).join('') + '</ol>';
    thumbs.addEventListener('click', function (e) { var b = e.target.closest('[data-thumb]'); if (!b) return; go(+b.getAttribute('data-thumb')); thumbs.hidden = true; tBtn.setAttribute('aria-expanded', 'false'); tBtn.focus(); });
    tBtn.addEventListener('click', function () { thumbs.hidden = !thumbs.hidden; tBtn.setAttribute('aria-expanded', String(!thumbs.hidden)); });
    var full = $('[data-reader-full]', root);
    if (!document.fullscreenEnabled) full.hidden = true;
    full.addEventListener('click', function () { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen(); });
    document.addEventListener('fullscreenchange', function () { full.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; setTimeout(draw, 60); });
    var dl = $('[data-reader-download]', root);
    if (hooks.download) dl.addEventListener('click', hooks.download); else dl.hidden = true;
    draw();
    return { go: go, next: next, prev: prev, get page() { return page; } };
  }
  window.BetterEdReader = Reader;

  /* ================= Accounts and data ================= */
  var cfgEl = document.getElementById('portal-config');
  if (!cfgEl) return;
  var cfg = JSON.parse(cfgEl.textContent);
  var ready = !!(cfg.url && cfg.key && window.supabase);
  var sb = ready ? window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
  var BUCKET = 'client-portal';
  var go = function (path) { window.location.assign(cfg.base + path); };

  function status(scope, kind, h) { var s = $('[data-status]', scope); if (!s) return; s.hidden = !h; s.className = 'form-status' + (kind ? ' is-' + kind : ''); s.innerHTML = h || ''; if (h) s.focus(); }
  function setErr(id, msg) { var e = document.getElementById(id + '-err'), c = document.getElementById(id), f = $('[data-field="' + id + '"]'); if (e) e.textContent = msg || ''; if (f) f.classList.toggle('has-error', !!msg); if (c) { if (msg) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid'); } return !msg; }
  function busyBtn(form, on) { var b = $('button[type=submit]', form); if (b) b.disabled = !!on; }
  var emailOk = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };
  var ts = { id: null, token: null };
  function initTurnstile(form) {
    var el = $('[data-turnstile]', form); if (!el) return;
    if (!cfg.turnstile) { el.parentNode.hidden = true; return; }
    var render = function () { ts.id = window.turnstile.render(el, { sitekey: cfg.turnstile, theme: 'light', callback: function (t) { ts.token = t; }, 'expired-callback': function () { ts.token = null; } }); };
    if (window.turnstile) render(); else { var k = 0, iv = setInterval(function () { if (window.turnstile) { clearInterval(iv); render(); } else if (++k > 100) clearInterval(iv); }, 150); }
  }
  function tsOk(form) { if (!cfg.turnstile || ts.token) return true; var e = $('[data-turnstile-err]', form); if (e) e.textContent = 'Please complete the security check.'; return false; }
  function tsReset() { if (window.turnstile && ts.id !== null) { window.turnstile.reset(ts.id); ts.token = null; } }
  function needSession(cb) {
    if (!ready) { status(document, 'error', 'The client portal is being switched on. Your BetterEd partner will email you when it opens.'); return; }
    sb.auth.getSession().then(function (r) { if (!r.data.session) { var back = location.pathname + location.search + location.hash; try { sessionStorage.setItem('portal-next', back); } catch (e) {} go(''); } else cb(r.data.session); });
  }
  function afterSignIn() { var n = null; try { n = sessionStorage.getItem('portal-next'); sessionStorage.removeItem('portal-next'); } catch (e) {} location.assign(n && n.indexOf(cfg.base) === 0 ? n : cfg.base + 'library/'); }
  function log(doc, event, page) { if (sb) sb.from('portal_views').insert({ document_id: doc, event: event, page: page || null }).then(function () {}, function () {}); }

  // Sign in
  var signin = $('[data-portal-form="signin"]');
  if (signin) {
    if (ready) sb.auth.getSession().then(function (r) { if (r.data.session) afterSignIn(); });
    initTurnstile(signin);
    signin.addEventListener('submit', function (e) {
      e.preventDefault(); if (!ready) return;
      var email = $('#pi-email').value.trim(), pw = $('#pi-password').value;
      var ok = setErr('pi-email', emailOk(email) ? '' : 'Enter the email your invitation went to.') & setErr('pi-password', pw ? '' : 'Enter your password.');
      if (!ok || !tsOk(signin)) return;
      busyBtn(signin, true); status(signin, '', '');
      sb.auth.signInWithPassword({ email: email, password: pw, options: { captchaToken: ts.token || undefined } }).then(function (r) {
        tsReset(); busyBtn(signin, false);
        if (r.error) { status(signin, 'error', 'That email and password do not match a portal account. Try again, or reset your password.'); return; }
        afterSignIn();
      });
    });
  }
  // Forgot
  var forgot = $('[data-portal-form="forgot"]');
  if (forgot) {
    initTurnstile(forgot);
    forgot.addEventListener('submit', function (e) {
      e.preventDefault(); if (!ready) return;
      var email = $('#pf-email').value.trim();
      if (!setErr('pf-email', emailOk(email) ? '' : 'Enter a valid email.') || !tsOk(forgot)) return;
      busyBtn(forgot, true);
      sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + cfg.base + 'set-password/', captchaToken: ts.token || undefined }).then(function () {
        tsReset(); busyBtn(forgot, false);
        status(forgot, 'success', 'If that email has a portal account, a link to set a new password is on its way. It expires in one hour.');
      });
    });
  }
  // Set password (invitation and reset links land here signed in)
  var setpw = $('[data-portal-form="set-password"]');
  if (setpw) {
    setpw.addEventListener('submit', function (e) {
      e.preventDefault(); if (!ready) return;
      var pw = $('#ps-password').value;
      if (!setErr('ps-password', pw.length >= 10 ? '' : 'Use at least 10 characters.')) return;
      busyBtn(setpw, true);
      sb.auth.updateUser({ password: pw }).then(function (r) {
        busyBtn(setpw, false);
        if (r.error) { status(setpw, 'error', 'This link has expired or was already used. <a href="' + cfg.base + 'forgot/">Send a new link</a>.'); return; }
        go('library/');
      });
    });
  }
  // Library
  var shelf = $('[data-portal-shelf]');
  if (shelf) needSession(function (session) {
    var who = $('[data-portal-who]'); if (who) who.textContent = 'Signed in as ' + session.user.email + '. Prepared for your school by BetterEd.';
    sb.from('portal_documents').select('id,title,subtitle,client_name,page_count,version').order('created_at').then(function (r) {
      if (r.error) { shelf.innerHTML = ''; status(document, 'error', 'We could not load your materials. Please refresh, or email info@betteredsolutions.org.'); return; }
      if (!r.data.length) { shelf.innerHTML = '<li class="callout"><p>Nothing has been shared with this account yet. Your BetterEd partner will let you know when your materials are ready.</p></li>'; return; }
      var covers = r.data.map(function (d) { return d.id + '/pages/p001.webp'; });
      sb.storage.from(BUCKET).createSignedUrls(covers, 3600).then(function (u) {
        var map = {}; (u.data || []).forEach(function (x) { if (x.signedUrl) map[x.path.split('/')[0]] = x.signedUrl; });
        shelf.innerHTML = r.data.map(function (d) {
          return '<li class="portal-item"><a href="' + cfg.base + 'read/?doc=' + encodeURIComponent(d.id) + '">' +
            (map[d.id] ? '<img src="' + esc(map[d.id]) + '" alt="" width="240" height="310">' : '<span class="portal-cover-blank" aria-hidden="true"></span>') +
            '<span class="portal-item-text"><strong>' + esc(d.title) + '</strong>' + (d.subtitle ? '<span>' + esc(d.subtitle) + '</span>' : '') +
            '<span class="small muted">' + esc(d.client_name) + ' · ' + d.page_count + ' pages</span><span class="link-arrow">Open <span class="arrow" aria-hidden="true">→</span></span></span></a></li>';
        }).join('');
      });
    });
  });
  var so = $('[data-portal-signout]');
  if (so) so.addEventListener('click', function () { if (sb) sb.auth.signOut().then(function () { go(''); }); });
  // Reader
  var rootEl = $('[data-reader]');
  if (rootEl && !window.__PORTAL_TEST__) needSession(function () {
    var id = new URLSearchParams(location.search).get('doc');
    var fail = function () { $('[data-reader-title]').textContent = 'Not available'; status(rootEl, 'error', 'This document is not available to your account. <a href="' + cfg.base + 'library/">Back to your materials</a>.'); };
    if (!id) return fail();
    sb.from('portal_documents').select('*').eq('id', id).maybeSingle().then(function (r) {
      if (r.error || !r.data) return fail();
      var d = r.data, paths = [];
      for (var i = 1; i <= d.page_count; i++) paths.push(d.id + '/pages/p' + String(i).padStart(3, '0') + '.webp');
      sb.storage.from(BUCKET).createSignedUrls(paths, 3600).then(function (u) {
        if (u.error || !u.data) return fail();
        var urls = u.data.map(function (x) { return x.signedUrl + '&v=' + encodeURIComponent(d.version); });
        log(d.id, 'open', null);
        var lastLogged = 0;
        Reader(rootEl, d, urls, {
          onPage: function (p) { if (Date.now() - lastLogged > 30000) { lastLogged = Date.now(); log(d.id, 'page', p); } },
          download: function () {
            sb.storage.from(BUCKET).createSignedUrl(d.id + '/' + d.pdf_file, 600, { download: d.pdf_file }).then(function (x) {
              if (x.data && x.data.signedUrl) { log(d.id, 'download', null); location.assign(x.data.signedUrl); }
            });
          },
        });
        // Signed links last an hour; refresh the page quietly after 55 minutes so turning never breaks.
        setTimeout(function () { location.reload(); }, 55 * 60 * 1000);
      });
    });
  });
})();
