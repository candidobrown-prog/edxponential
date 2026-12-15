# EdXponential: project memory

Read this first in every session. The full source of truth is `redesign/EDXPONENTIAL-BRIEF.md`. Keep both files current when anything changes.

## Brand (non-negotiable)
- Spelling is **EdXponential**: capital E, capital X. Never "edXponential". URLs and domains stay lowercase.
- **Font: Arial throughout (owner decision, Dec 4, 2026)**, with a system sans-serif fallback. Bold for headlines, the wordmark and control labels; regular for body text, notes and tables. This replaces Outfit and Inter.
- Wordmark: "Ed" + an orange skewed X (#F47721, skewX(-8deg), 1.3em) + "ponential", in Arial Bold.
- **Palette (owner decision, Dec 4, 2026): the brand kit's "Product and demo" gray-and-orange palette, for BOTH the website and the product demo.** Graphite #343A40 (structure, dark bands, nav), Orange #F47721 (the only primary-action and follow-up colour), Canvas #F1F3F5 (page and panel background), White #FFFFFF (cards), Text #17212B, Muted #667085, Border #D9DEE5. Use dark text on orange fills where white fails contrast. **Do NOT use the kit's marketing palette** (Ink Navy, Harbor Blue, Signal Yellow, Paper, Mist, Slate): no blue or yellow. This replaces the earlier black #0B0B0C / orange #FF5A1F / grey #F4F4F5 values. **Applied Dec 4, 2026** to `index.html` (published) and `demo/demo.html` (video re-rendered).
- Tagline: "Learn. Lead. Transform." Hook: **"Twenty tabs. One X."** Assistant: **Eddy**, your AI chief of staff ("Eddy drafts. You decide."). **The man doodle character IS Eddy, the AI chief of staff in person** (confirmed Dec 4, 2026). Edith is his partner character. Story beat: "Eddy spots it. Edith moves it forward."
- Goal of the website: **convert visitors into paying buyers.** One primary CTA: "Start free trial" / "Claim founding pricing".

## Where things live
- **Hosting decision (owner, Dec 15, 2026): edxponential.org moves OFF Lovable to Cloudflare** (DNS + Pages; domain stays registered at GoDaddy). Marketing site = `site/` (built by `redesign/tools/build_site.py`, edge worker with CSP/HSTS and app-route forwarding) on Cloudflare Pages project `edxponential`. The Lovable app moves to **app.edxponential.org**. Email stays Google Workspace. Runbook: `redesign/hosting/MIGRATION.md`; DNS import: `redesign/hosting/edxponential.org.zone`. Needs from owner: Cloudflare account + API token, GoDaddy nameserver switch, Lovable domain change, Supabase URL config.
- **Current live site: edxponential.org, built on Lovable.** Project ID `189935c5-29ad-4f81-b965-e51fd18f61b7`. This project is NOT visible in the connected Lovable workspaces ("Candido's Lovable", "Marc-Yves' Lovable"). The owner must transfer it into "Candido's Lovable" or reconnect with the account that owns it. Then send `redesign/LOVABLE-BUILD-PROMPT.md` to it, with `redesign/index.html`, the demo MP4 and `redesign/legal/*.md` attached.
- **This repo (Base44 app) is NOT live.** Treat it as reference only. It is a public GitHub repo; recommend making it private.
- Working branch: `claude/awesome-knuth-fz2n5i`.

## Approved deliverables (in `redesign/`)
- `index.html`: the approved v2 homepage (hero tab-fold, role preview, Tab Tax ROI calculator, 19 products by job, coaching, Founding 500 pricing with countdown, FAQ, legal links), plus (Dec 4) a **3-path guided demo** (#demo, before pricing): Principal, Instructional coach, District leader, fictional data labelled sample, undo/reset, deep links #demo-principal / #demo-coach / #demo-district, ends in "Start your free trial" (district also links to a district pilot). Artifact: https://claude.ai/artifact/McV5uiwHwfS3eTnMEZprhF
- `legal/terms.md`, `legal/privacy.md`, `legal/refunds.md` (+ `legal/index.html`): client-ready drafts, effective Dec 3, 2026. Artifact: https://claude.ai/artifact/5EBZ3rFc3PaYc189NErfYY
- `demo/edxponential-demo-90s.mp4` (1080p, captions burned in, silent) and `demo/edxponential-demo-90s-vo.mp4` (with voices). Also `demo/demo.html` (frame-accurate source) and `demo/SCRIPT.md` (script, rebuild steps, ad cut-downs).
- **Demo characters: Eddy (the man) and Edith (the woman)** (`man.png`, `woman.png`), cut from the owner's doodle with the "strike" marks behind their heads removed. They take turns, one line each, with mouths synced to `amp.js`. Eddy says lines 1, 3, 5, 7 and 9; Edith says lines 2, 4, 6 and 8.
- **Voices (owner's decision, Dec 4, 2026):** Eddy = the owner's own recorded voice. Edith = the owner's voice converted to a natural woman's voice (ElevenLabs Voice Changer). The robotic Piper voices are placeholders only; the owner dislikes them, so never ship them. Upbeat, inspiring ElevenLabs Music plays underneath and drops while someone speaks.
- **Owner wants the characters fully animated** (moving arms, fluid, human-like), not just bouncing. That needs a rigged puppet. Recommended tool: Adobe Character Animator.
- **Recording sheet:** `demo/RECORDING-SHEET.md`. The owner reads all 9 lines in his normal voice, including Edith's; no pitch change, because Voice Changer converts them. Files are named `01_eddy` … `09_eddy`, with 2–3 takes per line. Pronunciation: "Ed-EX-po-nen-shul" and "Ed-vye-zers". Line 7 is the tightest on time (max 9 s). Next step when the files arrive: trim, clean, convert Edith's lines, run `vo/build_audio.py` to re-sync the mouths, add the music, render and send.
- **Rig art brief:** `demo/RIG-ART-PROMPT.md`. Hire a human illustrator (Fiverr or Upwork), not an AI image tool, for layered PSDs. Relaxed arms-down pose, each arm as upper arm + forearm + hand, overlapping joints, hidden parts drawn in full, Character Animator layer names, 14 mouth shapes, a hand-pose set, plus a Cartoon Animator 5 version. Full commercial rights to EdXponential.
- **Open blockers for the demo:** the ElevenLabs key is still rejected as invalid, which blocks Voice Changer and Music; the owner's voice recording; the layered rig art.
- `RED-TEAM-REVIEW.md`, `RED-TEAM-REVIEW-V2.md`: findings and fix order.
- `LOVABLE-BUILD-PROMPT.md`: the full build spec for the live site.

## Decisions the owner has made
- **The owner loves the approved v2 design (Dec 4, 2026).** Keep its structure. On Dec 4 it was re-coloured to the gray-and-orange palette and switched to Arial; Eddy now appears in the "Eddy drafts" section, and Eddy and Edith appear together in the final "Close the tabs" section, with the line "Eddy spots it. Edith moves it forward." Never use blue or yellow.
- **The BetterEd School Improvement methodology is NOT used** on the site (owner, Dec 4, 2026).
- All 19 products are **live**. Remove "waitlist" and "invite-only" everywhere.
- **No founder faces or bios** on the site.
- **Founding 500 offer (approved):** 40% off for life for the first 500 paid members or until **March 31, 2027 (11:59 PM ET)**, whichever comes first. Founding prices: Potentialx $17 (list $29), Prinxipals $59 ($99), Founderx Sphere $119 ($199), Executive Entourage $299 ($499). Includes a 30-day money-back guarantee on the first charge, the Founders' Circle (monthly live sessions), a founding badge and a roadmap vote. It does not stack with the 20% annual discount. It is lost on cancellation or a lapse of more than 30 days. Stripe coupon `FOUNDING40` (forever, max 500). Never show a seats-left number that doesn't come from the database.
- Standard terms: 7-day free trial on paid plans, cancel anytime, annual saves 20%, Eddy on every plan. EdVisors $129/mo (an advisor plan, not a leader tier). Boarderx by application. Enterprise by quote.
- Legal drafts are to be **client-ready without lawyer review for now**; the owner will revise later. **Confirmed by the owner (Dec 4, 2026): Delaware governing law and the AAA arbitration clause with a 30-day opt-out.** Still to create: the mailboxes support@ / privacy@ / legal@ / security@edxponential.org.
- Skip the Stripe webhook and paywall-bypass findings (the owner already knows about them).

- **"EdXpotential" prompt and brand kit (received Dec 4, 2026; in `redesign/reference/`):** reviewed, not adopted. The review is `redesign/EDXPOTENTIAL-PROMPT-REVIEW.md`. Owner confirmed: the spelling stays **EdXponential**, and **Founding 500 + free trial stay the primary conversion**. Never send that prompt to a builder as written. Adopt from it: the 3-path guided demo, "Eddy spots it. Edith moves it forward.", the district trust and pilot page as a secondary path, the claims register, and the motion and access rules. Colours resolved: the gray-and-orange product palette for the site and the demo, never the navy/blue/yellow marketing palette. Resolved Dec 4: Arial is the font; the man character is Eddy the AI; **EdXponential Plus and EdXponential Academy are real products** (spelled EdXponential, not EdXpotential); the eight laptop mockups are skipped for now. Still open: what Plus and Academy include (descriptions and pricing, if any). The BetterEd methodology is left out by owner decision.

## Never publish
- Fake partners or logos (KIPP, Harvard GSE and others).
- Unproven stats (50k+, 320M+ and others).
- Invented testimonials.
- SOC 2, PCI or "FERPA-compliant" badges without proof.
- The /invest page or any public investment checkout.
- Integration counts that aren't real.

Sample data must be labelled as sample.
