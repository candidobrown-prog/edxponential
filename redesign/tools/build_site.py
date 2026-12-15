"""Build the static marketing site for edxponential.org (Cloudflare Pages).

Usage:  python3 redesign/tools/build_site.py      (from the repo root)
Output: site/   (deploy with:  npx wrangler pages deploy site --project-name edxponential)

The marketing site lives on the apex domain. The Lovable app (login, checkout,
dashboard, admin ...) moves to app.edxponential.org; site/_worker.js forwards
every app route there, keeping the query string.
"""
import base64, hashlib, json, pathlib, re, shutil

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "redesign"
OUT = ROOT / "site"
APP = "https://app.edxponential.org"

# Routes that belong to the Lovable app (taken from its route table, Dec 15, 2026).
APP_ROUTES = ["/login", "/signup", "/forgot-password", "/reset-password", "/verify-identity",
    "/dashboard", "/member", "/profile", "/profile-setup", "/onboarding", "/welcome-tour",
    "/pricing", "/checkout", "/billing", "/success", "/unsubscribe", "/feedback",
    "/coaching", "/cohorts", "/courses", "/communities", "/edvisors", "/edvisor-application",
    "/enterprise", "/request-access", "/contact", "/support", "/dealroom"]
APP_PREFIXES = ["/admin", "/auth", "/api", "/debug"]
GONE = {"/invest": "/"}  # never publish the investment page
LEGAL = {"/terms": "/legal/#terms", "/privacy": "/legal/#privacy", "/refunds": "/legal/#refunds"}


def relink(html):
    # Point links at our own paths; the worker forwards app routes.
    return html.replace("https://edxponential.org/", "/")


def script_hashes(html):
    out = []
    for body in re.findall(r"<script>(.*?)</script>", html, re.S):
        out.append("'sha256-" + base64.b64encode(hashlib.sha256(body.encode()).digest()).decode() + "'")
    return out


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "legal").mkdir(parents=True)
    (OUT / "demo").mkdir()
    (OUT / ".well-known").mkdir()

    pages = {
        "index.html": relink((SRC / "index.html").read_text()),
        "legal/index.html": relink((SRC / "legal/index.html").read_text()),
    }
    pages["404.html"] = """<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found | EdXponential</title><meta name="robots" content="noindex">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f1f3f5;color:#17212b;font:16px/1.6 Arial,sans-serif;text-align:center;padding:24px}b{font-size:28px}b i{font-style:normal;color:#f47721;display:inline-block;transform:skewX(-8deg);font-size:1.3em}a{display:inline-block;margin-top:18px;background:#f47721;color:#17212b;font-weight:700;padding:12px 20px;border-radius:10px;text-decoration:none}</style></head>
<body><main><b>Ed<i>X</i>ponential</b><h1>We couldn't find that page.</h1><p>It may have moved. Members can log in to the app.</p><a href="/">Go to the homepage</a> &nbsp; <a href="/login" style="background:#343a40;color:#fff">Log in</a></main></body></html>"""
    for name, html in pages.items():
        (OUT / name).write_text(html)

    for img in ("man.png", "woman.png"):
        shutil.copy(SRC / "demo" / img, OUT / "demo" / img)

    (OUT / "robots.txt").write_text("User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: https://edxponential.org/sitemap.xml\n")
    (OUT / "sitemap.xml").write_text("""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://edxponential.org/</loc></url>
  <url><loc>https://edxponential.org/legal/</loc></url>
</urlset>
""")
    (OUT / ".well-known/security.txt").write_text(
        "Contact: mailto:security@edxponential.org\nExpires: 2027-12-31T23:59:59Z\n"
        "Preferred-Languages: en\nCanonical: https://edxponential.org/.well-known/security.txt\n")

    hashes = sorted(set(h for html in pages.values() for h in script_hashes(html)))
    csp = "; ".join([
        "default-src 'none'",
        "script-src 'self' " + " ".join(hashes),
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self'",
        "media-src 'self'",
        "connect-src 'self'",
        "manifest-src 'self'",
        "form-action 'self' " + APP,
        "frame-ancestors 'none'",
        "base-uri 'none'",
        "object-src 'none'",
        "upgrade-insecure-requests",
    ])
    cfg = {"app": APP, "routes": APP_ROUTES, "prefixes": APP_PREFIXES, "gone": GONE, "legal": LEGAL, "csp": csp}
    worker = (SRC / "tools/worker.template.js").read_text().replace("__CONFIG__", json.dumps(cfg, indent=1))
    (OUT / "_worker.js").write_text(worker)
    print("built", OUT, "with", len(hashes), "script hashes")


if __name__ == "__main__":
    main()
