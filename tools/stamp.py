#!/usr/bin/env python3
"""Stamps the files every page loads (style.css, app.js and, where a site has it, frames.js) with a short version code taken from the file's content.

GitHub Pages lets a browser reuse a file for 10 minutes without asking. Right after a push, a visitor could therefore get a new html page
with an old app.js (or the other way round) and the page can break. With a stamp in the link (app.js?v=1a2b3c4d) a changed file always has a
new address, so the page and its script always match; unchanged files keep their old address and stay cached.

    python3 tools/stamp.py            rewrite the links in every site's index.html (run it after changing style.css, frames.js or app.js)
    python3 tools/stamp.py --check    change nothing; exit 1 if a link is out of date (run before every commit)
"""
import hashlib, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITES = [s for s in ["", "v1", "v2", "v4", "v5", "v6", "v8"] if os.path.isdir(os.path.join(ROOT, s))]  # the main page and every versioned folder that exists
PAGES = ["index.html"]
FILES = ["style.css", "frames.js", "app.js"]


def code(path):
    with open(path, "rb") as f:
        return hashlib.sha1(f.read()).hexdigest()[:8]


def main():
    check = "--check" in sys.argv[1:]
    stale = []
    for site in SITES:
        folder = os.path.join(ROOT, site)
        # frames.js belongs to the older pages only; v5 and v6 do not have it, and then must not link to it either
        codes = {name: code(os.path.join(folder, name)) for name in FILES if os.path.exists(os.path.join(folder, name))}
        for page in PAGES:
            path = os.path.join(folder, page)
            with open(path, encoding="utf-8", newline="") as f:
                html = f.read()
            new = html
            for name in FILES:
                link = re.compile(r'((?:href|src)="%s)(?:\?v=[0-9a-f]+)?(")' % re.escape(name))
                if name not in codes:
                    if link.search(new):
                        sys.exit("%s: links to %s, which is not in the folder" % (os.path.relpath(path, ROOT), name))
                    continue
                c = codes[name]
                if len(link.findall(new)) != 1:
                    sys.exit("%s: expected exactly one link to %s" % (os.path.relpath(path, ROOT), name))
                new = link.sub(lambda m: "%s?v=%s%s" % (m.group(1), c, m.group(2)), new)
            if new != html:
                stale.append(os.path.relpath(path, ROOT))
                if not check:
                    with open(path, "w", encoding="utf-8", newline="") as f:
                        f.write(new)
    if check:
        if stale:
            print("out of date: " + ", ".join(stale))
            print("run: python3 tools/stamp.py")
            sys.exit(1)
        print("all version stamps are current")
    else:
        print("updated %d page(s)" % len(stale) if stale else "all version stamps were already current")


main()
