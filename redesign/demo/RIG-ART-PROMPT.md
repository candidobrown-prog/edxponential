# Prompt: layered, rig-ready art for Eddy and Edith

Send this brief to an illustrator (on Fiverr or Upwork, search "Adobe Character Animator puppet" or "Cartoon Animator PSD character"). Attach the original doodle (`man.png` and `woman.png` in this folder) as the style reference.

**Why a person and not an AI image tool:** image generators produce flat pictures. They can't produce a layered PSD, they can't draw the parts hidden behind the crossed arms, and they don't keep the two characters consistent across 40+ separate pieces. Use an AI tool only for quick concept sketches of new poses.

---

## THE BRIEF (copy everything below this line)

**Project:** Turn two existing doodle characters into rig-ready puppets for **Adobe Character Animator** (primary) and **Reallusion Cartoon Animator 5** (secondary). The puppets will talk with lip sync, blink, gesture with both arms, and move their heads and bodies smoothly in a 90-second product video for EdXponential, an education-leadership platform.

**Characters (match the attached reference exactly):**
- **Eddy (man):** short curly black hair, trimmed full beard and moustache, big friendly open smile, small ears. Orange (#FF7A1A to #FF5A1F) short-sleeved button-up shirt with collar and "EdX" printed on the left chest. Black belt with a white rectangular buckle, black trousers, white sneakers with black laces.
- **Edith (woman):** long straight black hair past the shoulders, small round stud earrings, big friendly open smile. Same orange short-sleeved button-up shirt with "EdX" on the left chest, black belt with a white buckle, black high-waisted trousers, white sneakers.

**Style lock (must match the reference):**
- Bold, hand-drawn black outlines, about 6–8 px at final size, with a slightly uneven, marker-like line.
- Flat fills only: white skin areas, orange shirt, black trousers and hair. No gradients, no shading, no texture.
- A clean white sticker border (about 12 px) around the whole silhouette is applied in software later, so **don't** draw it on the parts.
- **Do not include** the little "strike" or "action" marks around the heads.

**Pose for rigging (new, not the reference pose):**
- Standing front-facing, relaxed A-pose: arms hanging down and slightly away from the body (about 15–20° out), palms facing the thighs, feet shoulder-width apart, weight even.
- The crossed arms (Eddy) and hand-on-hip (Edith) from the reference become **alternate arm poses** (see "Extra poses").

**Delivery format:**
- One layered **.PSD per character** (Photoshop format, RGB, transparent background, 300 dpi), about **3000 px tall** for the full body. Optionally also an .AI file with the same layer structure.
- Every part is on its own layer, **fully drawn including the parts normally hidden**: the torso behind the arms, the full neck under the head, the shoulder ends under the sleeves, and the hip area under the forearms.
- Joints **overlap by 15–20%** with rounded ends (shoulder, elbow, wrist, hip, knee, neck), so nothing gaps when a part rotates.
- Exact layer names and nesting as below. Names are case-sensitive, and "+" in front of a name is required by Character Animator.

**Layer structure (Adobe Character Animator):**
```
Eddy                         (top group; the puppet. "Edith" for the woman)
├─ +Head
│  ├─ +Left Eyebrow
│  ├─ +Right Eyebrow
│  ├─ Left Eye
│  │  ├─ Left Pupil
│  │  ├─ Left Blink          (closed-eye line)
│  │  └─ Left Eyeball        (white of eye)
│  ├─ Right Eye              (same 3 layers: Right Pupil, Right Blink, Right Eyeball)
│  ├─ Nose
│  ├─ Mouth                  (one layer per mouth shape; see the list below)
│  ├─ Beard                  (Eddy only, drawn so the mouth shapes fit inside it)
│  ├─ Hair Front
│  ├─ Ears                   (Edith: Earrings as a separate layer)
│  ├─ Face                   (head shape and skin)
│  └─ Hair Back              (Edith: long hair behind the shoulders, separate so it can sway)
├─ Neck
├─ +Left Arm                 (character's left = viewer's right)
│  ├─ Left Hand              (group with all hand poses below)
│  ├─ Left Forearm
│  ├─ Left Sleeve            (short sleeve, sits over the upper arm)
│  └─ Left Upper Arm
├─ +Right Arm                (same structure)
├─ Torso                     (shirt with collar, buttons and "EdX"; complete, no arms)
├─ Belt
├─ +Left Leg                 (Left Thigh, Left Shin, Left Shoe)
└─ +Right Leg                (Right Thigh, Right Shin, Right Shoe)
```

**Mouth shapes (14 layers inside "Mouth", all the same width and anchor point, matching the reference's open-smile style):**
Neutral, Smile, Surprised, Ah, D, Ee, F, L, M, Oh, R, S, Uh, W-Oo.
- Neutral and Smile are closed and friendly. The reference's big open smile is "Smile, open", provided as **Ah**.
- Open shapes show a dark mouth interior (#3B0D0D) with a simple tongue and teeth line.
- On Eddy, every mouth shape must sit inside the beard opening without covering the beard.

**Hand poses (layers inside each "Hand" group, both hands):**
Relaxed, Open palm (wave), Point (index finger), Thumbs up, Fist, Hand on hip, Holding phone or tablet (optional).

**Extra poses (separate groups, so they can be swapped in with triggers):**
- Eddy: **Arms Crossed** (the reference pose, as one group covering both arms).
- Edith: **Hand on Hip** (the reference pose, right arm).
- Both: **Wave** (raised forearm, open palm) and **Present** (open palm gesturing to the side, as if showing a screen).

**Expressions (eyebrow and eye layers):**
Happy (default), Excited (raised brows), Thinking (one brow raised, eyes looking up and to the side), Confident (slight brow lower, half-smile).

**Cartoon Animator 5 version (second file per character):**
- Use Cartoon Animator's own PSD character template (in the app: Create → Character → PSD template, front view) and rename or re-slot the same parts to its template names: head, neck, body, hip, upper arm, lower arm, hand, thigh, shin and foot for left and right.
- Mouth and eye sprites follow the template's sprite slots. The 14 mouth shapes above map onto its lip-sync set.

**Quality checklist before delivery:**
1. Open the PSD in Character Animator and confirm the puppet loads, blinks, lip-syncs to a test recording, and both arms can be dragged without gaps at the shoulders, elbows or wrists.
2. Confirm the hair and earrings don't detach when the head turns ±15°.
3. Confirm the outline weight and colours match the reference at 100% zoom.
4. Deliver: `Eddy.psd`, `Edith.psd`, `Eddy_CTA.psd`, `Edith_CTA.psd`, and a short screen recording of both puppets moving.

**Rights:** a full commercial-use and copyright transfer to EdXponential for the artwork and all layers, usable in ads, on the website and in the product.
