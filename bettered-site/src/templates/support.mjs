/* BetterEd Donate, Invest and Partner With Us pages, plus the policy set.
   Built in the BetterEd brand (navy, gold signal, Source Serif and Work Sans) with the site's own classes.
   Form behavior lives in /assets/support.js (shared with edxponential.org). Payments stay off until
   PAYMENTS_LIVE=true and the BetterEd Foundation's own live Stripe key are set (see docs/SUPPORT-PAGES.md). */
import { readFileSync } from 'node:fs';
import { site } from '../content/site.mjs';
import { html, esc, layout, breadcrumb, ldBreadcrumb } from './lib.mjs';

const C = JSON.parse(readFileSync(new URL('../content/support.json', import.meta.url), 'utf8'));
const TO = C.partnersTo;
const usd = (n) => '$' + Number(n).toLocaleString('en-US');
const SCRIPT = '<script src="/assets/support.js" defer></script>';
const UPDATED = 'December 18, 2026';
const hero = (_kick, h1, lead) => html`<section class="page-hero" aria-labelledby="h"><div class="container"><h1 id="h">${h1}</h1><p class="lead">${lead}</p></div></section>`;
const list = (items) => `<ul class="check-list" style="margin-top:1rem">${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;

/* ---------- EdXponential explained, comprehensively ---------- */
function edx() {
  return html`<section class="section-tight band-mist" aria-labelledby="edx-h"><div class="container">
    <h2 id="edx-h">What you are supporting: EdXponential</h2>
    <p class="lead" style="max-width:62ch">EdXponential is the school leadership platform BetterEd Solutions is building from years of coaching and turning around schools. It puts the whole school on one screen, so leaders spend their time on children instead of on twenty disconnected tabs.</p>
    <div class="grid grid-3" style="margin-top:2rem">
      <div class="callout"><h3 class="h3">The problem</h3><p class="small">Attendance lives in one system, coaching notes in another, special education in a third, budgets and work orders somewhere else. The signals that matter, like a student slipping or a teacher who has not been observed, stay hidden until it is late.</p></div>
      <div class="callout"><h3 class="h3">What it does</h3><p class="small">One platform for attendance, school culture, coaching and observations, lesson plans, special education, goals, standards, operations, families and alerts. Eddy, its AI assistant, spots patterns and drafts next steps. People decide.</p></div>
      <div class="callout"><h3 class="h3">Who it serves</h3><p class="small">Principals, assistant principals, deans, coaches and teachers in the building; chief schools officers, network CEOs and superintendents across schools; and families, through their own portal.</p></div>
    </div>
    <div class="grid grid-2" style="margin-top:1.5rem">
      <div class="callout"><h3 class="h3">How it protects students</h3>${list(['Invitation-only sign-in with role-based access on every record', 'Special education records limited to the people who need them, with every view logged', 'Eddy reads a privacy-safe summary with no student names or IDs', 'Student data is never sold and never used to train AI models'])}</div>
      <div class="callout"><h3 class="h3">Where it stands today</h3>${list(['A working platform with a live demo district, shown to school and network leaders', 'A free 30-day pilot offered to schools and networks', 'Security and privacy certifications listed below as in progress, not claimed', 'Built and run by BetterEd Solutions, the same team that coaches schools five days a week'])}</div>
    </div>
    <p style="margin-top:1.5rem"><a class="link-arrow" href="https://edxponential.org">See EdXponential <span class="arrow" aria-hidden="true">→</span></a></p>
  </div></section>`;
}

function funds() {
  return html`<section class="section-tight" aria-labelledby="funds-h"><div class="container grid grid-12"><div class="span-8">
    <h2 id="funds-h">What contributions fund</h2><p class="lead">Contributions fund the production of EdXponential.</p>${list(C.funds)}</div></div></section>`;
}

function honest() {
  return `<div class="callout" style="margin-top:2rem;border-left:4px solid var(--signal)"><h3 class="h3">Where your gift goes, stated plainly</h3><p class="small">Every gift on this page is a contribution to the BetterEd Foundation. BetterEd Solutions and EdXponential are for-profit companies. Your contribution is not a purchase, a loan or an investment, and it buys no ownership in either company. We do not promise that any contribution is tax deductible. See our <a href="/contributions/">Contribution and Refund Policy</a>.</p></div>`;
}

function giveForm(pageId, heading, intro, dflt) {
  const tiers = C.tiers.map((t) => `<label class="tier"><input type="radio" name="tier" value="${t.amount}"${t.amount === dflt ? ' checked' : ''}><b>${usd(t.amount)}</b><span>${esc(t.line)}</span></label>`).join('')
    + `<label class="tier"><input type="radio" name="tier" value="other"><b>Other</b><span>${esc(C.otherLine)}</span><span class="tier-other"><label for="${pageId}-other">Any amount in dollars</label><input id="${pageId}-other" name="other_amount" type="number" min="1" step="1" inputmode="numeric"></span></label>`;
  return html`<section class="section-tight" aria-labelledby="give-h"><div class="container grid grid-12"><div class="span-8">
    <h2 id="give-h">${heading}</h2><p class="lead">${intro}</p>
    <p class="small muted" data-payments-state>Payments are not open yet. Tell us what you intend to give and we will email you when contributions open, before anything is charged.</p>
    <form class="form" data-support-form data-page="${pageId}" data-to="${TO}" data-checkout-max="${C.checkoutMax}" novalidate>
      <div class="status form-status" role="status" aria-live="polite" tabindex="-1" hidden></div>
      <fieldset class="form-group tiers"><legend>Choose an amount</legend>${tiers}</fieldset>
      <fieldset class="form-group freq"><legend>How often</legend><label class="check"><input type="radio" name="frequency" value="one_time" checked> One time</label><label class="check"><input type="radio" name="frequency" value="monthly"> Monthly</label></fieldset>
      <div class="form-row two">
        <div class="field"><label for="${pageId}-first">First name <span class="req">(required)</span></label><input id="${pageId}-first" name="first_name" type="text" autocomplete="given-name" maxlength="80" required></div>
        <div class="field"><label for="${pageId}-last">Last name <span class="req">(required)</span></label><input id="${pageId}-last" name="last_name" type="text" autocomplete="family-name" maxlength="80" required></div>
      </div>
      <div class="field"><label for="${pageId}-email">Email <span class="req">(required)</span></label><input id="${pageId}-email" name="email" type="email" autocomplete="email" maxlength="200" required></div>
      <div class="field"><label for="${pageId}-note">A short note<span class="hint">Optional. Tell us why you are giving or what you hope it builds.</span></label><textarea id="${pageId}-note" name="note" maxlength="2000"></textarea></div>
      <label class="check"><input type="checkbox" name="wall"> Show my name on the supporters wall, exactly as I entered it above.</label>
      <div class="hp-field" aria-hidden="true"><label for="${pageId}-website">Leave this field empty</label><input id="${pageId}-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
      <div><button class="btn btn-primary" type="submit"><span class="label">Send my intention to give</span></button></div>
      <p class="notice" data-recaptcha-notice hidden>This site is protected by reCAPTCHA and the Google <a href="https://policies.google.com/privacy">Privacy Policy</a> and <a href="https://policies.google.com/terms">Terms of Service</a> apply.</p>
      <p class="notice">When payments open, checkout runs on Stripe, which is PCI DSS Level 1. Your card details go to Stripe and never touch our servers. See our <a href="/privacy/">privacy policy</a>.</p>
    </form>
    ${honest()}
  </div></div></section>`;
}

function nonMoney(heading) {
  return html`<section class="section-tight band-mist" aria-labelledby="nm-h"><div class="container">
    <h2 id="nm-h">${heading}</h2><p class="lead">Educators and leaders can invest without money, and it matters just as much.</p>
    <div class="grid grid-3" style="margin-top:1.5rem">${C.nonMoney.map(([t, d]) => `<div class="callout"><h3 class="h3">${esc(t)}</h3><p class="small">${esc(d)}</p></div>`)}</div>
    <p style="margin-top:1.5rem"><a class="btn btn-secondary" href="/partner/">Tell us how you want to help</a></p></div></section>`;
}

function wall() {
  return `<section class="section-tight" aria-labelledby="wall-h"><div class="container"><h2 id="wall-h">Supporters wall</h2><p class="small muted">Names appear as each giver entered them, only for those who asked to be shown.</p><div data-wall="/assets/supporters.json"><p>Be among the first supporters. Your name can be the first one here.</p></div></div></section>`;
}

function badges() {
  const b = C.badges;
  const item = (t, d, attr = '', cls = '') => `<li class="trust-badge ${cls}"${attr}><strong>${esc(t)}</strong><span class="small">${esc(d)}</span></li>`;
  const earned = b.earned.map(([t, d]) => item(t, d)).join('')
    + item(...b.conditional.pledge, ' data-badge="pledge-earned" hidden') + item(...b.conditional.recaptcha, ' data-badge="recaptcha" hidden') + item(...b.conditional.stripe, ' data-badge="stripe" hidden');
  const prog = b.inProgress.map(([t, d]) => item(t, d, t === 'Student Privacy Pledge' ? ' data-badge="pledge-progress"' : '', 'is-progress')).join('');
  return html`<section class="section-tight band-mist" aria-labelledby="trust-h"><div class="container">
    <h2 id="trust-h">Trust, earned and in progress</h2>
    <p class="small muted">We show only what we hold. Anything not yet earned is listed separately as in progress, and nothing here claims a certification we do not have. Details on our <a href="/security/">Security and Trust</a> page.</p>
    <h3 class="h3" style="margin-top:1.5rem">Earned</h3><ul class="trust-badges" role="list">${earned}</ul>
    <h3 class="h3" style="margin-top:1.5rem">In progress</h3><ul class="trust-badges" role="list">${prog}</ul></div></section>`;
}

const page = (path, label, title, description, body) => {
  const crumbs = [{ label: 'Home', href: '/' }, { label, href: path }];
  return layout({ path, title, description, body: breadcrumb(crumbs) + body, jsonld: [ldBreadcrumb(crumbs)], head: SCRIPT });
};

export function donate() {
  return page('/donate/', 'Donate', 'Donate', 'Contribute to the BetterEd Foundation to fund the production of EdXponential.',
    hero('Donate', 'Help build the platform school leaders deserve.', 'Your contribution to the BetterEd Foundation funds the production of EdXponential: the security, certification, pilots and features that get it into real schools, safely.')
    + edx() + funds() + giveForm('donate', 'Make a contribution', 'Choose an amount, one time or monthly. Every amount says plainly what it makes possible.', 100)
    + nonMoney('Give without money') + wall() + badges());
}

export function invest() {
  return page('/invest/', 'Invest', 'Invest', 'Larger contributions to the BetterEd Foundation that fund EdXponential. Not an offer of securities.',
    hero('Invest', 'Larger contributions for leaders who want to go further.', 'This page is for larger contributions to the BetterEd Foundation that fund EdXponential at scale. It is not an offer of shares or ownership.')
    + html`<section class="section-tight" aria-labelledby="eq-h"><div class="container"><h2 id="eq-h">What this page is, and what it is not</h2>
      <div class="grid grid-2" style="margin-top:1.5rem"><div class="callout"><h3 class="h3">What it is</h3><p class="small">A way to make a larger contribution to the BetterEd Foundation, one time or monthly, toward the production of EdXponential. Contributors receive recognition and updates.</p></div>
      <div class="callout"><h3 class="h3">What it is not</h3><p class="small">Nothing on this page sells a security. No equity, shares, ownership, returns or profit are offered, promised or implied, and a contribution here never converts into any of them. Any conversation beyond a contribution happens person to person with Candido Brown, off this page, with real paperwork.</p></div></div></div></section>`
    + edx() + funds() + giveForm('invest', 'Make a larger contribution', 'The same ladder as our Donate page, up to $10,000,000, plus any amount you choose. Very large gifts are arranged in a conversation, so tell us what you intend and we will reach out.', 10000)
    + nonMoney('Invest without money') + wall() + badges());
}

export function partnerWithUs() {
  const cats = C.partnerCategories.map((c) => `<option>${esc(c)}</option>`).join('');
  const body = hero('Partner With Us', 'Better schools take more than one organization.', 'Consultants, nonprofits, universities, philanthropies, connector and curriculum companies, schools, districts and individual ambassadors: tell us what a partnership with BetterEd and EdXponential could look like.')
    + html`<section class="section-tight" aria-labelledby="who-h"><div class="container grid grid-2">
      <div class="callout"><h2 id="who-h" class="h3">Who we work with</h2>${list(['Specialist consultants and coaches', 'Nonprofits and community organizations', 'Universities and researchers, including evaluation partners', 'Philanthropic partners funding durable improvement', 'Integration, curriculum and platform companies building with EdXponential', 'Schools, districts and networks', 'Individual ambassadors'])}</div>
      <div class="callout"><h2 class="h3">How we partner</h2>${list(['Roles and responsibilities agreed in writing before work begins', 'One plan for the school, not parallel initiatives', 'Shared measures, reported honestly', 'No partnership is described publicly without written permission and a confirming email', 'Partner logos come only from each partner\'s own brand kit'])}</div>
    </div></section>`
    + edx()
    + html`<section class="section-tight" aria-labelledby="pf-h"><div class="container grid grid-12"><div class="span-8">
      <h2 id="pf-h">Start a partnership conversation</h2>
      <p class="lead">This form promises a conversation, never terms. Partnership terms are decided person by person with Candido Brown.</p>
      <form class="form" data-partner-form data-to="${TO}" novalidate>
        <div class="status form-status" role="status" aria-live="polite" tabindex="-1" hidden></div>
        <div class="form-row two">
          <div class="field"><label for="p-first">First name <span class="req">(required)</span></label><input id="p-first" name="first_name" type="text" autocomplete="given-name" maxlength="80" required></div>
          <div class="field"><label for="p-last">Last name <span class="req">(required)</span></label><input id="p-last" name="last_name" type="text" autocomplete="family-name" maxlength="80" required></div>
        </div>
        <div class="form-row two">
          <div class="field"><label for="p-role">Role <span class="req">(required)</span></label><input id="p-role" name="role" type="text" autocomplete="organization-title" maxlength="120" required></div>
          <div class="field"><label for="p-org">Organization or affiliation <span class="req">(required)</span></label><input id="p-org" name="organization" type="text" autocomplete="organization" maxlength="200" required></div>
        </div>
        <div class="field"><label for="p-school">School<span class="hint">If this applies to you.</span></label><input id="p-school" name="school" type="text" maxlength="200"></div>
        <div class="form-row two">
          <div class="field"><label for="p-email">Email <span class="req">(required)</span></label><input id="p-email" name="email" type="email" autocomplete="email" maxlength="200" required></div>
          <div class="field"><label for="p-phone">Phone<span class="hint">Optional.</span></label><input id="p-phone" name="phone" type="tel" autocomplete="tel" maxlength="40"></div>
        </div>
        <div class="field"><label for="p-cat">Partner category <span class="req">(required)</span></label><select id="p-cat" name="category" required><option value="">Choose a category</option>${cats}</select></div>
        <div class="field"><label for="p-msg">What could a partnership look like? <span class="req">(required)</span></label><textarea id="p-msg" name="message" maxlength="4000" required></textarea></div>
        <label class="check"><input type="checkbox" name="newsletter"> Send me the BetterEd and EdXponential newsletter.</label>
        <fieldset class="form-group"><legend>Permissions. Both are optional, and you can send this form with neither checked.</legend>
          <label class="check"><input type="checkbox" name="logo_permission"> You may use my organization's logo and branding on your website.</label>
          <label class="check"><input type="checkbox" name="name_permission"> You may name my organization publicly as a partner.</label></fieldset>
        <p class="notice">Nothing goes public without the matching permission above and a confirming email from us first.</p>
        <div class="hp-field" aria-hidden="true"><label for="p-website">Leave this field empty</label><input id="p-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
        <div><button class="btn btn-primary" type="submit"><span class="label">Send to our partnerships team</span></button></div>
        <p class="notice" data-recaptcha-notice hidden>This site is protected by reCAPTCHA and the Google <a href="https://policies.google.com/privacy">Privacy Policy</a> and <a href="https://policies.google.com/terms">Terms of Service</a> apply.</p>
        <p class="notice">Your message goes to <a href="mailto:${TO}">${TO}</a>. We use it only to reply to you and, if you opt in, to send the newsletter. See our <a href="/privacy/">privacy policy</a>.</p>
      </form></div></div></section>` + badges();
  return page('/partner/', 'Partner With Us', 'Partner With Us', 'Partner with BetterEd Solutions and EdXponential: consultants, nonprofits, universities, philanthropies, integration and curriculum companies, schools, districts and ambassadors.', body);
}

/* ---------- Policies ---------- */
function policy(path, title, description, inner) {
  const crumbs = [{ label: 'Home', href: '/' }, { label: title, href: path }];
  const body = html`${breadcrumb(crumbs)}
  <section class="page-hero" aria-labelledby="h"><div class="container"><h1 id="h">${title}</h1><p class="lead">Effective ${UPDATED}. Applies to betteredsolutions.org, the School Health Index and the BetterEd client portal.</p></div></section>
  <div class="container section-tight" style="padding-top:0"><div class="prose">
    <p><em>Draft for attorney review. This policy has not yet been reviewed by legal counsel.</em></p>
    ${inner}
  </div></div>`;
  return layout({ path, title, description, body, jsonld: [ldBreadcrumb(crumbs)] });
}

export const terms = () => policy('/terms/', 'Terms of Service', 'The terms for using betteredsolutions.org, the School Health Index and the BetterEd client portal.', html`
  <h2>Who we are</h2><p>These terms are between you and ${esc(site.legalName)} ("BetterEd," "we," "us"). By using this website, the School Health Index or the client portal, you agree to them.</p>
  <h2>The website</h2><p>The content here is general information about school improvement. It is not a promise of results for any particular school. Results we describe are reported as measured, with the method shown.</p>
  <h2>Accounts</h2><p>School Health Index and client portal accounts are for one named person. Keep your password private and tell us if you think someone else has used your account. Client portal accounts are invitation only and open only the materials prepared for your school.</p>
  <h2>Client materials</h2><p>Playbooks, reports and other materials in the client portal are prepared for your school under your engagement. You may use and share them inside your school and its governing organization. Please do not publish, sell or redistribute them outside it without our written permission.</p>
  <h2>The School Health Index</h2><p>Your use of the index is also covered by the <a href="/school-health-index/terms/">School Health Index terms</a>.</p>
  <h2>Contributions</h2><p>Contributions made on our Donate and Invest pages go to the BetterEd Foundation and are covered by our <a href="/contributions/">Contribution and Refund Policy</a>. Nothing on this site offers equity, shares, ownership or any other security.</p>
  <h2>Acceptable use</h2><p>Use of this site and its forms is covered by our <a href="/acceptable-use/">Acceptable Use Policy</a>.</p>
  <h2>Our content</h2><p>The BetterEd name, marks, text, graphics and materials belong to BetterEd or its licensors. Partner names and logos belong to their owners and appear only with written permission.</p>
  <h2>Disclaimers and limits</h2><p>The website is provided as is. To the extent the law allows, BetterEd is not liable for indirect or consequential losses from using the website. Engagement contracts with schools have their own terms, which control where they differ from these.</p>
  <h2>Changes</h2><p>We may update these terms and will change the date above when we do.</p>
  <h2>Contact</h2><p><a href="mailto:${site.email}">${site.email}</a> · ${site.phone}</p>`);

export const contributions = () => policy('/contributions/', 'Contribution and Refund Policy', 'Where contributions go, what they are not, and how refunds work.', html`
  <h2>Who receives your contribution</h2><p>Every contribution made on our Donate and Invest pages is a contribution to the BetterEd Foundation. BetterEd Solutions, LLC and EdXponential are for-profit companies. Contributions fund the production of EdXponential, as described on those pages.</p>
  <h2>What a contribution is not</h2><ul><li>It is not a purchase of goods or services.</li><li>It is not a loan, an investment or a security, and nothing on this site offers one.</li><li>It gives no equity, shares, ownership, profit share, return or voting right in BetterEd Solutions, EdXponential or any other company, now or later.</li><li>It carries no promise that it is tax deductible. Please talk to your own tax adviser.</li></ul>
  <h2>Payments</h2><p>Payments are not open yet. Until the BetterEd Foundation has its own live Stripe account, our forms record an expression of support and nothing is charged. When payments open, checkout runs on Stripe's hosted page. Stripe is PCI DSS Level 1, and card details never touch our servers. Very large contributions are arranged in a conversation rather than by card.</p>
  <h2>Monthly contributions</h2><p>A monthly contribution repeats each month until you cancel. Email us to cancel at any time; no further charges are made after we confirm.</p>
  <h2>Refunds</h2><p>If you made a mistake, such as the wrong amount or a duplicate charge, email us within 30 days of the charge and we will refund it. After 30 days, refunds are at the Foundation's discretion. Refunds go back to the original payment method through Stripe.</p>
  <h2>Recognition</h2><p>If you ask, your name appears on the supporters wall exactly as you entered it. Ask us to remove it at any time.</p>
  <h2>Contact</h2><p><a href="mailto:${TO}">${TO}</a></p>`);

export const cookies = () => policy('/cookies/', 'Cookie Policy', 'The cookies and browser storage betteredsolutions.org uses, and your choices.', html`
  <h2>What we use</h2><ul>
  <li><strong>Sign-in storage.</strong> When you sign in to the School Health Index or the client portal, our account provider, Supabase, keeps your session in your browser's storage so you stay signed in. Signing out removes it.</li>
  <li><strong>Form security checks.</strong> Our sign-up and sign-in forms use Cloudflare Turnstile, and our Donate, Invest and Partner With Us forms use Google reCAPTCHA once it is switched on. Each provider may set its own cookies to tell people from bots.</li>
  <li><strong>Stripe, when payments open.</strong> Stripe's hosted checkout sets its own cookies to process your payment and prevent fraud.</li></ul>
  <h2>What we do not use</h2><p>We do not use advertising cookies or tracking that builds a profile of you. If we add analytics, we will use a privacy-focused service without cookies and update this page first.</p>
  <h2>Your choices</h2><p>You can block or clear cookies and site storage in your browser. Blocking sign-in storage will stop accounts from working.</p>
  <h2>Contact</h2><p><a href="mailto:${site.email}">${site.email}</a></p>`);

export const security = () => policy('/security/', 'Security and Trust', 'How BetterEd and EdXponential protect information, what we have earned, and what is in progress.', html`
  <h2>How we protect information</h2><ul><li>Accounts with confirmed email addresses, passwords stored only as secure hashes by our account provider, and a bot check on sign-up and sign-in.</li><li>Row-level security in the database: each person reads only their own School Health Index, and each client reads only the portal materials prepared for their school.</li><li>Client portal files kept in private storage and opened through short-lived links issued only to signed-in, authorized accounts.</li><li>Encryption in transit on every page, and a strict content security policy.</li><li>We ask you not to send confidential student information through our forms.</li></ul>
  <h2>EdXponential</h2><p>EdXponential, the platform BetterEd is building, adds role-based access on every record, logged views of special education records, and an AI assistant that never sees student names or IDs. Student data is never sold and never used to train AI models. See <a href="https://edxponential.org/security">edxponential.org/security</a>.</p>
  <h2>Earned</h2><ul>${C.badges.earned.map(([t]) => `<li>${esc(t)} published</li>`)}<li>reCAPTCHA protection and Stripe payments are listed here once each is switched on</li></ul>
  <h2>In progress</h2><p>These are in progress only. None is held today, and we will not claim any of them until it is.</p><ul>${C.badges.inProgress.map(([t]) => `<li>${esc(t)}</li>`)}</ul>
  <h2>Report a concern</h2><p>Email <a href="mailto:security@betteredsolutions.org">security@betteredsolutions.org</a>. Please give us a reasonable chance to fix an issue before disclosing it, and do not access data that is not yours while testing.</p>`);

export const acceptableUse = () => policy('/acceptable-use/', 'Acceptable Use Policy', 'How betteredsolutions.org, its forms, the School Health Index and the client portal may be used.', html`
  <h2>Do not</h2><ul><li>Send confidential student information through our forms.</li><li>Share your account, or open client portal materials that were not prepared for your school.</li><li>Publish, sell or redistribute client portal materials outside your school without written permission.</li><li>Try to get around sign-in, access controls or security checks, or test our security without written permission.</li><li>Use bots, scrapers or scripts against the site or its forms, or overload them.</li><li>Submit false information, or impersonate another person or organization.</li><li>Upload or send anything unlawful, harassing, discriminatory, or that you have no right to share.</li></ul>
  <h2>What happens if this policy is broken</h2><p>We may suspend or end access, remove content and report unlawful activity.</p>
  <h2>Report misuse</h2><p><a href="mailto:security@betteredsolutions.org">security@betteredsolutions.org</a></p>`);

export function privacy() {
  return policy('/privacy/', 'Privacy Policy', 'How betteredsolutions.org collects, uses and protects information.', html`
  <h2>What we collect</h2>
  <p><strong>Contact form.</strong> Your name, work email, organization, role, topic and message. We use it only to reply and to keep a record of the conversation. Please do not send confidential student information.</p>
  <p><strong>Donate and Invest forms.</strong> Your name, email, the amount and frequency you choose, an optional note, and whether you want your name on the supporters wall. We use it to confirm your contribution, send updates and, only if you ask, show your name on the wall.</p>
  <p><strong>Partner With Us form.</strong> Your name, role, organization, optional school and phone, email, partner category, message, newsletter choice, and your logo and naming permissions. We use it to reply and, only with the matching permission and a confirming email, to name or show your organization.</p>
  <p><strong>School Health Index.</strong> When you create an account we collect your name, work email, password (stored only as a secure hash by our account provider), role, optional phone number and best time to call, your school and its city and state, how you heard about us, your budget range and, optionally, your area of interest, then your answers. We use this to prepare your report, contact you about it and improve the index; answers may be used in aggregate with names and schools removed. See the <a href="/school-health-index/terms/">School Health Index terms</a>.</p>
  <p><strong>Client portal.</strong> For invited clients we keep your name, email, school and which materials you can open. We record when portal materials are opened so we can support your team.</p>
  <p><strong>Payments.</strong> When payments open, Stripe collects your card details on its own hosted page. We receive your name, email, amount and a payment reference, never your full card number.</p>
  <p><strong>Basic server logs.</strong> Our hosting provider records standard request information, such as IP address and browser type, to keep the site secure.</p>
  <h2>Who processes it for us</h2><p>Supabase hosts accounts and portal files. An email service provider delivers form messages. Cloudflare Turnstile and Google reCAPTCHA check for bots. Stripe processes payments once open. Vercel hosts the site. Fonts are served from our own domain. We do not sell personal information.</p>
  <h2>Cookies</h2><p>See our <a href="/cookies/">Cookie Policy</a>. We do not use advertising or tracking cookies.</p>
  <h2>Retention</h2><p>We keep messages, accounts, contribution records and portal access as long as needed to respond, keep a record of the relationship, provide reports and materials, and meet legal and tax record rules. Supporters wall names are removed on request. We delete other information on request where the law allows.</p>
  <h2>Your choices</h2><p>To see, correct or delete what we hold about you, email <a href="mailto:${site.email}">${site.email}</a>.</p>`);
}

export function accessibility() {
  return policy('/accessibility/', 'Accessibility Statement', 'Accessibility statement for betteredsolutions.org.', html`
  <p>We want everyone who works on behalf of children to be able to use this site. We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA. This is our target and current status, not a certification.</p>
  <h2>What we have done</h2><ul><li>Semantic page structure, landmarks and a skip link</li><li>Full keyboard operation, with a visible focus indicator</li><li>Color contrast checked against AA for all text</li><li>Forms with labels, instructions and announced errors, including the Donate, Invest and Partner With Us forms</li><li>Motion that respects your device's reduced-motion setting</li><li>Automated testing with axe-core and manual keyboard testing before release</li></ul>
  <h2>Known limitations</h2><ul><li>The School Health Index intake is a separate application reviewed on its own schedule.</li><li>The client portal's page-turning reader shows playbook pages as images. Each playbook can also be downloaded as the original PDF from the reader, and we will provide another format on request.</li></ul>
  <h2>Contact</h2><p>Email <a href="mailto:${site.email}">${site.email}</a> or call ${site.phone}. We will respond and provide the information in another format if you need it.</p>`);
}
