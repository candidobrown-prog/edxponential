# Review: "EdXpotential" master website prompt and brand kit

Reviewed Dec 4, 2026. Source files are in `redesign/reference/`.

## Verdict
**Do not send this prompt to Lovable, or to any builder, as written.** It would:
- rename the brand,
- replace the black-and-orange look,
- remove pricing and the Founding 500 offer,
- invent two products.

It also contains the best ideas we haven't built yet: a hands-on guided demo, the "Eddy spots it, Edith moves it forward" story, a trust page for district buyers, and a claims register. Keep those and fix the rest.

Owner decisions for this review: **the spelling stays EdXponential**, and **Founding 500 plus the free trial stay the primary conversion**. The colour choice is still open (see question 1).

## Blocking conflicts (must change before any build)

| # | What the prompt says | What's locked | Fix |
|---|---|---|---|
| 1 | "EdXpotential" 13 times, including "update **every** public-facing wordmark, title, metadata, alt text, footer and share card to EdXpotential". | **EdXponential** (edxponential.org). | Replace every instance. The kit even contradicts itself: its own dashboard image says "EdXponential". A builder following this line literally would rename the live site. |
| 2 | Primary actions are "Try the demo" and "Talk about a pilot". "Enable a purchasing action only when an approved offer, pricing, billing and fulfillment are ready." | The goal is paying buyers. The Founding 500 offer is **approved**, Stripe coupon `FOUNDING40`, 7-day trial. | Primary: "Start free trial" / "Claim founding pricing". Make "Try the demo" the supporting step before the trial. Make "Talk about a district pilot" the secondary path for schools and districts only. Keep the pricing section. |
| 3 | Ink Navy, Harbor Blue, Signal Yellow, Arial. The hero mockup has a **blue** primary button and a yellow underline. | Black #0B0B0C, orange #FF5A1F as the **only** primary-action colour, Outfit + Inter. "No blue or yellow" (Dec 4). | **Resolved:** use the kit's gray-and-orange "Product and demo" palette on both the site and the demo, and never the navy, blue and yellow marketing palette. |
| 4 | Products: 8 "areas" plus **"EdXpotential Plus"** and **"EdXpotential Academy"**. | 19 live products by job (Lead, Teach, Build, Run, Grow, Connect), all live. | Plus and Academy don't exist in any brief or app. Drop them or confirm them. Map the 8 areas onto the real 19 products (table below). |
| 5 | The audience is school and district teams only (principals, superintendents, coaches, teachers, operations, procurement). | Also founders, EdVisors, board members, coaches buying for themselves, and executives, each with their own paid tier. | Keep district roles as one path. Add founders, EdVisors and Boarderx back, or the Founderx Sphere, EdVisors and Boarderx tiers lose their audience. |

## Problems to fix (high)
6. **The name "Eddy" is used twice.** In the prompt, Eddy is a man character. On the site, Eddy is the AI chief of staff. Visitors will see a person called Eddy next to "Eddy drafts. You decide." Decide one of:
   - (a) the man character *is* Eddy the AI, personified (simplest, and it fits "Eddy spots it"), or
   - (b) rename the AI or the character.
7. **The kit artwork still shows the "strike" marks around their heads.** The owner asked for these to be removed. Use the cleaned `demo/man.png` and `demo/woman.png`.
8. **"Original graphite linework"** contradicts the bold black marker style of the actual doodles. Say "bold black marker linework, flat fills" instead.
9. **Missing assets the prompt depends on:** "eight laptop mockups", "the original approved logo asset", "verified product screenshots", and "the approved BetterEd School Improvement Strategist methodology". None of these are in the repo. Either supply them, or have the prompt fall back to clearly labelled sample screens and skip section 7 until the methodology is supplied.
10. **"Take inspiration from AIMING."** A builder may copy that site's look. Keep the reference for the idea of character-led storytelling only, and say so plainly.
11. **The prompt never mentions** the Tab Tax calculator, the coaching programs, EdVisors, the FAQ, the legal pages (/privacy, /terms, /refunds), the 90-second demo video, or the "never publish" list. A rebuild from this prompt alone would lose all of them.

## What's strong (adopt into v2)
- **A guided demo with three role paths**, using fictional data, a reset button and no login:
  1. Principal: a Grade 6 attendance dip, then assign a follow-up, then see the owner, due date and status.
  2. Coach: observation evidence, then a coaching next step, then the follow-up schedule, with a human review point.
  3. District leader: compare three schools, open the definition and context, then flag an item.

  This is the strongest buying step the site lacks. Put it right before pricing: "Try it, then start your trial."
- **The story beat** "Eddy spots it. Edith moves it forward." It matches our characters (Eddy = man, Edith = woman) and the demo video. Use it for section transitions and the final reunion.
- **Copy worth keeping:**
  - "The work is hard enough. Finding it shouldn't be."
  - "Who's following up with that family?"
  - "See it. Assign it. Check back."
  - "Try a real school workflow."
- **A trust and pilot page for district buyers:** who can see what, setup requirements, support, and how success is measured. Make it a second path that sits alongside the trial, not a replacement for it.
- **A claims register** recording the source, owner and status of every public claim. This fits our "never publish unproven claims" rule.
- **Motion and access rules:** load the hero as a still first, a pause control for animation, reduced-motion support, audio only when the visitor chooses it, captions and a transcript, WCAG 2.2 AA, mobile Lighthouse ≥ 90.
- **Analytics** by role and device, with no student data or personal details in the tracking.

## Mapping the prompt's 8 areas onto the real products

| Prompt area | EdXponential products |
|---|---|
| Teach & assess | ClassifiedX, GraiedX, EdXportante, PerSpEdxtives |
| Support students | Xschores, TutorX, PerSpEdxtives |
| Lead & develop staff | Leadership OS, coaching programs, EdVisors |
| Run school operations | OperationX, OneJob |
| Stay organized | Eddy, GoaledXschool |
| Work with families | Leadership OS (family comms), Eddy drafts |
| *"Plus"* (not real) | Use **Build**: FounderX, BoardX, Deal Room |
| *"Academy"* (not real) | Use **Grow**: TubedX, EducartX, Communities |
| (missing) | Daida Baixed (data command center) for the district path |

## Recommendation
1. Keep the approved v2 page as the base.
2. Add from this prompt:
   - the 3-path guided demo, between the platform and pricing sections,
   - Eddy and Edith in the hero and the closing section, plus the "spots it / moves it forward" transitions,
   - a district trust and pilot page as a secondary path,
   - the claims register,
   - the motion, accessibility and analytics rules.
3. Write a corrected master prompt with EdXponential spelling, the Founding 500 offer as the primary conversion, the real product map, the cleaned character art and the "never publish" list. Then fold it into `LOVABLE-BUILD-PROMPT.md`.

## Questions for the owner
1. ~~Colours~~ **Resolved (Dec 4):** the website and the demo both use the kit's gray-and-orange "Product and demo" palette (Graphite #343A40, Orange #F47721, Canvas #F1F3F5, White, Text #17212B, Muted #667085, Border #D9DEE5). The navy, blue and yellow marketing palette is not used.
2. ~~Eddy's name~~ **Resolved:** the man character is Eddy, the AI chief of staff in person.
3. ~~Plus and Academy~~ **Resolved:** real products, named EdXponential Plus and EdXponential Academy. Their descriptions are still needed.
4. **The BetterEd School Improvement methodology** is still needed. The eight laptop mockups are skipped for now.
5. **Font resolved:** Arial throughout.
