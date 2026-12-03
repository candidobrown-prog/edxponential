# Lovable build prompt: EdXponential v2 (send to the edxponential.org project)

Attach `redesign/index.html` (the approved homepage reference), `redesign/demo/edxponential-demo-90s.mp4`, and the three files in `redesign/legal/`. Then send everything below the line as one message, or as 4 messages split at the PART headings.

---

You are rebuilding the live edxponential.org site to an approved design. The attached `index.html` is the **approved reference for the homepage**: match its structure, copy, interactions and visual system exactly, using this project's existing stack and components. Do not invent new copy, statistics, logos or testimonials. Where the reference and this prompt disagree, this prompt wins.

## PART 1: Brand rules (apply everywhere)
1. The name is **EdXponential**: capital E, capital X. Replace every "edXponential", "Edxponential" and "EDXPONENTIAL" in UI text, page titles, meta tags, emails and alt text. Keep URLs and domains lowercase.
2. Wordmark: render it as text: "Ed" + an orange skewed "X" (1.3em, skewX(-8deg), #FF5A1F) + "ponential", in Outfit 800. Replace the old lowercase logo image wherever it appears.
3. Palette: black #0B0B0C, white, orange #FF5A1F (the single primary action colour), grey panels #F4F4F5. Fonts: Outfit (display) and Inter (text).
4. Footer tagline: "Learn. Lead. Transform."

## PART 2: Homepage (replace `/` completely)
Build these sections in order, exactly as in the reference:
1. **Founding offer bar** (orange, top): "Founding 500: 40% off for life + 30-day money-back guarantee. Ends March 31, 2027: N days left. Claim yours". It links to #pricing, and N is computed live.
2. **Sticky nav** (black): wordmark; links Tab Tax, Platform, Coaching, Pricing, Log in (the existing auth route); orange button "Start free trial" linking to #pricing. Hide the text links below 860px.
3. **Hero**: H1 "Twenty tabs. One X." (the X in orange). Lede, CTAs "Start your 7-day free trial" (orange) and "Calculate your Tab Tax", plus a third text link **"Watch the 90-second demo"** that opens a modal playing `/demo/edxponential-demo-90s.mp4` (muted autoplay, with controls). Fine print: "Founding price from $17/mo, locked for life. 7 days free, then a 30-day money-back guarantee."
   - **The tab fold**: a browser window with 12 coloured tabs and 4 alert toasts over a dimmed dashboard. After 1.6s the tabs collapse with a staggered transition (55ms per tab) into one "EdXponential" tab, the toasts fade, and the dashboard sharpens. Add a "Replay the tab fold" button. Under `prefers-reduced-motion`, start in the folded state.
   - **Role preview chips** (Principal, Coach, Founder, Superintendent) swap the dashboard data: sidebar, KPIs, schedule, Eddy message and suggestions. Copy the exact data from the reference's `R` object. Clicking an Eddy suggestion appends the user bubble and the reply "On it. A draft will be in your review queue shortly. Nothing is sent until you approve it." Label it "Sample workspace. People and numbers are illustrative."
4. **Proof strip**: 7-day free trial · Eddy included on every plan · 30-day money-back guarantee for founders · Built by educators.
5. **Tab Tax calculator** (#tax), the conversion engine. Copy `TASKS`, `ROLEPLAN` and the math exactly: role select, hourly value select, 9 task rows (checkbox plus a ±0.5h stepper), and a "share Eddy could take" slider (10–70%, default 40%). The sticky black result card shows hours per week (big orange number), hours per 40-week year, the value, the plan's annual cost **at founding price**, the ROI multiple, the recommended plan, "pays for itself in about N school days", and a CTA "Lock {plan} at ${founding}/mo" that starts checkout for that plan. The recommendation also marks the matching pricing card "Your best fit". **On mobile**, a sticky bottom bar shows the visitor's own result ("5.4 h/week back · Prinxipals from $59/mo") with a "Start free trial" button. Persist the calculator inputs in localStorage, and send analytics events (see PART 6).
6. **Platform** (#platform): "Everything a school runs on, crossed at one X." All 19 products grouped Lead / Teach / Build / Run / Grow / Connect, with the exact names and one-liners from the reference's `JOBS`. A role filter (Everything, Principal, Teacher, Coach, Founder, Executive, Operations, Tutor) dims non-matching products and shows "N of 19 are for you on day one". Link each product card to its existing in-app route.
7. **Eddy** (#eddy): "Eddy drafts. You decide." with the three-step You ask → Eddy drafts → You approve panel.
8. **Coaching** (#coaching): Leadership Sprint (8 weeks), Founder Accelerator (12 weeks), Career Pivot (6 sessions), plus the three-step EdVisor match. Link to /coaching and /edvisors.
9. **Pricing** (#pricing): "Pick your X. Lock 40% off for life." Then the black **Founding 500 panel**: four perks and a live days/hours/minutes countdown to **2027-03-31 23:59:59 America/New_York**. **If the seat counter is wired up (PART 3), show "N of 500 founding seats left". Never show a seat number that doesn't come from the database.** Then a Billed monthly / Billed yearly toggle and five cards: EdXplorer (Free), Potentialx $17 (was $29), Prinxipals $59 (was $99), Founderx Sphere $119 (was $199), Executive Entourage $299 (was $499). Show list prices struck through. Under each paid card: "7 days free, then $X/mo for life" (yearly: $X×12/yr). Below the cards are three links: Districts and networks → /enterprise, Become an EdVisor ($129/mo) → /edvisor-application, Boarderx → application.
10. **Fair questions** (#trust): the student-data commitments (4 items) and the FAQ accordion with exactly the reference's 7 questions, including "What is the Founding 500?". Link to /refunds.
11. **Final CTA** (black, with a giant faint X): "Close the tabs." Buttons: "Claim founding pricing" and "Create a free account".
12. **Footer**: Product / People / Company columns. Company: Contact, Support, Privacy Policy (/privacy), Terms of Service (/terms), Refund Policy (/refunds). © 2026 EdXponential. **Remove every footer link to a page that doesn't exist** (About, Careers, Press, Changelog, Status, Features, Documentation, Templates, Customer Stories, Forums, Events, Help Center) and the placeholder social icons, until real pages and profiles exist.

## PART 3: Founding 500 offer (backend)
- In Stripe, create the coupon `FOUNDING40`: 40% off, duration **forever**, max redemptions 500, `redeem_by` 2027-04-01T03:59:59Z (end of March 31 Eastern). Apply it automatically in checkout for every paid plan, monthly or yearly, while the offer is active. It must not stack with the standard 20% annual discount: while founding is active, yearly = founding monthly × 12.
- Add a `founding_members` table: user_id, plan, stripe_subscription_id, created_at, status. Insert a row from the **verified** Stripe webhook on `checkout.session.completed` when the coupon was applied, and mark the row `ended` on `customer.subscription.deleted`. Add RLS so users can read only their own row and nothing else, and expose the remaining-seat count through a security-definer function `founding_seats_left()` that returns `500 - count(*)`.
- When the deadline passes or the seats reach 0: hide the offer bar, switch pricing to list prices (with the 20% annual toggle restored), and remove "founding" copy everywhere through a single `isFoundingActive` flag.
- Give founding members a "Founding Member" badge on their profile and in community posts.
- 30-day money-back guarantee: add a "Request a refund" button on the Billing page. For founding members within 30 days of their first charge, it issues a full refund through Stripe and cancels the subscription.
- Trial reminder email 2 days before the 7-day trial ends. Annual renewal reminder 30 days before renewal (required for the auto-renewal disclosures in the Terms).

## PART 4: Legal pages
Create `/privacy`, `/terms` and `/refunds` from the attached markdown files **verbatim** (render the markdown, keep the headings and tables, with a sticky table of contents on desktop). Add "Effective December 3, 2026". At checkout, add the line "By starting your trial you agree to the Terms of Service and Refund Policy. Your plan renews automatically until you cancel." with both linked. Create mailboxes or forwarding for support@, privacy@, legal@ and security@edxponential.org.

## PART 5: Remove misleading content (site-wide, required)
- **Delete the /invest page** and every "Invest" or "EdVestors $100 → $100B" link, card and nav item. Replace them with nothing (investor inquiries go through /contact, topic "Partnership").
- Remove all partner, school, university and network names and logos (KIPP, Success, IDEA, DCPS, Harvard GSE and the rest), and the scrolling "Partner School", "Community Member" and "Leadership Network" marquees.
- Remove all unverified statistics (12k+, 320M+, 98.7%, 50k+, 500+, 50+, 71+, 103+, "reduces clutter by 78%"), all testimonials, the fake EdVisor profiles (Dr. Marcus Chen, Sarah Jenkins, Priya Tandon, James Okafor), and the third-party integration logo walls.
- Remove the "Enterprise-level security" claims of end-to-end encryption, fraud detection and AI moderation, and any SOC 2, PCI or "FERPA-compliant" badges.
- Remove "Join the waitlist" and "Invite-only". Every product is live, so the primary action everywhere is "Start free trial". Replace the App Store and Google Play badges with "Works in any browser. Native apps in development."
- **Remove the splash/intro screen.** The homepage must show the H1 on first paint.

## PART 6: Quality, speed, SEO and security
- Fix the mobile horizontal overflow (the page is currently 463px wide on a 390px screen). Nothing may exceed the viewport at 360px.
- Target LCP under 2.5s on 4G: lazy-load below-fold sections, use no images above the fold except the inline UI, and keep the JS for the homepage under 200 KB.
- Meta: title "EdXponential: Twenty tabs. One X." Description: "The operating system for school leaders: coaching, operations, founding tools, hiring and Eddy, your AI chief of staff. Founding 500: 40% off for life." Create a new 1200×630 og:image: black background, orange X, "Twenty tabs. One X." and the wordmark. **Remove the lovable.app preview screenshot** og:image.
- Add Organization, SoftwareApplication (with offers) and FAQPage JSON-LD. Update sitemap.xml to include /privacy, /terms and /refunds and remove /invest.
- Security headers: Content-Security-Policy (self + Stripe + fonts), `X-Frame-Options: DENY` / `frame-ancestors 'none'`, a Permissions-Policy, and `Referrer-Policy: strict-origin-when-cross-origin`.
- Run the Supabase security advisor. **Every table must have RLS enabled**, with owner- or organization-scoped policies. Student, SPED, payroll, employee, transaction and payout tables are admin- or organization-scoped only. Stripe webhooks must **always** verify the signature and reject unsigned requests. Billing fields such as `dashboard_unlocked`, `subscription_status` and `plan` may only be written by the server, never by the client.
- Analytics events: `hero_cta_click`, `tab_fold_replay`, `role_preview_select`, `tabtax_change`, `tabtax_cta_click` (with plan and hours), `pricing_cta_click` (with plan and billing), `demo_play`, `trial_start`, `founding_claimed`.
- Accessibility: 44px touch targets, visible focus rings, aria-pressed on chips, `prefers-reduced-motion` respected, and AA contrast.

When you're done, list every file changed, confirm each PART item as done or not done, and give the reasons for anything not done.
