"""Builds edxponential.org /pricing (feature-by-feature comparison) and /trial (7-day school trial) pages.
Tier names and prices are copied unchanged from the site code (edxponential repo, branch main, src/pages/Pricing.jsx,
last changed May 6, 2026). Candido will set new prices; change them only in PLANS below."""
import sys, html as H
sys.path.insert(0, '/home/claude/tools')
from edxpage import page

OUT = sys.argv[1]
PLANS = [  # name, monthly, annual-billed monthly, trial wording in the code, who it is for
    ('Potentials', 29, 24, '7 days free', 'Aspiring and emerging education leaders'),
    ('Principal Park', 49, 39, '7 days free', 'Principals and instructional leaders'),
    ('Founders Sphere', 99, 79, '7 days for $19', 'Founders of schools, networks and education ventures'),
    ('Executive Entourage', 129, 99, '7 days free', 'Executives, network leaders and superintendents'),
]
# Feature groups in the order the code lists them; each tier includes everything in the tiers before it.
GROUPS = [
    (0, ['AI-powered educational tools', 'Community access', 'Weekly live sessions', 'Leadership development content', 'Access to selected courses', 'Networking opportunities', 'Education strategy resources', 'Live office hours', 'Mobile app access', 'Early access to events', 'edNews and insights']),
    (1, ['Principal-only community', 'School culture systems', 'Classroom management systems', 'Observation frameworks', 'Leadership templates', 'Turnaround playbooks', 'Staff coaching systems', 'Data meeting frameworks', 'Parent engagement systems', 'Weekly principal masterminds', 'AI leadership assistant tools', 'School operations resources']),
    (2, ['Founder-only community', 'Fundraising guidance', 'Business scaling frameworks', 'Hiring systems', 'Investor access', 'Marketing and branding resources', 'AI growth systems', 'Pitch deck templates', 'Operations playbooks', 'Revenue-generation systems', 'Strategic partnerships', 'Founder office hours', 'Priority networking access', 'Exclusive founder events']),
    (3, ['Executive-only masterminds', 'District transformation strategy', 'High-level consulting frameworks', 'Executive coaching', 'AI executive dashboards', 'Strategic planning systems', 'Board governance resources', 'Leadership retreats', 'Private executive sessions', 'Advanced analytics tools', 'Organizational scaling systems', 'VIP event access', 'Premium concierge support']),
]
SPECIALTY = [('edVisors', 'Free to apply. One-time $99 application fee, then $249 a month if accepted.'),
             ('Tutors', 'Application only. One-time $99 application fee, then $49 a month if accepted.'),
             ('edVestors', 'Application only. Curated investor and strategic partner network.')]

CSS_P = """<style>
.cmp-wrap{overflow-x:auto;border:1px solid var(--line);background:var(--white);margin-top:20px}
table.cmp{border-collapse:collapse;width:100%;min-width:760px;font-size:15px}
.cmp th,.cmp td{padding:10px 12px;border-bottom:1px solid var(--line);text-align:center;vertical-align:middle}
.cmp th:first-child,.cmp td:first-child{text-align:left;position:sticky;left:0;background:var(--white);min-width:230px}
.cmp thead th{background:var(--ink);color:var(--white);vertical-align:bottom}
.cmp thead th:first-child{background:var(--ink)}
.cmp thead b{display:block;font-size:17px}.cmp thead .pr{display:block;font-size:26px;font-weight:700;margin-top:6px}
.cmp thead .pr small{font-size:14px;font-weight:400}.cmp thead .sub{display:block;font-weight:400;font-size:13px;color:#E2E0DC;margin-top:4px}
.cmp tr.grp td{background:var(--paper);font-weight:700;text-align:left}
.yes,.no{display:inline-flex;align-items:center;gap:6px;font-weight:700}
.yes::before{content:"";width:12px;height:12px;background:var(--ink)}
.no{color:var(--muted);font-weight:400}.no::before{content:"";width:12px;height:2px;background:var(--strong)}
.review{background:var(--white);box-shadow:inset 4px 0 0 var(--orange);border:1px solid var(--line);padding:14px 18px;margin-top:18px}
</style>"""


def money(n):
    return f'${n:,}'


def pricing():
    head = ''.join(f'<th scope="col"><b>{H.escape(n)}</b><span class="pr">{money(m)}<small> a month</small></span><span class="sub">{money(a)} a month billed yearly</span><span class="sub">{H.escape(t)}</span></th>' for n, m, a, t, _ in PLANS)
    rows = ''
    for g, feats in GROUPS:
        rows += f'<tr class="grp"><td colspan="5">Added in {H.escape(PLANS[g][0])}</td></tr>'
        for f in feats:
            cells = ''.join(f'<td>{"<span class=yes>Included</span>" if i >= g else "<span class=no>Not included</span>"}</td>' for i in range(4))
            rows += f'<tr><th scope="row" style="font-weight:400">{H.escape(f)}</th>{cells}</tr>'
    who = ''.join(f'<td class="small">{H.escape(w)}</td>' for *_, w in PLANS)
    spec = ''.join(f'<div class="card"><h3>{H.escape(n)}</h3><p class="small">{H.escape(t)}</p></div>' for n, t in SPECIALTY)
    body = CSS_P + f"""<section class="hero"><div class="wrap"><p class="kick">Pricing</p><h1>Compare plans, feature by feature.</h1>
<p>Every plan, what it includes and what it does not, side by side. Each plan includes everything in the plans to its left.</p></div></section>
<section class="block white" aria-labelledby="cmp-h"><div class="wrap">
<h2 id="cmp-h">Plan comparison</h2>
<div class="review" data-review-note><strong>Prices under review.</strong> These are the current tiers and prices in the site code. New prices will be set before this page goes live.</div>
<div class="cmp-wrap" tabindex="0" role="region" aria-labelledby="cmp-h"><table class="cmp">
<thead><tr><th scope="col">Feature</th>{head}</tr></thead>
<tbody><tr><th scope="row" style="font-weight:400">Built for</th>{who}</tr>{rows}</tbody></table></div>
<p class="small muted" style="margin-top:12px">Monthly prices in US dollars. Yearly billing shows the monthly equivalent. Taxes may apply.</p>
</div></section>
<section class="block" aria-labelledby="sp-h"><div class="wrap"><h2 id="sp-h">Programs by application</h2><div class="grid g3" style="margin-top:16px">{spec}</div></div></section>
<section class="block white" aria-labelledby="sch-h"><div class="wrap narrow"><h2 id="sch-h">For schools and networks</h2>
<p class="lead">Schools can try the EdXponential platform free for 7 days. <a href="/trial">Start a school trial</a> or <a href="/book">book a demo</a>.</p></div></section>"""
    return page('pricing', 'Pricing', 'Compare EdXponential plans feature by feature: what each plan includes and does not include.', body)


def trial():
    body = """<section class="hero"><div class="wrap"><p class="kick">For schools</p><h1>Try EdXponential free for 7 days.</h1>
<p>Run your school from one screen for a week with your own team. A card is required to start, and a $10 verification hold is placed on it and released.</p></div></section>
<section class="block white" aria-labelledby="t-h"><div class="wrap narrow">
<h2 id="t-h">Start your school's trial</h2>
<div class="honest" style="margin:0 0 20px"><h3>Plain terms</h3>
<ul class="ticks small">
<li>A card is required to start the trial.</li>
<li>We place a <strong>$10 card verification hold</strong> when you start. <span data-hold-copy>It is a hold, not a charge, and we release it within 24 hours. Your bank may take a few days to show it gone.</span></li>
<li>The trial lasts 7 days. Nothing else is charged unless your school chooses a plan.</li>
<li>We do not collect or sell your information beyond what the trial needs: your name, role, school, work email and the card check. Card details go to Stripe, never to our servers.</li>
<li>Your trial uses sample data until your school signs an agreement to bring in real student information.</li>
</ul></div>
<p class="small muted" data-trial-state>School trials are not open yet. Tell us about your school and we will email you as soon as they open.</p>
<form class="f" data-trial-form novalidate>
<div class="status" role="status" aria-live="polite" tabindex="-1" hidden></div>
<div class="row"><div class="field"><label for="t-first">First name <span class="req">(required)</span></label><input id="t-first" name="first_name" type="text" autocomplete="given-name" maxlength="80" required></div>
<div class="field"><label for="t-last">Last name <span class="req">(required)</span></label><input id="t-last" name="last_name" type="text" autocomplete="family-name" maxlength="80" required></div></div>
<div class="row"><div class="field"><label for="t-role">Role <span class="req">(required)</span></label><input id="t-role" name="role" type="text" autocomplete="organization-title" maxlength="120" required></div>
<div class="field"><label for="t-school">School or network <span class="req">(required)</span></label><input id="t-school" name="school" type="text" autocomplete="organization" maxlength="200" required></div></div>
<div class="field"><label for="t-email">Work email <span class="req">(required)</span></label><input id="t-email" name="email" type="email" autocomplete="email" maxlength="200" required></div>
<label class="check"><input type="checkbox" name="agree" required><span>I agree to the <a href="/terms">Terms of Service</a> and understand the $10 verification hold.</span></label>
<div class="hp" aria-hidden="true"><label for="t-website">Leave this field empty</label><input id="t-website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
<div><button class="btn" type="submit">Continue to secure card check</button></div>
<p class="recaptcha-notice" data-recaptcha-notice hidden>This site is protected by reCAPTCHA and the Google <a href="https://policies.google.com/privacy">Privacy Policy</a> and <a href="https://policies.google.com/terms">Terms of Service</a> apply.</p>
<p class="small muted">The card check runs on Stripe's secure page. See our <a href="/privacy">Privacy Policy</a>.</p>
</form></div></section>"""
    started = """<section class="hero"><div class="wrap"><p class="kick">Trial started</p><h1>Your 7-day trial is set.</h1>
<p>We will email your school's sign-in invitation shortly. The $10 verification hold on your card will be released as described below.</p></div></section>
<section class="block white"><div class="wrap narrow"><p class="lead" data-hold-copy>The hold is released within 24 hours. Your bank may take a few days to show it gone.</p>
<p style="margin-top:16px"><a class="btn" href="/">Back to EdXponential</a></p></div></section>"""
    return (page('trial', 'Start a school trial', 'Try EdXponential free for 7 days. Card required, $10 verification hold released, nothing else charged unless you choose a plan.', body, '<script src="/assets/trial.js" defer></script>'),
            page('trial-started', 'Trial started', 'Your EdXponential school trial is set.', started, '<script src="/assets/trial.js" defer></script>'))


open(f'{OUT}/pricing.html', 'w').write(pricing())
t, s = trial()
open(f'{OUT}/trial.html', 'w').write(t)
open(f'{OUT}/trial-started.html', 'w').write(s)
print('ok')
