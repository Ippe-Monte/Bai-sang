import re, sys, http.server, threading, functools, importlib.util
from playwright.sync_api import sync_playwright
spec = importlib.util.spec_from_file_location('m', __file__.replace('responsive_mock_test.py', 'ui_mock_test.py'))
src = open(__file__.replace('responsive_mock_test.py', 'ui_mock_test.py'), encoding='utf-8').read().split('results = []')[0]
ns = {}; exec(src, ns)  # reuses make_handler, fixtures and the local server on port 8765
make_handler = ns['make_handler']
results = []
def check(n, ok): results.append(ok); print('PASS' if ok else 'FAIL', n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for w, h, label in [(360,800,'phone'),(412,915,'phone-large'),(600,900,'tablet-edge'),(768,1024,'tablet-portrait'),(820,1180,'tablet-ipad'),(950,800,'tablet-landscape'),(951,800,'rail-start'),(1024,768,'tablet-landscape-2'),(1280,800,'desktop'),(1440,900,'desktop-wide'),(768,1024,'tablet-portrait-2')]:
        for role in ['owner', 'requester']:
            pg = b.new_context(viewport={'width': w, 'height': h}).new_page()
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.route(re.compile(r'https://.*neon\.tech/.*'), make_handler(role, []))
            pg.goto('http://127.0.0.1:8765/index.html'); pg.wait_for_selector('#biz', timeout=8000)
            check(f'{label} {w}px {role}: no horizontal scroll', pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
            nav = pg.evaluate("(() => { const r = document.querySelector('nav.bottom').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; })()")
            check(f'{label} {role}: no page errors', not errs)
            pg.screenshot(path=f'/home/claude/build/t2/resp_{label}_{role}.png')
            mode_ok = (nav[2] >= min(w,440)-2 and nav[1] > h/2) if w <= 950 else (nav[0] == 0 and nav[2] <= 220)
            check(f'{label} {role}: nav mode matches width', mode_ok)
            pg.close()
    b.close()
print(f'{sum(results)}/{len(results)} passed'); sys.exit(0 if all(results) else 1)
