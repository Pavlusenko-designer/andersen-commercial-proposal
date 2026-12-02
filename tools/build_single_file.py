#!/usr/bin/env python3
"""Bundle pitch/skyborn into ONE self-contained HTML file (CSS, JS, fonts and images inlined).

Usage:  python3 tools/build_single_file.py [output.html]
Default output: dist/Skyborn Renewables - Pitch Presentation - Andersen.html
"""
import base64, json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'pitch', 'skyborn')
ROOT = os.path.normpath(ROOT)
MIME = {'.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml',
        '.webp': 'image/webp', '.ttf': 'font/ttf'}

def uri(path):
    ext = os.path.splitext(path)[1].lower()
    with open(os.path.join(ROOT, path), 'rb') as f:
        return 'data:%s;base64,%s' % (MIME[ext], base64.b64encode(f.read()).decode())

def read(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()

html = read('index.html')
css = read('css/styles.css')
css = re.sub(r'url\(\.\./(assets/[^)]+)\)', lambda m: 'url(%s)' % uri(m.group(1)), css)
js = read('js/app.js')
html = html.replace('<link rel="stylesheet" href="css/styles.css">', '<style>\n%s\n</style>' % css)
html = html.replace('<script src="js/app.js"></script>', '<script>\n%s\n</script>' % js)
# Images are stored once in a JSON map (the same background is used on every slide)
# and attached to <img data-asset="..."> by a tiny loader, which keeps the file small.
used = {}
def to_asset(m):
    used[m.group(2)] = uri(m.group(2))
    return '%sdata-asset="%s"%s' % (m.group(1), m.group(2), m.group(3))
html = re.sub(r'(<img\b[^>]*?)\bsrc="(assets/[^"]+)"([^>]*>)', to_asset, html)
loader = ("const assets = JSON.parse(document.getElementById('embedded-assets').textContent);\n"
          "document.querySelectorAll('img[data-asset]').forEach(img => { img.src = assets[img.dataset.asset]; });\n")
html = html.replace('<script>\n', '<script id="embedded-assets" type="application/json">%s</script>\n<script>\n%s' %
                    (json.dumps(used).replace('</', '<\\/'), loader), 1)

out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '..', '..', 'dist',
        'Skyborn Renewables - Pitch Presentation - Andersen.html')
out = os.path.normpath(out)
os.makedirs(os.path.dirname(out), exist_ok=True)
with open(out, 'w', encoding='utf-8') as f:
    f.write(html)
print('Wrote %s (%.1f MB)' % (out, os.path.getsize(out) / 1e6))
