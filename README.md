# edxrai.com: EdXrAI (X-Ray) landing page and demo

Static site, no build step, no runtime dependencies, no network calls, no stored data.
- `/` landing page. `/demo/` the principal journey on a fictional school (Cedar Hollow K-8) with synthetic data.
- BetterEd brand (EdXrAI is a BetterEd product): Navy, Harbor, Signal gold, Paper, Slate, Mist, Pulse; Source Serif 4 and Work Sans (OFL, self-hosted).
- Honest status labels throughout: demo, concept, planned, not held. Nothing claims live functionality, real schools, results or certifications.

## Going live on edxrai.com (Candido's steps)
1. Vercel: Add New Project, import this repo, set Root Directory to the repo root of this branch (`edxrai-demo-2026-12-18`), Framework Preset "Other", no build command. Deploy (Vercel sign-in with your authenticator).
2. Vercel project > Settings > Domains: add `edxrai.com` and `www.edxrai.com`.
3. Cloudflare DNS for edxrai.com: add the records Vercel shows (usually `A @ 76.76.21.21` and `CNAME www cname.vercel-dns.com`), proxy status **DNS only** (gray cloud) so Vercel can issue the certificate.
4. Wait for Vercel to show the domain as Valid, then open https://edxrai.com/demo/.
