#!/usr/bin/env python3
"""Publish a PDF to the BetterEd client portal.

Renders every page to WebP (1275 px wide, about 150 dpi for Letter), uploads the pages and the original
PDF to the private `client-portal` bucket, and creates or updates the portal_documents row.

  SUPABASE_URL=https://xxxx.supabase.co SUPABASE_SERVICE_ROLE_KEY=... \
  python3 scripts/portal-publish.py FILE.pdf --id bwccs2-dean-of-students-playbook \
      --title "Dean of Students Playbook" --subtitle "Middle School" \
      --client "Beginning with Children Charter School 2" [--draft] [--local OUTDIR]

--local renders to OUTDIR only (no upload) so the pages can be checked first.
Needs: poppler-utils (pdftoppm, pdfinfo) and Pillow. The service role key never goes in the repo.
"""
import argparse, json, os, re, subprocess, sys, tempfile, time, urllib.request
from pathlib import Path
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('pdf'); ap.add_argument('--id', required=True); ap.add_argument('--title', required=True)
ap.add_argument('--subtitle', default=''); ap.add_argument('--client', required=True)
ap.add_argument('--draft', action='store_true'); ap.add_argument('--local'); ap.add_argument('--width', type=int, default=1275)
a = ap.parse_args()
if not re.fullmatch(r'[a-z0-9][a-z0-9-]{2,80}', a.id): sys.exit('id must be lowercase letters, digits and hyphens')
pdf = Path(a.pdf)
info = subprocess.run(['pdfinfo', str(pdf)], capture_output=True, text=True, check=True).stdout
pages = int(re.search(r'Pages:\s+(\d+)', info).group(1))
print(f'{pdf.name}: {pages} pages')

out = Path(a.local) if a.local else Path(tempfile.mkdtemp())
(out / 'pages').mkdir(parents=True, exist_ok=True)
subprocess.run(['pdftoppm', '-png', '-scale-to-x', str(a.width), '-scale-to-y', '-1', str(pdf), str(out / 'raw')], check=True)
raws = sorted(out.glob('raw-*.png'), key=lambda p: int(p.stem.split('-')[-1]))
assert len(raws) == pages, f'rendered {len(raws)} of {pages}'
w = h = 0
for i, r in enumerate(raws, 1):
    im = Image.open(r).convert('RGB'); w, h = im.size
    im.save(out / 'pages' / f'p{i:03}.webp', 'WEBP', quality=86, method=4); r.unlink()
print(f'rendered {pages} pages at {w}x{h}')
if a.local: sys.exit(0)

URL = os.environ['SUPABASE_URL'].rstrip('/'); KEY = os.environ['SUPABASE_SERVICE_ROLE_KEY']
def req(method, path, body=None, ctype='application/json', extra=None):
    headers = {'Authorization': f'Bearer {KEY}', 'apikey': KEY, 'Content-Type': ctype, **(extra or {})}
    r = urllib.request.Request(URL + path, data=body, method=method, headers=headers)
    with urllib.request.urlopen(r) as resp: return resp.read()
def upload(local, remote, ctype):
    req('POST', f'/storage/v1/object/client-portal/{remote}', local.read_bytes(), ctype, {'x-upsert': 'true', 'cache-control': '3600'})
for i in range(1, pages + 1):
    upload(out / 'pages' / f'p{i:03}.webp', f'{a.id}/pages/p{i:03}.webp', 'image/webp')
    print(f'\rupload {i}/{pages}', end='', flush=True)
upload(pdf, f'{a.id}/{pdf.name}', 'application/pdf'); print('\nuploaded pages and PDF')
row = dict(id=a.id, title=a.title, subtitle=a.subtitle or None, client_name=a.client, page_count=pages, page_width=w, page_height=h,
           pdf_file=pdf.name, published=not a.draft, version=str(int(time.time())))
req('POST', '/rest/v1/portal_documents?on_conflict=id', json.dumps(row).encode(), extra={'Prefer': 'resolution=merge-duplicates'})
print('document row saved:', a.id, '(published)' if not a.draft else '(draft)')
