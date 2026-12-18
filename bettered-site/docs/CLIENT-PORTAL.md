# BetterEd Client Portal (first feature: the playbook reader)

Branch `bettered-pages-donate-invest-partner-2026-12-18`. Not deployed. Not merged. **This `bettered-site` folder lives on the edxponential repo's branches and is not verified as the code behind the live betteredsolutions.org.** Confirm the live source before anything ships.

## What it is
- `/portal/` sign in, `/portal/forgot/`, `/portal/set-password/` (invitation and reset links land here), `/portal/library/` (the client's shelf), `/portal/read/?doc=<id>` (page-turning reader).
- Invitation only. No sign-up. Same Supabase project and Turnstile check as the School Health Index.
- Every portal page is `noindex`, `no-store`.
- Pages are pre-rendered images in the **private** `client-portal` bucket. The reader asks for links that expire in one hour; row-level security refuses any document not granted to that account. The original PDF downloads the same way.
- Reader: two-page spreads on wide screens (cover alone), single pages on phones; page-turn animation (off under reduced motion); arrow keys, Home/End, swipe, click, page jump, page grid, full screen, deep links (`#p=12`). Opens, pages and downloads are logged to `portal_views`.

## The playbook file (verified Dec 18)
Source: Drive folder "BetterEd Client Portal Files", `Dean_of_Students_Playbook_Middle_School_BWCCS2_Latest.pdf` (created Dec 17, 2026, 87 pages, Letter). Rendered locally with the publish script: 87 pages at 1275 x 1650, about 8.8 MB in all. All 87 of the PDF's own links are kept clickable in the reader, including the linked table of contents on pages 5 to 7 (tested: clicking an entry turns to that page).

## Switch it on (Candido's steps)
1. Supabase SQL editor: run `supabase/portal.sql` (after `schema.sql`).
2. Supabase > Authentication > URL configuration: add redirect URL `https://betteredsolutions.org/portal/set-password/`.
3. Publish the playbook (needs `pip install pillow pymupdf`, poppler, the PDF from Drive, and the Supabase service role key, which stays on your machine and never goes in the repo):
   `SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... python3 scripts/portal-publish.py Dean_of_Students_Playbook_Middle_School_BWCCS2_Latest.pdf --id bwccs2-dean-of-students-playbook --title "Dean of Students Playbook" --subtitle "Middle School" --client "Beginning with Children Charter School 2"`
4. Supabase > Authentication > Users > Invite user: Eloise's email. Then in the SQL editor: `select public.portal_grant('<her email>', 'bwccs2-dean-of-students-playbook');`
5. Vercel: `SHI_SUPABASE_URL`, `SHI_SUPABASE_KEY`, `SHI_TURNSTILE_SITE_KEY` (already listed for the School Health Index), then deploy with your Vercel sign-in.
The link for Eloise's email is then `https://betteredsolutions.org/portal/`. Do not use any Claude artifact link.
