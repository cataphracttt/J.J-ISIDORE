#!/usr/bin/env python3
"""Builds the Noah Pan portfolio (a separate static site that lives in this repository's noah-pan/ folder).

    python3 noah-pan/src/build.py            write noah-pan/index.html, style.css, app.js, data.js and ASSETS.csv from noah-pan/src/
    python3 noah-pan/src/build.py --check    change nothing; exit 1 if a built file is out of date (run it before committing)

The links in the built index.html carry a version stamp (style.css?v=1a2b3c4d), made here the same way tools/stamp.py does it for the other
sites, so a browser never mixes a new page with an old script (tools/stamp.py itself does not touch noah-pan/).

Image records (rm84.txt, rm_home.txt, rm_about.txt, cg21.txt) are the pictures on the Readymag and Cargo pages, checksummed when they were
copied over. Until the image files are in the repository the site loads them from those two sites.
Fonts: Swiss 721 Light and Medium, the uploaded files exactly as they are, embedded in style.css as base64. The font files are not in the
repository: they are read from NP_FONTS or noah-pan/src/fonts (swiss-light.woff2, swiss-medium.woff2); without them the build reuses the
two fonts already embedded in noah-pan/style.css, byte for byte.
"""
import base64, csv, hashlib, io, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)                               # noah-pan/, the folder GitHub Pages serves
FONTS = os.environ.get('NP_FONTS') or os.path.join(HERE, 'fonts')

EXT = {'j': 'jpg', 'p': 'png', 'g': 'gif', 'w': 'webp', 'e': 'jpeg'}
B36 = '0123456789abcdefghijklmnopqrstuvwxyz'


def ck(u, e, sz):
    s = 0
    for ch in u + EXT[e] + sz:
        s = (s * 31 + ord(ch)) % 1296
    return B36[s // 36] + B36[s % 36]


def read(name):
    return [l for l in open(os.path.join(HERE, name), encoding='utf-8').read().split('\n') if l.strip()]


# ---------------------------------------------------------------- image records
def rm_records(name, home=False):
    out = []
    for l in read(name):
        p = l.split()
        assert len(p[0]) == 32 and ck(p[0], p[1], p[2]) == p[3], 'checksum mismatch: ' + l
        w, h = map(int, p[2].split('x'))
        out.append(dict(s='r', u=p[0], e=p[1], nw=w, nh=h, d=(p[4] if len(p) > 4 else '5733007')))
    return out


RM = rm_records('rm84.txt')
HOME = rm_records('rm_home.txt')
ABOUT = rm_records('rm_about.txt')[0]
assert len(RM) == 84 and len(HOME) == 10

# crops that Readymag applies to the pictures (cX, cY, cW, cH), by position in rm84.txt
CROPS = {}
for i in range(6): CROPS[i] = (0, 3, 1728, 2585)
CROPS.update({6: (3, 0, 3066, 4096), 7: (3, 0, 3066, 4096), 8: (7, 0, 7188, 10801), 9: (6, 0, 7188, 10801), 10: (0, 1, 3000, 2100),
              26: (0, 305, 1328, 1383), 27: (0, 0, 1328, 1992), 28: (0, 0, 1727, 1079), 53: (0, 4, 1764, 2261), 55: (0, 4, 1764, 2261),
              57: (0, 1, 1296, 1725), 58: (0, 1, 1296, 1725), 61: (0, 1, 1296, 1725), 62: (0, 1, 1296, 1725), 63: (0, 1, 1296, 1725),
              64: (1, 0, 1295, 1728), 65: (0, 1, 1296, 1725), 66: (0, 2, 10584, 1886), 79: (0, 1, 1684, 2103), 80: (0, 1, 2256, 671),
              81: (0, 2, 1255, 1271), 82: (0, 2, 1478, 2624)})
ABOUT['c'] = (0, 248, 1781, 1877)

SLICE = {  # first, last+1 in rm84.txt  (page, and where on the page the pictures sit on Readymag)
    'film-festival': (0, 8),          # Branding page: six posters + two subway photographs
    'moma-ps1-warm-up': (8, 11),      # Branding page: two posters + flyer mock
    'robotic-sculpture': (11, 25),    # CAD page: 7 slideshows x 2 slides
    'computational-studio': (25, 28), # CAD page: three lighter renders
    'street-mockups': (28, 53),       # Poster Design page
    'dream-series': (53, 56),
    'home-test': (56, 57),
    'gd2-poster-series': (57, 66),
    'pali-pali': (66, 79),            # Freelance page
    'vintendo': (79, 84),
}
# images that are the 2nd, 3rd ... slide of a Readymag slideshow (the ones that show up on hover there); 0-based inside the project
HOVER = {
    'robotic-sculpture': {1, 3, 5, 7, 9, 11, 13},
    'street-mockups': {2, 3, 5, 6, 8} | set(range(10, 21)) | {22, 24},
    'gd2-poster-series': {3},
}


def rm_images(slug):
    a, b = SLICE[slug]
    out = []
    for k, i in enumerate(range(a, b)):
        r = dict(RM[i])
        c = CROPS.get(i)
        r['w'], r['h'] = (c[2], c[3]) if c else (r['nw'], r['nh'])
        if c: r['c'] = list(c)
        if k in HOVER.get(slug, ()): r['x'] = 1
        out.append(r)
    return out


def cg_images(slug):
    out = []
    for l in read('cg21.txt'):
        p = l.split()
        if p[0] != slug: continue
        w, h = map(int, p[3].split('x'))
        out.append(dict(s='c', u=p[1], f=p[2], w=w, h=h, nw=w, nh=h))
    return out


# ---------------------------------------------------------------- content
GROUPS = [('freelance', 'Freelance'), ('school', 'School'), ('personal', 'Personal')]
PERIODS = {'before': dict(label='Before Cooper', color='#fd3a94'), 'during': dict(label='During Cooper', color='#fbff43')}

# text = what is on the Readymag / Cargo pages (a trailing "(2025)" is dropped because the year now shows in the details line)
# src  = which site the pictures come from; None = no pictures yet (placeholder page)
PROJECTS = [
    # --- freelance
    dict(slug='lucys-aenderungsschneiderei', title="Lucy's Änderungsschneiderei", year='2020', group='freelance', period='before'),
    dict(slug='3e-language-services-logo', title='3E Language Services Logo', year='2022', group='freelance', period='before'),
    dict(slug='vintendo', title='Vintendo', year='2022-23', group='freelance', period='before', src='rm'),
    dict(slug='white-noise-promo-video', title='White Noise Promo Video', year='2023', group='freelance', period='before'),
    dict(slug='pali-pali-vans-korea', title='Pali Pali | Vans Korea', year='2023', group='freelance', period='during', src='rm', img='pali-pali',
         text='Short animation I created for my friend Aiden Bae featured in: Vans X Ghetto Film School Presents: Aiden Bae | HustlinNS',
         link=('Watch the film on YouTube', 'https://www.youtube.com/watch?v=SvPGbC_hKmM')),
    # --- school
    dict(slug='kiva-fundraiser', title='Kiva Fundraiser', year='2022', group='school', period='before'),
    dict(slug='descent-into-madness-font', title='Descent Into Madness Font', year='2022', group='school', period='before'),
    dict(slug='home-test', title='Home Test', year='2023', group='school', period='before', src='rm',
         text='Home-test response to the prompt: Fugitivity. Interview and collage'),
    dict(slug='tears-in-the-rain', title='Tears in the Rain', year='2023', group='school', period='during'),
    dict(slug='spike-magazine', title='Spike Magazine', year='2024', group='school', period='during'),
    dict(slug='computational-studio', title='Computational Studio', year='2024', group='school', period='during', src='rm',
         text='Computational Studio Lighter Cover Exploration. Modelling done'),
    dict(slug='metal-casting', title='Metal Casting', year='2025', group='school', period='during'),
    dict(slug='gd2-poster-series', title='GD2 Poster Series', year='2025', group='school', period='during', src='rm',
         text='Semester-long Poster Project: Subject matter had to come from an event that happened on our birthdays according to a Washington Post birthday checker. '
              'Topic: James Traficant being expelled from the house of rep. from Ohio due to a long list of corruption.'),
    dict(slug='moma-ps1-warm-up-identity', title='MoMA PS1 Warm Up Identity', year='2025', group='school', period='during', src='rm', img='moma-ps1-warm-up',
         text='MoMA PS1: WARM UP Event Posters and Flyer Mock'),
    dict(slug='film-festival-identity', title='Film Festival Identity', year='2025', group='school', period='during', src='rm', img='film-festival',
         text='Branding Final Project: Film Festival Logotype, Website, and Posters.'),
    dict(slug='robotic-sculpture', title='Robotic Sculpture', year='2025', group='school', period='during', src='rm',
         text='Computational Studio Project Proposal images. Modelling done'),
    dict(slug='argent', title='Argent', year='2025', group='school', period='during', src='cg',
         text='ARGENT is a collection of rings following the theme of a mysterious explorer'),
    dict(slug='splat', title='SPLAT!', year='2025', group='school', period='during', src='cg',
         text='Situated in the corner of large room one encounters this sculpture...'),
    # --- personal
    dict(slug='my-first-design-ever', title='My First Design Ever', year='2019', group='personal', period='before'),
    dict(slug='dream-series', title='Dream Series', year='2021', group='personal', period='before', src='rm'),
    dict(slug='yeule-fan-poster', title='Yeule Fan Poster', year='2021', group='personal', period='before'),
    dict(slug='street-mockups', title='Street Mockups', year='2022-24', group='personal', period='before', src='rm'),
    dict(slug='visual-diary', title='Visual Diary', year='2024', group='personal', period='before'),
]
for p in PROJECTS:
    key = p.get('img', p['slug'])
    p['imgs'] = rm_images(key) if p.get('src') == 'rm' else cg_images(key) if p.get('src') == 'cg' else []

ABOUT_TEXT = ('Hi im Noah, a NYC based student of design and art. Born in Beijing and raised in Stuttgart, Germany I came to New York to pursue a BA from The Cooper Union. '
              'Here are some of my latest projects in Print, Branding, CAD, Sculpture, Poster Design, and some Freelance Work.')


def img_out(r):
    o = {k: r[k] for k in ('s', 'u', 'w', 'h') if k in r}
    if r['s'] == 'r':
        o['e'] = r['e']
        if r['d'] != '5733007': o['d'] = r['d']
    else:
        o['f'] = r['f']
    if 'c' in r: o['c'] = r['c']
    if r.get('x'): o['x'] = 1
    return o


def home_out(r):
    o = img_out(dict(r, w=r['nw'], h=r['nh']))
    return o


def data():
    P = []
    for p in PROJECTS:
        P.append(dict(slug=p['slug'], title=p['title'], year=p['year'], group=p['group'], period=p['period'],
                      text=p.get('text', ''), link=p.get('link'), imgs=[img_out(r) for r in p['imgs']]))
    A = dict(ABOUT, w=ABOUT['c'][2], h=ABOUT['c'][3])
    return dict(
        name='Noah Pan', zh='潘奕年', email='noah.pan@cooper.edu', ig='https://www.instagram.com/ethernet.daemon', igh='@ethernet.daemon', copy='©2025',
        rm='https://i-p.rmcdn.net/673546117ef00b5312139e84/', cg='https://freight.cargo.site/',
        groups=[dict(id=a, label=b) for a, b in GROUPS], periods=PERIODS,
        about=dict(text=ABOUT_TEXT, img=img_out(A)),
        home=[home_out(r) for r in HOME], projects=P)


# ---------------------------------------------------------------- css / html / js
def font_b64(fn, weight):
    path = os.path.join(FONTS, fn)
    if os.path.exists(path):
        return base64.b64encode(open(path, 'rb').read()).decode()
    built = os.path.join(OUT, 'style.css')               # no font file at hand: reuse the one already embedded, unchanged
    if os.path.exists(built):
        m = re.search(r'font-weight:%d;[^}]*?base64,([A-Za-z0-9+/=]+)\)' % weight, open(built, encoding='utf-8').read())
        if m: return m.group(1)
    sys.exit('%s not found: put the Swiss 721 files in %s or set NP_FONTS' % (fn, FONTS))


def css():
    s = open(os.path.join(HERE, 'style.css'), encoding='utf-8').read()
    # 1u = one pixel of the 1920 x 1080 artboard (scaled to the window)
    s = re.sub(r'(?<![\w#.])(-?\d+(?:\.\d+)?)u\b', lambda m: 'calc(%s*var(--p))' % m.group(1), s)
    ff = ''
    for fn, wt in (('swiss-light.woff2', 300), ('swiss-medium.woff2', 500)):
        ff += '@font-face{font-family:"Swiss721";font-style:normal;font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format("woff2")}\n' % (wt, font_b64(fn, wt))
    return ff + s


# ---------------------------------------------------------------- the image list (ASSETS.csv)
def dashed(u): return '-'.join([u[:8], u[8:12], u[12:16], u[16:20], u[20:]])


def region(r):
    """Pixels of the file that are actually shown (Readymag crops some images inside its layout)."""
    if 'w' in r and 'h' in r: return r['w'], r['h']
    if r.get('c'): return r['c'][2], r['c'][3]
    return r['nw'], r['nh']


def big_enough(w, h):
    """True when the file is at least ~2x the size it is shown at in the 1183 x 890 picture box (high-resolution screens)."""
    dw = min(1183, 890 * w / h)
    return w >= 2 * dw * 0.95


def preview_link(r):
    if r['s'] == 'c':
        return 'https://freight.cargo.site/w/900/i/%s/%s' % (r['u'], r['f'])
    return 'https://i-p.rmcdn.net/673546117ef00b5312139e84/%s/image-%s.%s?w=900&e=webp%s' % (r['d'], dashed(r['u']), EXT[r['e']], '&nll=true' if r['e'] == 'p' else '')


def assets_csv():
    rows = []

    def add(page, project, n, total, r, role):
        src = 'Cargo' if r['s'] == 'c' else 'Readymag'
        ident = r['f'] if r['s'] == 'c' else 'id ' + r['u'][:8]
        rw, rh = region(r)
        rows.append([page, project, '%d of %d' % (n, total), role, src, ident, '%d x %d' % (r['nw'], r['nh']), '%d x %d' % (rw, rh),
                     'No' if big_enough(rw, rh) else 'Yes: send 2400 px or more on the long side', preview_link(r)])
    for k, r in enumerate(HOME): add('Home slideshow', 'Slide %d' % (k + 1), k + 1, len(HOME), r, 'slide')
    add('About', 'Portrait', 1, 1, ABOUT, 'portrait (cropped on Readymag to %d x %d)' % (ABOUT['c'][2], ABOUT['c'][3]))
    for p in PROJECTS:
        for k, r in enumerate(p['imgs']):
            add('Project: ' + p['title'], p['title'], k + 1, len(p['imgs']), r, 'extra slide (shows on hover on Readymag)' if r.get('x') else 'photo')
    buf = io.StringIO(newline='')
    w = csv.writer(buf)
    w.writerow(['Page', 'Project', 'Position', 'Role', 'Source', 'Image', 'Size on file (px)', 'Part shown (px)', 'Larger file needed', 'Link that opens this image'])
    w.writerows(rows)
    return buf.getvalue().encode('utf-8-sig')


# ---------------------------------------------------------------- build
LINKED = ('style.css', 'data.js', 'app.js')


def stamped(html, files):
    for name in LINKED:
        code = hashlib.sha1(files[name]).hexdigest()[:8]
        link = re.compile(r'((?:href|src)="%s)(?:\?v=[0-9a-f]+)?(")' % re.escape(name))
        if len(link.findall(html)) != 1: sys.exit('index.html: expected exactly one link to ' + name)
        html = link.sub(lambda m: '%s?v=%s%s' % (m.group(1), code, m.group(2)), html)
    return html


def outputs():
    files = {
        'data.js': ('window.NP=' + json.dumps(data(), ensure_ascii=False, separators=(',', ':')) + ';\n').encode('utf-8'),
        'style.css': css().encode('utf-8'),
        'app.js': open(os.path.join(HERE, 'app.js'), 'rb').read(),
        'ASSETS.csv': assets_csv(),
    }
    files['index.html'] = stamped(open(os.path.join(HERE, 'index.html'), encoding='utf-8', newline='').read(), files).encode('utf-8')
    return files


def main():
    files = outputs()
    stale = [n for n in sorted(files) if not os.path.exists(os.path.join(OUT, n)) or open(os.path.join(OUT, n), 'rb').read() != files[n]]
    if '--check' in sys.argv[1:]:
        print('out of date: ' + ', '.join(stale) + '\nrun: python3 noah-pan/src/build.py' if stale else 'noah-pan is up to date')
        sys.exit(1 if stale else 0)
    for n in stale:
        open(os.path.join(OUT, n), 'wb').write(files[n])
    print('noah-pan built (%s):' % (', '.join(stale) if stale else 'nothing changed'), sum(len(b) for b in files.values()), 'bytes;',
          sum(len(p['imgs']) for p in PROJECTS), 'project images,', len(HOME), 'home slides')


if __name__ == '__main__':
    main()
