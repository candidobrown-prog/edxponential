# Pricing comparison and 7-day school trial (review branch, not deployed)

Branch `pricing-trial-2026-12-18`, cut from `pages-donate-invest-partner-2026-12-18`.

## /pricing
Feature-by-feature chart: every feature row, every tier, "Included" or "Not included", plus who each tier is for and the programs by application. **Prices are unchanged** and copied from the site code: edxponential repo, branch `main`, `src/pages/Pricing.jsx` (last changed May 6, 2026). The current static edxponential.org has no prices; `/pricing` used to redirect to `/#pilot`, and that redirect is removed on this branch. A "Prices under review" note shows on the page. Change prices in one place: `PLANS` in `tools/build_pricing_trial.py`, then rebuild.

| Tier | Monthly | Billed yearly (per month) | Trial wording in code |
|---|---|---|---|
| Potentials | $29 | $24 | 7 days free |
| Principal Park | $49 | $39 | 7 days free |
| Founders Sphere | $99 | $79 | 7 days for $19 |
| Executive Entourage | $129 | $99 | 7 days free |
| edVisors (application) | $249 a month if accepted | | $99 one-time application fee |
| Tutors (application) | $49 a month if accepted | | $99 one-time application fee |
| edVestors (application) | Application only | | |
Also in older code: `PremiumLanding.jsx` lists Essentials (Free), Professional ($99/mo), Enterprise (Custom); `StarterPlanCheckout.jsx` a Starter Plan at $20/month; `StaffInvites.jsx` extra staff seats at $7.99/month; `SubscriptionPanel.jsx` Founders Sphere $99/mo and edVerification $249/mo; `CEOCommandCenter.jsx` Executive Entourage at $299/mo (conflicts with $129 above).

Flag: Founders Sphere lists "Investor access". With the no-equity stance on the Invest page, have counsel look at that wording.

## /trial (schools)
- Card required. $10 card verification on Stripe's hosted page; card data never touches our servers. Copy states plainly that we do not collect or sell information beyond what the trial needs.
- **Switchable timing (Candido still deciding):** `TRIAL_HOLD_MODE=release_24h` (default: authorization hold, never captured, cancelled by `/api/trial-sweep` within 24 hours) or `refund_after_trial` (charged, refunded when the 7 days end). Every payment records its own mode, so switching later never strands a hold. Page copy changes with the setting.
- Off until `TRIAL_LIVE=true` and `TRIAL_STRIPE_SECRET_KEY` (an `sk_live_` key on **BetterEd Solutions' own** Stripe account, not the Foundation's donation key). While off, requests are emailed to `TRIAL_TO` (default partnerships@) and nothing is charged.
- Sweep: Vercel Cron once a day (Hobby plans allow daily), which still releases every hold within 24 hours. Set `CRON_SECRET` in Vercel.
- The saved card (`setup_future_usage`) lets a school continue on a plan later; nothing is charged after the trial unless the school chooses a plan. Decide whether that is the policy before switching on.
