"""Turn the ALfA prototype (single 31 MB HTML) into the app's teaching engine.

    python3 -I tools/proto/build_engine.py <ALfA-3.4-teacher-app-offline.html>

Writes public/proto/:
  engine.html            the prototype's own markup, CSS, fonts and JS — unchanged except for the hooks below
  a/pages|img|audio/...  every embedded book page, picture and sound as a separate file (cacheable, later S3/CloudFront)

Hooks (each must match exactly once, or the build stops):
  1. ASSETS: data: URIs replaced by file URLs
  2. UPD (the old 9-district school list, 1 MB): emptied — schools now come from the API
  3. LS (localStorage wrapper): replaced by window.__ALFA_LS, which the bridge backs with the API per signed-in user
  4. S.scr start screen: window.__ALFA_START
  5. "DEMO · prototype" badge removed
  6. bridge.js loaded in <head> (before the app), overrides.js after the app script
The look, animations and behaviour stay the prototype's own. See docs/08-teaching-engine.md.
"""
import base64, json, os, re, sys

SRC = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "proto")
html = open(SRC, encoding="utf-8").read()
EXT = {"image/webp": "webp", "image/png": "png", "image/jpeg": "jpg", "audio/mpeg": "mp3", "audio/mp3": "mp3",
       "audio/ogg": "ogg", "audio/webm": "webm", "image/svg+xml": "svg"}


def safe(key):
    return re.sub(r"[^\w\-]", lambda c: "u%04x" % ord(c.group()), key)


def once(pattern, repl, text, flags=0, literal=False):
    if literal:
        n = text.count(pattern)
        if n != 1:
            sys.exit(f"hook not found exactly once ({n}): {pattern[:60]}")
        return text.replace(pattern, repl)
    new, n = re.subn(pattern, repl, text, count=0, flags=flags)
    if n != 1:
        sys.exit(f"hook not found exactly once ({n}): {pattern[:60]}")
    return new


# 1. ASSETS → files
m = re.search(r"^const ASSETS=(.*?);?$", html, re.M)
assets = json.loads(m.group(1).rstrip(";"))
count = 0
for group, folder in [("pages", "pages"), ("img", "img"), ("aud", "audio")]:
    os.makedirs(os.path.join(OUT, "a", folder), exist_ok=True)
    for key, uri in list(assets[group].items()):
        mm = re.match(r"data:([^;]+);base64,(.*)", uri, re.S)
        if not mm:
            continue
        name = f"{safe(key)}.{EXT.get(mm.group(1), 'bin')}"
        with open(os.path.join(OUT, "a", folder, name), "wb") as f:
            f.write(base64.b64decode(mm.group(2)))
        assets[group][key] = f"/proto/a/{folder}/{name}"
        count += 1
html = html[:m.start()] + "const ASSETS=" + json.dumps(assets, ensure_ascii=False, separators=(",", ":")) + ";" + html[m.end():]

# 2. old school list
html = once(r"^const UPD=\[.*$", "const UPD=[];", html, re.M)
# 3. storage
html = once(r"LS=\(\(\)=>\{try\{const k='__t';localStorage\.setItem\(k,'1'\);localStorage\.removeItem\(k\);return localStorage\}catch\(e\)\{const m=\{\};return \{getItem:k=>k in m\?m\[k\]:null,setItem:\(k,v\)=>\{m\[k\]=String\(v\)\},removeItem:k=>\{delete m\[k\]\}\}\}\}\)\(\);",
            "LS=window.__ALFA_LS;", html)
# 4. start screen
html = once("const S={scr:'login',", "const S={scr:(window.__ALFA_START||'login'),", html, literal=True)
# 5. demo badge
html = once('<span class="demo">DEMO · prototype</span>', "", html, literal=True)
# 6. bridge + overrides
html = once("</head>", '<script src="/proto/bridge.js"></script>\n</head>', html, literal=True)
html = once("</body>", '<script src="/proto/overrides.js"></script>\n</body>', html, literal=True)
html = html.replace("<title>", "<title>ALfA · ", 1)

with open(os.path.join(OUT, "engine.html"), "w", encoding="utf-8") as f:
    f.write(html)
print(f"engine.html {os.path.getsize(os.path.join(OUT, 'engine.html')) / 1e6:.2f} MB, {count} asset files")
