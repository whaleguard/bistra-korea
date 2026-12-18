"""Copy the search-engine verification codes saved in admin › 사이트 설정 (bistra_settings key 'site')
into the <head> of every public page. Runs from .github/workflows/site-tags.yml.
Only reads the public settings row with the site's publishable key; writes nothing to the database."""
import json, pathlib, re, sys, urllib.request

SB = 'https://eqsswegpkkyiargzggug.supabase.co'
KEY = 'sb_publishable_5uTiEe3t4tbkbHyvWZfaig_0PIAmMJt'
NAMES = {'google': 'google-site-verification', 'naver': 'naver-site-verification', 'bing': 'msvalidate.01', 'yandex': 'yandex-verification'}
TOKEN = re.compile(r'^[A-Za-z0-9_\-=.+/]{5,120}$')
BLOCK = re.compile(r'\n?<!-- site-verify -->.*?<!-- /site-verify -->', re.S)
SKIP = {'admin', 'lib', '.git', '.github', 'node_modules'}


def settings():
    req = urllib.request.Request(SB + '/rest/v1/bistra_settings?select=value&key=eq.site', headers={'apikey': KEY})
    with urllib.request.urlopen(req, timeout=30) as r:
        rows = json.load(r)
    return (rows[0]['value'] if rows else {}) or {}


def main(root):
    v = settings().get('verify') or {}
    metas = ['<meta name="%s" content="%s">' % (NAMES[k], v[k].strip()) for k in NAMES if TOKEN.match(str(v.get(k) or '').strip())]
    block = ('\n<!-- site-verify -->' + ''.join(metas) + '<!-- /site-verify -->') if metas else ''
    changed = 0
    for p in pathlib.Path(root).rglob('*.html'):
        if SKIP & set(p.relative_to(root).parts):
            continue
        s = p.read_text(encoding='utf-8')
        if '</head>' not in s:
            continue
        t = BLOCK.sub('', s)
        if block:
            t = t.replace('</head>', block + '</head>', 1)
        if t != s:
            p.write_text(t, encoding='utf-8')
            changed += 1
    print('verification tags:', ', '.join(k for k in NAMES if TOKEN.match(str(v.get(k) or '').strip())) or 'none', '| pages changed:', changed)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '.')
