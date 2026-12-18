/* BetterEd Client Portal: invitation-only accounts and the first feature, a page-turning playbook reader.
   Static pages; /assets/portal-app.js adds Supabase Auth (same project as the School Health Index),
   the Turnstile bot check Supabase requires at sign-in, the client library and the reader.
   Setup: supabase/portal.sql and docs/CLIENT-PORTAL.md. */
import { site } from '../content/site.mjs';
import { html, esc, layout } from './lib.mjs';

const BASE = '/portal/';
const cfg = () => `<script type="application/json" id="portal-config">${JSON.stringify({ url: site.shi.supabaseUrl, key: site.shi.supabaseKey, turnstile: site.shi.turnstileSiteKey, base: BASE }).replace(/</g, '\\u003c')}</script>`;
const head = (turnstile = false) => [cfg(),
  '<script src="/assets/vendor/supabase-js-2.119.0.min.js" defer></script>',
  '<script src="/assets/portal-app.js" defer></script>',
  turnstile && site.shi.turnstileSiteKey ? '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" async defer></script>' : '',
].join('\n');
const notReady = () => site.shi.supabaseUrl ? '' : '<div class="form-status is-error" role="status"><strong>The client portal is being switched on.</strong> If you were invited, your BetterEd partner will email you as soon as it opens.</div>';
const status = () => '<div class="form-status" data-status role="status" aria-live="polite" tabindex="-1" hidden></div>';
const page = (path, title, description, body, turnstile = false, bodyClass = '') =>
  layout({ path, title, description, body: bodyClass ? `<div class="${bodyClass}">${body}</div>` : body, noindex: true, head: head(turnstile) });

export function signIn() {
  return page(BASE, 'Client Portal', 'Sign in to the BetterEd client portal.', html`
  <section class="page-hero" aria-labelledby="h"><div class="container grid grid-12"><div class="span-7">
    <h1 id="h">Sign in to your school's materials.</h1>
    <p class="lead">The BetterEd client portal holds the playbooks and reports prepared for your school. Accounts are by invitation from your BetterEd partner.</p></div></div></section>
  <section class="section-tight" style="padding-top:0" aria-label="Sign in"><div class="container grid grid-12"><div class="span-6">
    ${notReady()}
    <form class="form" data-portal-form="signin" novalidate>
      ${status()}
      <div class="field" data-field="pi-email"><label for="pi-email">Email</label><input id="pi-email" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="200" aria-describedby="pi-email-err"><p class="error" id="pi-email-err" aria-live="polite"></p></div>
      <div class="field" data-field="pi-password"><label for="pi-password">Password</label><input id="pi-password" name="password" type="password" autocomplete="current-password" required maxlength="128" aria-describedby="pi-password-err"><p class="error" id="pi-password-err" aria-live="polite"></p></div>
      <div class="field"><div class="turnstile" data-turnstile></div><p class="error" data-turnstile-err aria-live="polite"></p></div>
      <div><button class="btn btn-primary" type="submit"><span class="label">Sign in</span></button></div>
      <p class="notice"><a href="${BASE}forgot/">Forgot your password?</a> · No account yet? Ask your BetterEd partner for an invitation.</p>
    </form></div>
    <aside class="span-4 start-9 callout"><h2 class="h3">Private to your school</h2><p class="small">Only the people your school invites can open its materials. Every file is kept in private storage and opened through a link that expires within the hour.</p></aside>
  </div></section>`, true);
}

export function forgot() {
  return page(`${BASE}forgot/`, 'Reset your portal password', 'Reset your BetterEd client portal password.', html`
  <section class="page-hero" aria-labelledby="h"><div class="container"><h1 id="h">Reset your password.</h1><p class="lead">Enter the email your invitation went to. If it has a portal account, we will send a link to set a new password.</p></div></section>
  <section class="section-tight" style="padding-top:0"><div class="container grid grid-12"><div class="span-6">
    ${notReady()}
    <form class="form" data-portal-form="forgot" novalidate>${status()}
      <div class="field" data-field="pf-email"><label for="pf-email">Email</label><input id="pf-email" name="email" type="email" autocomplete="email" required maxlength="200" aria-describedby="pf-email-err"><p class="error" id="pf-email-err" aria-live="polite"></p></div>
      <div class="field"><div class="turnstile" data-turnstile></div><p class="error" data-turnstile-err aria-live="polite"></p></div>
      <div><button class="btn btn-primary" type="submit"><span class="label">Send the link</span></button></div>
      <p class="notice"><a href="${BASE}">Back to sign in</a></p></form></div></div></section>`, true);
}

export function setPassword() {
  return page(`${BASE}set-password/`, 'Set your portal password', 'Set your BetterEd client portal password.', html`
  <section class="page-hero" aria-labelledby="h"><div class="container"><h1 id="h">Set your password.</h1><p class="lead">Welcome. Choose a password for your BetterEd client portal account.</p></div></section>
  <section class="section-tight" style="padding-top:0"><div class="container grid grid-12"><div class="span-6">
    ${notReady()}
    <form class="form" data-portal-form="set-password" novalidate>${status()}
      <div class="field" data-field="ps-password"><label for="ps-password">New password<span class="hint" id="ps-password-hint">At least 10 characters.</span></label><input id="ps-password" name="password" type="password" autocomplete="new-password" minlength="10" required maxlength="128" aria-describedby="ps-password-hint ps-password-err"><p class="error" id="ps-password-err" aria-live="polite"></p></div>
      <div><button class="btn btn-primary" type="submit"><span class="label">Save and open my portal</span></button></div>
    </form></div></div></section>`);
}

export function library() {
  return page(`${BASE}library/`, 'Your materials', 'Materials prepared for your school by BetterEd.', html`
  <section class="page-hero" aria-labelledby="h"><div class="container"><h1 id="h">Your materials.</h1>
    <p class="lead" data-portal-who>Prepared for your school by BetterEd.</p>
    <p class="small" style="margin-top:1rem"><button class="btn btn-secondary" type="button" data-portal-signout>Sign out</button></p></div></section>
  <section class="section-tight" style="padding-top:0" aria-label="Your materials"><div class="container">
    ${status()}
    <ul class="portal-shelf" role="list" data-portal-shelf><li class="small muted">Loading your materials.</li></ul>
  </div></section>`);
}

export function reader() {
  return page(`${BASE}read/`, 'Reader', 'BetterEd client portal reader.', html`
  <section class="reader" aria-labelledby="reader-title" data-reader>
    <div class="reader-bar">
      <a class="reader-back" href="${BASE}library/">← Your materials</a>
      <h1 class="reader-title" id="reader-title" data-reader-title>Loading</h1>
      <div class="reader-tools">
        <label class="reader-jump"><span class="visually-hidden">Go to page</span><input type="number" min="1" inputmode="numeric" data-reader-jump aria-describedby="reader-count"> <span id="reader-count" data-reader-count>of …</span></label>
        <button class="reader-btn" type="button" data-reader-contents aria-expanded="false" aria-controls="reader-thumbs">Pages</button>
        <button class="reader-btn" type="button" data-reader-download>Download PDF</button>
        <button class="reader-btn" type="button" data-reader-full>Full screen</button>
      </div>
    </div>
    ${status()}
    <div class="reader-stage" data-reader-stage>
      <button class="reader-nav prev" type="button" data-reader-prev aria-label="Previous page"><span aria-hidden="true">‹</span></button>
      <div class="book" data-book aria-live="polite" aria-atomic="true"></div>
      <button class="reader-nav next" type="button" data-reader-next aria-label="Next page"><span aria-hidden="true">›</span></button>
    </div>
    <p class="reader-hint small">Use the arrow keys, swipe, or the side buttons to turn pages.</p>
    <nav class="reader-thumbs" id="reader-thumbs" aria-label="All pages" data-reader-thumbs hidden></nav>
  </section>`, false, 'portal-reader-page');
}

export const routes = () => [
  [BASE, signIn()],
  [`${BASE}forgot/`, forgot()],
  [`${BASE}set-password/`, setPassword()],
  [`${BASE}library/`, library()],
  [`${BASE}read/`, reader()],
];
