# Moving edxponential.org off Lovable onto Cloudflare

Decision (owner, Dec 15, 2026): edxponential.org is served from **Cloudflare**, not Lovable. The domain stays registered at **GoDaddy** (paid to May 2, 2028); only its DNS moves to Cloudflare.

## The new layout

| Address | What it is | Where it runs |
|---|---|---|
| `edxponential.org`, `www` | Marketing site (v2 homepage, guided demo, legal pages) | Cloudflare Pages, project `edxponential`, built from `site/` |
| `app.edxponential.org` | The member app: login, sign-up, checkout, dashboard, admin | Lovable, for now (Supabase project `roilxrsstbtyyvazjjpu`) |
| Email (`@edxponential.org`) | Google Workspace | Google; unchanged |

Old app links keep working: every app route on the main domain (`/login`, `/signup`, `/pricing`, `/checkout`, `/dashboard`, `/admin/*` and the rest) is forwarded to `app.edxponential.org` with its query string, by `site/_worker.js`. `/invest` goes to the homepage, because it must never be published.

## What was found (Dec 15, 2026)
- Registrar GoDaddy. Nameservers `ns75/ns76.domaincontrol.com`. No DNSSEC.
- `@` and `www` are A records pointing at `185.158.133.1` (Lovable).
- Email is Google Workspace (5 MX records). SPF goes through a GoDaddy macro record that resolves to Google only.
- **DMARC reports were going to `dmarcreports@lovable.dev`.** The new zone sends them to `dmarc@edxponential.org`.
- **No DKIM.** Google mail isn't signed yet (see step 7).
- The Lovable project `189935c5-…` is still not visible to the connected Lovable account.

## Security, front to back
- **Edge:** HTTPS only, HSTS for 2 years including subdomains, TLS 1.2 minimum, Full (strict) SSL, DNSSEC, CAA limits certificates to 4 authorities, and the free Cloudflare WAF and bot protection.
- **Pages:** a strict Content-Security-Policy. No third-party scripts or fonts; each inline script is allowed by its exact hash; no framing (clickjacking); `nosniff`, a tight Referrer-Policy and Permissions-Policy, and COOP/CORP. Only GET and HEAD are accepted. The site has no backend, forms or cookies, so it has nothing to break into.
- **App:** auth, payments and data stay behind Supabase and Stripe on `app.`. Separating it from the marketing site means a problem in one can't take down the other.
- **Repo:** still public. Make it private (GitHub → Settings → General → Danger Zone → Change visibility). Cloudflare deploys from it either way.

## Steps (in this order, so the site never goes down)

**1. Cloudflare account and zone.** *(owner, 5 min)*
1. Sign up at dash.cloudflare.com (free plan), then Add a domain → `edxponential.org` → Free.
2. In DNS → Records, delete whatever it auto-scanned.
3. Use Import and Export → Import with `redesign/hosting/edxponential.org.zone`. Untick "proxy imported records".
4. Cloudflare shows two nameservers (`xxx.ns.cloudflare.com`).

**2. Switch nameservers at GoDaddy.** *(owner, 2 min)*
1. GoDaddy → My Products → edxponential.org → DNS → Nameservers → Change → "I'll use my own nameservers".
2. Paste the two Cloudflare nameservers and save. GoDaddy warns that its DNS records will stop working; that is expected, because Cloudflare now has the copies.
3. Nothing visible changes: the site still points at Lovable and email still goes to Google. It takes minutes to a few hours, and Cloudflare emails you when the zone is "Active".

**3. Move the app to `app.edxponential.org`.** *(owner in Lovable, 5 min)*
1. In the Lovable project → Settings → Domains, add `app.edxponential.org`. Its A record (`185.158.133.1`) is already in Cloudflare; if Lovable shows a new `_lovable` TXT value, add it.
2. In Supabase (project `roilxrsstbtyyvazjjpu`) → Authentication → URL Configuration:
   - Site URL = `https://app.edxponential.org`
   - Add redirect URLs `https://app.edxponential.org/**`
3. Ask Lovable to update any hard-coded `https://edxponential.org` links in the app to `https://app.edxponential.org`. This covers Stripe success/cancel URLs and email templates. The prompt is below.
4. In Stripe, check that the webhook endpoint isn't on `edxponential.org/...`. Supabase function URLs need no change.

**4. Put the new site on the main domain.** *(Claude, with a Cloudflare API token; or owner in the dashboard)*
1. Deploy: `python3 redesign/tools/build_site.py && npx wrangler pages deploy site --project-name edxponential --branch main`.
2. In Pages → edxponential → Custom domains, add `edxponential.org` and `www.edxponential.org`. Cloudflare replaces the two Lovable A records itself.
3. Then remove `edxponential.org` and `www` from the Lovable project's domains, keeping only `app.`.

**5. Lock it down.** *(Cloudflare dashboard, or Claude via the API)*
- SSL/TLS: set Full (strict), Always Use HTTPS, minimum TLS 1.2 and TLS 1.3 on.
- Enable HSTS (max-age 2 years, include subdomains). Add preload only after a month with no problems.
- Turn on Security → Bots → Bot Fight Mode and the free managed WAF rules.
- DNS → Settings: enable DNSSEC. Cloudflare shows a DS record; add it in GoDaddy → DNS → DNSSEC. *(owner)*

**6. Check.**
- `https://edxponential.org` shows the new site, and `/login` lands on the app's login.
- Sign up, start a trial and check out with a Stripe test card on `app.`.
- Email to and from `@edxponential.org` still works.
- securityheaders.com gives an A or A+, and ssllabs.com gives an A+.

**7. Email hardening.** *(owner, Google Admin)*
- Apps → Google Workspace → Gmail → Authenticate email → Generate a new DKIM record, then add the `google._domainkey` TXT in Cloudflare and click Start authentication.
- Create the mailboxes or aliases `support@`, `privacy@`, `legal@`, `security@` and `dmarc@`.
- After 2 weeks of clean DMARC reports, change DMARC to `p=quarantine`.

**Rollback:** in Pages, remove the custom domains and re-add the A records `@` and `www` → `185.158.133.1`. The old site is back within minutes. Nameservers can also go back to GoDaddy at any time.

## Prompt to send Lovable (step 3)
> This app is moving to the subdomain https://app.edxponential.org. The marketing homepage at https://edxponential.org is moving to a separate static site. Please: (1) replace every hard-coded "https://edxponential.org" or "edxponential.org" URL in the code, emails, Stripe checkout success/cancel URLs, auth redirect URLs and meta tags with https://app.edxponential.org; (2) make the app's "/" route redirect logged-out visitors to https://edxponential.org and logged-in users to /dashboard; (3) do not change any database tables, RLS policies or Stripe products. Show me the list of files you changed.
