# Donate, Invest, Partner With Us and Policy Set (edxponential.org)

Branch `pages-donate-invest-partner-2026-12-18`, cut from `redteam-fixes-2026-12-18` (b24fb6f). Nothing is deployed. Every red team fix, the restyle and the recolored logos are untouched.

## Read First, for Michelle (Attorney Review Before Payments Switch On)

1. **The Foundation's 501(c)(3) is pending.** Form 1023 is filed, not determined. No page promises a tax deduction, and the Contribution and Refund Policy says so in plain words.
2. **Private benefit risk.** Contributions go to the BetterEd Foundation but fund EdXponential, which BetterEd Solutions LLC (a for-profit) offers. A charity funding a for-profit's product is the classic private benefit question. This needs a written structure (grant agreement, restricted fund, or another route) before money moves.
3. **Charitable solicitation registration.** Asking the public for gifts online can trigger registration in Maryland and other states before the first dollar arrives.
4. **The Invest page sells nothing.** No equity, shares, ownership, returns or profit are offered, promised or implied, on the page or in the policies. Please confirm the wording, and confirm the name "Invest" itself is acceptable for a contribution page.
5. **Every policy is a draft** written to the brief, not legal advice. All seven need review.

## What Was Built

| Page | Path |
|---|---|
| Donate | `/donate` |
| Invest | `/invest` |
| Partner With Us | `/partner` |
| Privacy Policy (updated) | `/privacy` |
| Terms of Service (renamed from Terms of Use) | `/terms` |
| Contribution and Refund Policy | `/contributions` |
| Cookie Policy | `/cookies` |
| Accessibility Statement | `/accessibility` |
| Security and Trust | `/security` |
| Acceptable Use | `/acceptable-use` |

The homepage nav gains Donate, Invest and Partner With Us, and its footer gains a Policies column. `vercel.json` drops the old `/invest` to `/#pilot` redirect (it would have hidden the new page), points `/refunds` to `/contributions`, and adds a few friendly aliases. `sitemap.xml` lists all pages.

## Switches (Vercel Environment Variables)

| Variable | What it does | Until set |
|---|---|---|
| `RESEND_API_KEY`, `MAIL_FROM` | Sends form submissions by email | Forms answer "not configured" and offer a prefilled email instead. Nothing fakes success. |
| `SUPPORT_TO`, `PARTNERS_TO` | Where Donate/Invest and Partner submissions go | Both default to partnerships@betteredsolutions.org |
| `RECAPTCHA_SITE_KEY`, `RECAPTCHA_SECRET_KEY` | reCAPTCHA v3 on all three forms | The reCAPTCHA notice and badge stay hidden, honeypot and timing checks still run |
| `PAYMENTS_LIVE=true` and `STRIPE_SECRET_KEY` (an `sk_live_` key on the **Foundation's own** Stripe account) | Opens Stripe hosted checkout | Payment step is built but off. Forms record intent only. The Stripe badge stays hidden. |
| `SITE_URL` | Return URLs after checkout | Defaults to https://edxponential.org |
| `STUDENT_PRIVACY_PLEDGE_SIGNED=true` | Moves the Student Privacy Pledge from In Progress to Earned | Shown as signature in progress |

Do not set `PAYMENTS_LIVE` until Michelle signs off and the Foundation's Stripe account is live.

## Rules Followed

- Badges: Earned shows only the accessibility, FERPA aligned and COPPA aligned statements (plus reCAPTCHA and Stripe once switched on). SOC 2 Type I and II, ISO 27001, iKeepSafe, 1EdTech and the Student Privacy Pledge sit in a separate In Progress group. No policy claims a certification.
- Partner form: logo and public naming permissions are separate, optional checkboxes. Nothing goes public without the matching permission and a confirming email. Partner logos come only from each partner's brand kit.
- No people photography or generated people were used, so no real partner staff or students are imitated.
- Brand: ink, paper, burnt orange only on the X and accent shapes, Arial, square corners, AA contrast, no em dashes.

## Manual Items

- `supporters.json` is an empty list. The supporters wall shows only names added there by hand, and only for contributors who asked to be listed.
- Stripe checkout tops out at $999,999 per payment. Anything larger goes to the form and a conversation.
- The mailing address on the policies is the one already used in the site footer. Confirm it is current.
- `package.json` (`"type": "module"`) is new so the `/api` functions run as ES modules on Vercel.

## Checks Run

- Desktop 1440 and 1024, mobile 390: no horizontal overflow on any of the 11 pages, no script errors.
- Empty submits on Donate and Partner list every missing field in a live region.
- API functions run locally: config 200, support 503 not configured, checkout 503 payments off, partner validates its category list.
