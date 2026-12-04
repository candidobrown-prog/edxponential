# EdXponential: 90-second demo script

Format: 1920×1080, 30 fps, 90 s. Captions are burned in, so the video works muted (autoplay on the homepage, LinkedIn, Instagram, X). Record the voiceover to these timings and lay it over `edxponential-demo-90s.mp4`. Use a warm, confident delivery with a slight smile, at about 150 words per minute.

Rebuild the video from `demo.html`, which is frame-accurate and renders through `window.render(t)`, using the render steps at the bottom of this file.

| Time | Scene | On screen | Voiceover |
|---|---|---|---|
| 0:00–0:08 | **Tab chaos** | "Sunday, 9:47 PM". Twelve tabs pile up (Gradebook, Payroll portal, Board packet final_v7, Inbox (214)…). Alert toasts stack up: compliance due, timesheets missing, board packet incomplete, 47 unread. | "It's Sunday night. Twenty tabs open, and none of them talk to each other." |
| 0:08–0:15 | **One X** | The tabs fold away. A giant orange X slams in, then the wordmark EdXponential and "Twenty tabs. One X." | "Meet EdXponential. Twenty tabs. One X." |
| 0:15–0:27 | **Builds around you** | "What do you lead?" Principal is selected. The workspace assembles: Lena's Today view, KPIs, schedule, and Eddy's first nudge. | "Tell Eddy what you lead, and your workspace builds itself around your job: today, this week, what's due." |
| 0:27–0:40 | **Eddy drafts** | The user asks for Thursday's family newsletter. Eddy types a full draft. The cursor clicks "Approve and send". Toast: "Sent to families. 9 minutes, not an evening." | "Eddy, your AI chief of staff, drafts the busywork. You review. You approve. Nothing goes out without you." |
| 0:40–0:52 | **Coaching and compliance** | Five teachers' coaching-cycle bars fill. Follow-ups drop onto the week's calendar. Compliance alert: "Fire drill log due in 3 days, reminder set." | "Coaching cycles schedule their own follow-ups, and compliance dates surface before they're due." |
| 0:52–1:02 | **Founders** | The charter application checklist ticks through 8 sections. The five-year enrollment pro forma draws at 96% retention, then Eddy's dashed stress test at 88%. | "Founders build the application, the pro forma and the board, with Eddy stress-testing every number." |
| 1:02–1:12 | **Everything** | Nineteen product tiles pop in by job: Lead, Teach, Build, Run, Grow, Connect. | "Operations, hiring, special ed, grading, curriculum, tutoring, video, even your own store. Nineteen products. One login." |
| 1:12–1:20 | **People** | Orange field. Three EdVisor shortlist cards with fit scores. "Book a free intro call" pulses. | "And when software isn't enough, get matched with three vetted EdVisors. The intro call is free." |
| 1:20–1:30 | **Offer** | "The Founding 500. 40% off for life." 7 days free, a 30-day money-back guarantee, ends March 31, 2027. Founding prices $17 / $59 / $119 / $299. "Close the tabs. edxponential.org" | "Join the Founding 500: forty percent off for life, with a thirty-day money-back guarantee. Close the tabs. EdXponential." |

**Word count:** about 160, which fits 90 seconds with breathing room.

**Compliance notes:** all people, schools and numbers in the video are sample data, and a "Sample data for illustration" label shows throughout the product scenes. The EdVisor cards are illustrative profiles. Swap in real EdVisors, with their permission, before running the video as paid advertising.

## Talking doodles and voices (Dec 4, 2026)
- Two doodle characters take turns, one per line, and only the speaker is on screen. The man (`man.png`) says lines 1, 3, 5, 7 and 9, and the woman (`woman.png`) says lines 2, 4, 6 and 8. Their mouths open and close with the voice track, using `amp.js`.
- Chosen voices: **ElevenLabs Adam** for him and **Rachel** for her, with ElevenLabs Music as an upbeat, inspiring bed that drops when someone speaks. These are waiting on a working ElevenLabs API key.
- `edxponential-demo-90s-vo.mp4` currently uses **placeholder** Piper voices: ryan for him and lessac for her.
- To rebuild with new voices: put each speaker's clips in a folder as `l0.wav`–`l8.wav`, run `python3 vo/build_audio.py <man_dir> <woman_dir> voices.wav` (this rewrites `amp.js`), re-render the frames, then mux `voices.wav`. Line timing lives in `vo/lines.py`.
- The silent `edxponential-demo-90s.mp4` stays as the autoplay version.

## Cut-downs for ads
- **15 s:** 0:00–0:08 (chaos) + 0:08–0:12 (X) + 1:24–1:30 (offer).
- **30 s:** chaos, X, Eddy drafts (0:27–0:38), offer.
- **6 s bumper:** X slam + "40% off for life. edxponential.org".

## Render steps
```bash
node render.js   # screenshots window.render(i/30) for i = 0..2699
ffmpeg -framerate 30 -i frames/f%05d.jpg -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart edxponential-demo-90s.mp4
```
