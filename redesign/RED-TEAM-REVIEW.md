# edXponential red-team review (2026-12-03)

Scope: the live homepage and the /invest page at https://edxponential.org, which is served by a Lovable-built site, and the Base44 app in this repository. **The production site and this repo are different codebases.** Decide which one is canonical. Fixes made here will not reach edxponential.org.

## Verdict

As it stands, the site would not get past a superintendent's procurement office, a charter authorizer, a journalist or a state securities regulator. The product idea is good, but the presentation lacks credibility, and the code behind it is unsafe for student data.

---

## Part 1: Legal and reputational exposure (fix this week)

**1. Investment money is taken by card through a public web form.** The /invest page offers ten tiers, from "$100 to $100B". It promises "cap-table allocation in the next priced round" and sends visitors to Stripe checkout. The "not an offer to sell securities" line does not undo that: the page is general solicitation of an unregistered offering to unverified, non-accredited members of the public. A $10B "Sovereign" tier is not credible, and it invites ridicule. **Take /invest down now** and replace it with "Investor inquiries: contact us". Talk to securities counsel before accepting any more money, and review any payments already received.

**2. Real institutions are implied as partners.** The homepage lists KIPP, Uncommon, Success, IDEA, BASIS, Great Hearts, Noble, YES Prep, DSST, Summit, Green Dot, Rocketship, Aspire, BPS, CPS, DCPS and MCPS as "Partner School" or "Community Member". It lists Harvard GSE, Johns Hopkins, Stanford GSE, Penn GSE, Relay, TFA, NAPCS, Bank Street and Khan as "Leadership Network". Unless each of these has given written permission, this is false endorsement. One email from a general counsel to a funder could end a fundraise. **Remove all of them** unless signed agreements exist.

**3. The metrics are not credible.** "50k+ educators in network", "320M+ AI workflows run", "500+ schools & districts" and "98.7% real-time personalization" sit next to "Join the waitlist", "Invite-only" and app-store badges that say "Joining soon". A product that is still on a waitlist has not run 320M workflows. Any diligent reader notices the contradiction in seconds, and after that they doubt everything else on the page. **Remove every number you cannot prove.**

**4. The testimonials look invented.** "Dr. Marisol Reyes", "James Okafor" and "Aisha Bennett" have no photos, links or school names. James Okafor also appears as an EdVisor ("Founder Coach") and in a testimonial as a "Principal, K-8 Charter". That reuse suggests placeholder content. The FTC's 2024 rule bans fake reviews and testimonials. **Use real, attributable quotes or none.**

**5. The security claims are not true of the code.** The site claims "Enterprise-level security", "End-to-end encryption", "Fraud detection" and "AI moderation". In this repo, PaymentsDashboard claims "PCI-DSS Level 1" and "Two-Factor Admin Auth: Active", but neither exists. Meanwhile student, payroll and payout records are open to any logged-in user (Part 2). Making security claims while running open RLS is the worst position to be in after a breach.

**6. FERPA, COPPA and student privacy are never mentioned.** The product targets K-12 schools, SPED/IEP management, grades and parents. The homepage does not mention FERPA, COPPA, state student-privacy laws (such as SOPIPA or NY Ed Law 2-d) or a DPA. Districts will not sign without these.

**7. "71+ native integrations" and "103+ tools" are listed with third-party logos.** If these integrations do not exist, this is the same problem as item 3, with trademark risk added.

## Part 2: Security (from the code in this repo, verified)

| # | Severity | Finding | Evidence | Fix |
|---|---|---|---|---|
| C1 | Critical | Sensitive entities have **no RLS**: student records (GraiedxStudent, GraiedxGrade, XscoresStudent, which holds discipline, GPA and parent contact), OpxEmployee (salary, background checks), OpxPayroll, OpxIncident (police reports), Transaction, PayoutConfig, PaiyAccount, BoardMember (race and gender). Any signed-in user can dump or edit them with `base44.entities.X.list()` from devtools. | `base44/entities/*.jsonc` (no `rls` key) | School- or owner-scoped RLS on each. Payroll, payouts and transactions admin-only. |
| C2 | Critical | The SPED/IEP entities (SpedStudent, SpedIEP, SpedGoal, SpedService, SpedMeeting) are used by the client but are not defined in the repo, so their access rules cannot be checked here. They are probably open. | `src/pages/perspedxtives/*`, `CEOCommandCenter.jsx:98` | Check them in the Base44 dashboard **today**. IEP data is among the most sensitive data a school holds. |
| C3 | Critical | **The Stripe webhook accepts forged events.** The signature is only checked when a `stripe-signature` header is present. Without the header, the raw body is trusted. Anyone can mark payments complete, activate subscriptions on any account, or trigger branded emails to any address. | `base44/functions/stripeWebhook/entry.ts:13-17` | Always require and verify the signature, and reject the request if it is missing. |
| C4 | Critical | **The paywall can be bypassed by visiting a URL.** `/checkout/success` sets `dashboard_unlocked: true` on the user from the client. | `src/pages/onboarding/CheckoutSuccess.jsx:15` | Only the verified webhook should set billing fields. Block them in `updateMe`. |
| H1 | High | Checkout price tampering. The client supplies `price_id`, or `amount`, and can override metadata such as `user_email` and `product_type`. | `base44/functions/createCheckout/entry.ts:27-46,79` | Resolve prices on the server only. |
| H2 | High | Any logged-in user can list the owner's GitHub repos, private ones included, and their PRs through the owner's connector token. | `base44/functions/getActivePullRequests/entry.ts:6-11` | Admin-only. |
| H3 | High | `/admin/*`, `/ceo-command`, `/operationx/*` (payroll and HR) and `/github-prs` have no role guard. `ProtectedRoute` exists but is never used. | `src/App.jsx` | Enforce roles on the server (RLS) and add a route guard. |
| H4 | High | `computeMatchScores` uses the service role to read private and draft deals and writes their details into a MatchScore the attacker can read. | `base44/functions/computeMatchScores/entry.ts:127-133` | Scope it to the caller, or make it admin-only. |
| M1 | Medium | `sendSessionReminders` has no auth check. User fields are inserted into HTML email unescaped, so it can send phishing emails from your domain. | `sendSessionReminders/entry.ts:3-14,46-53` | Auth, escaping, rate limit. |
| M2 | Medium | `computePitchReadiness` lets any user overwrite another founder's deal score. | `computePitchReadiness/entry.ts:53-64` | Ownership check. |
| M3 | Medium | JobSeekerProfile, EdVisorReview and `verified_only` EdVestor records can be read by everyone. | entity RLS | Tighten. |
| L1 | Low | `dangerouslySetInnerHTML` renders LLM output. | `src/pages/whalledoh/WhalleDohAI.jsx:34-36` | Use ReactMarkdown. |
| L2 | Low | WhalleDoh asks the LLM for "realistic fictional educator profiles" and marks them `verified`, then presents them as search results. | `WhalleDohAI.jsx:77-90` | Remove, or label clearly as AI-generated. |

No hardcoded secrets were found.

**Fix order: C3 → C1/C2 → C4 → H1 → H2 → H3.**

## Part 3: Product and messaging

- **The value is unclear.** The H1 ("The people and platform we've been waiting for — finally") does not say what the product is. The subhead is 60 words long and names nine roles. A principal reading for five seconds cannot tell what they would do on Monday.
- **The page does everything, so it promises nothing specific.** It lists 9 suites, 103 tools, 71 integrations, 16 member types, 6 paid tiers, 4 app variants, a fund and a board program. Each extra promise makes the others less believable. Lead with 3–4 pillars and move the rest to the roadmap.
- **Calls to action compete.** The hero has "Join the waitlist", "Become edXponential", "Become an EdVisor", "Invest" and "Explore", and the next section adds six more links. Pick one primary CTA.
- **Status contradicts itself.** The page says "Live now — start free", then "Join the waitlist", then "Invite-only", and shows download buttons for apps that are "Joining soon".
- **Brand names hurt comprehension.** Prinxipals, Potentialx, Founderx Sphere, Boarderx, EducartX, XSchool Box, Integrationx and "Edvrything" all have to be decoded. Use plain role names first and keep the brand names secondary.
- **The page is long and repeats itself.** "World's first all-inclusive…" appears three times, and the ecosystem section appears twice.
- **Pricing problems.** The EdVisors tier ($129) says "Everything in Prinxipals" but sits between Prinxipals and Founderx. Founderx says "Everything in Prinxipals" and skips EdVisors.
- **SEO and sharing.** The og:image points to a `lovable.app` preview screenshot. The meta description repeats "world's first".

## What the redesign changes (`redesign/index.html`)

- An H1 that says what the product is: "Run your school from one place, with an AI chief of staff."
- One primary CTA throughout: "Join the founding cohort". Status is stated honestly (web beta; mobile apps in development).
- No invented numbers, no third-party logos, no testimonials. The product mock-up is labelled as a sample.
- An interactive role preview (Principal, Coach, Founder, Superintendent). It keeps the best idea from the current site.
- Nine suites reduced to four pillars (Coach, Run, Build, Connect), with the rest on a roadmap line.
- Pricing cut to four tiers, with the application-only programs below. Plain role labels sit next to the brand names.
- A student-data section on FERPA/COPPA, no data selling and no AI training. **These are marked as draft commitments to confirm with counsel before launch.**
- "Human decides, Eddy drafts" stated as a policy.
- /invest removed from the landing page. "Investor relations" is a quiet footer link.
