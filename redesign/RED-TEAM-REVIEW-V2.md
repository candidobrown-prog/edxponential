# EdXponential red team, round 2: no mercy

Scope: edxponential.org as served on 2026-12-03 (all 11 sitemap pages, measured with a headless browser) plus this repository. The Stripe webhook and the paywall bypass are excluded at the owner's request; they are already known.

**Bottom line:** today the site converts curiosity into suspicion. A principal arrives, waits for a splash screen, scrolls 48 phone screens of superlatives, sees famous school names they know aren't partners, finds a "$100B" investment tier, and leaves. Nobody buys from a page they don't believe.

---

## 1. Conversion killers (these cost you sales every day)

| # | Finding | Evidence | Why it kills the sale |
|---|---|---|---|
| 1 | **The splash screen holds the page hostage** | On mobile, a full black logo screen with a "Skip" button sits in front of the content | Every second before the value proposition loses visitors. Ad and social traffic bounces first. |
| 2 | **The page is 40,898 px tall on a phone, about 48 screens** | Measured at 390 px wide. Desktop is 24,031 px with 3,092 words and 80 buttons | Nobody reads that far. The pricing, which is the thing you want them to buy, sits around screen 40. |
| 3 | **The phone layout scrolls sideways** | Page width is 463 px on a 390 px screen | The page wobbles under a thumb, which reads as broken and cheap on the device most visitors use. |
| 4 | **The headline sells nothing** | "The people and platform we've been waiting for — finally." | It never says what the product is, who it's for or what it costs. |
| 5 | **Eleven calls to action, no single path** | Join the waitlist / Become edXponential / Become an EdVisor / Invest / Explore / Watch tour / Meet Eddy / Apply… | Too many choices means none gets made. A visitor should have one obvious next step. |
| 6 | **The status contradicts itself in the first screen** | "Live now, start free" next to "Join the waitlist", "Invite-only" and app badges saying "Joining soon" | Buyers don't know whether they're allowed to buy, so they don't. |
| 7 | **"Become edXponential" is not an action** | Used as the main button label everywhere | Nobody knows what happens when they click it. "Start 7-day free trial" tells them. |
| 8 | **The free trial is hidden** | "7-day free trial on all paid plans" appears only on /pricing | It's your best risk reversal and it never reaches the homepage. |
| 9 | **Pricing ladders contradict each other** | The EdVisors tier ($129) sits inside the leader ladder. Founderx is labelled "Everything in Prinxipals", which skips EdVisors | It looks careless at the exact moment someone is deciding whether to pay. |
| 10 | **The names are a puzzle** | Prinxipals, Potentialx, Boarderx, Founderx Sphere, Edvrything, XSchool Box, Integrationx, Xschmart Goalx, Performintx, Graiedx, Daida Baixed | Each one makes the visitor stop and decode. Keep the brand names, but put the plain-English job first. |
| 11 | **No proof of any kind** | No named customer, case study, founder face or demo video. The "Watch tour" button goes nowhere useful | Leaders buy from people. Right now there are none on the page. |

## 2. Credibility bombs (each one can end a deal on its own)

- **Fake partners.** KIPP, Uncommon, Success Academy, IDEA, BASIS, Great Hearts, Achievement First, Noble, YES Prep, DSST, Summit, Green Dot, Rocketship, Aspire, Boston, Chicago, DC and Montgomery County public schools, Harvard GSE, Johns Hopkins, Stanford, Penn, Relay, TFA, NAPCS, Bank Street and Khan are all shown as "Partner School" or "Network". Many of your buyers work at these organizations and will know it isn't true. **The repo repeats this**: `FoundaitionxApplication.jsx:53` uses "McKinsey + Harvard GSE + Y Combinator" and `FoundaitionxBoaredX.jsx` uses KIPP.
- **Impossible numbers.** 50k+ educators, 320M+ AI workflows, 500+ schools and 98.7% personalization, all on a site with a waitlist. **The repo repeats this**: "Trusted by 200+ education investors" (`DealDetail.jsx:456`), "Join hundreds…" (`PremiumLanding.jsx:234`, `OperationX`), "Join thousands of creators" (`EduCartxHome.jsx:160`), "99.9%" (`EduCartxHome.jsx:37`).
- **Compliance claims without compliance.** "SOC 2" (`auth/LoginPage.jsx:184`), "FERPA-Compliant Security" (`DaidaBaixedHome.jsx:16`), "PCI-DSS Level 1" and "Two-Factor Admin Auth: Active" (`PaymentsDashboard`), and "end-to-end encryption" on the live site. If a district asks for the SOC 2 report and you don't have one, you're done. A false compliance claim is also an FTC deception problem.
- **The testimonials don't hold up.** "James Okafor" is an EdVisor in one section and a principal giving a testimonial in another. None of the testimonials has a photo, school or link.
- **AI-invented people presented as real.** WhalleDoh asks the LLM for "realistic fictional educator profiles" and marks them `verified` (`WhalleDohAI.jsx:77-90`). It also claims to search LinkedIn, Instagram and TikTok, which it doesn't.
- **The /invest page**: public card checkout for equity-like "allocation", with tiers up to $100B. This is still the biggest single legal risk. Take it down.
- **Privacy and Terms return 404.** So do About, Careers, Press, Changelog, Status and Features, all linked from the footer. You take payments and talk about student data with **no privacy policy and no terms**. Stripe, the app stores, every district and every state student-privacy law (SOPIPA, NY Ed Law 2-d) require them.
- **Dummy social links.** The footer's X, in, IG and YT links don't go to real profiles.
- **The og:image is a lovable.app preview screenshot.** Every share on LinkedIn or X shows the builder's preview URL.

## 3. Technical and quality

- About 4 MB transferred on the homepage; 72 images, at least one without alt text; 80 buttons in one document.
- No Content-Security-Policy, X-Frame-Options or Permissions-Policy headers, so the site can be framed for clickjacking.
- The logo file is lowercase "ed". **Brand rule: EdXponential.** The codebase uses "edXponential" in hundreds of places, and the page titles say "edXponential — Platform for Education Leaders".
- The live site (Lovable) and this repo (Base44) are **two different products**. Nobody can tell which one customers actually log into. That's a support, security and data-residency problem.
- Security findings from round 1 that are still open, apart from the webhook and paywall: about 31 entities with no RLS (student, payroll, police incident and payout data), SPED entities whose access rules can't be verified from the repo, client-chosen checkout prices, your private GitHub repos exposed to any user, admin routes without role guards, a match-score function that leaks private deals, and unauthenticated bulk email. **"No issues front to back" isn't possible while these are open.** They're also the first thing a district security questionnaire would surface.

## 4. How the v2 redesign converts visitors to buyers

The idea: **"Twenty tabs. One X."** The logo's X becomes the promise: one place where everything a school runs on crosses.

1. **A hook in the first second.** The hero shows a browser with 12 recognisable tabs: Gradebook, Payroll portal, "Board packet final_v7", "Inbox (214)". Red alert toasts sit over a dimmed dashboard. Then the tabs fold into a single EdXponential tab and the workspace comes into focus. That's the product's value, shown without a word.
2. **A role preview.** Visitors switch between principal, coach, founder and superintendent and watch the workspace change. They can click Eddy's suggestions, which makes them a participant rather than a reader.
3. **The Tab Tax calculator: the conversion engine.** The visitor picks their role and hourly value and ticks the tasks that eat their week. The page shows hours back per week and per school year, the dollar value, the plan cost and the ROI multiple, and **recommends their plan** ("Prinxipals pays for itself in about 19 school days"), with a one-click trial button. It's honest because the inputs are the visitor's own and labelled as estimates. People believe numbers they produced themselves.
4. **Personalization carries through.** The calculator's recommendation highlights "Your best fit" in the pricing table. On phones, the sticky bottom bar shows their own result ("5.4 h/week back with Prinxipals · Start free trial").
5. **Risk reversal everywhere.** 7-day free trial, cancel anytime, a free plan forever, and Eddy on every plan. These appear in the hero, the proof strip, every pricing card ("7 days free, then $99/mo"), the FAQ and the final CTA.
6. **One action.** "Start free trial" is the only orange button in every section. Secondary paths (enterprise, EdVisor, Boarderx) sit as quiet links under pricing.
7. **Every capability made clear.** All 19 products are grouped by job (Lead, Teach, Build, Run, Grow, Connect), each with a plain-English sentence, plus a role filter ("6 of 19 are for you on day one").
8. **People, not just software.** The three real coaching programs (Leadership Sprint, Founder Accelerator, Career Pivot) and the shortlist-of-three EdVisor matching.
9. **Objections answered.** An FAQ covers how this differs from other AI tools, what happens after the trial, district approval, team plans, which plan to pick and the app. A plain-words student data block is marked as a draft for counsel.
10. **Brand discipline.** EdXponential with a capital E and X, the black and orange palette from the logo and splash, the tagline "Learn. Lead. Transform." in the footer, and nothing invented.

## 5. To reach "million-dollar site" status, I need these from you

1. **Which codebase is live**: the Lovable site or this Base44 repo? The redesign has to be built into whichever one customers use.
2. **Real proof**: any pilot schools or paying members you can name (with permission), real testimonials with photos, and real usage numbers, even small honest ones.
3. **Founder story**: who built EdXponential, with photos and a two-line bio each. "Built by educators" needs faces.
4. **A 60–90 second product demo video**, or permission for me to script and storyboard one.
5. **What is actually built and live** among the 19 products, so the page can mark each one live, beta or coming soon.
6. **Real integrations**: which actually work today?
7. **An offer**: are you willing to give founding-member pricing (for example, a locked-in price for the first 500)? Urgency with a true deadline lifts conversion a lot.
8. **Refund policy**, plus the real Privacy and Terms (lawyer-drafted, or I can draft them for counsel to review).
9. **Compliance status**: FERPA DPA template? Student-privacy pledge? Any SOC 2 work under way?
10. **Analytics**: GA4, PostHog or similar, so we can A/B test the headline and measure trial starts.

## 6. Fix order

1. Today: take down /invest. Remove the fake partner logos, impossible stats, unverifiable testimonials and false compliance claims (live site and repo). Publish Privacy and Terms.
2. This week: ship the v2 homepage, kill the splash screen, fix the mobile sideways scroll, replace the og:image, and rename to EdXponential everywhere.
3. Next: close the RLS, checkout pricing, GitHub, admin-route and email findings, then add a CSP and frame-ancestors.
4. Then: add real proof, the demo video and a founding-member offer, and A/B test.
