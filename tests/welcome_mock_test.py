# Checks the no-company path: a signed-in user with no membership sees the welcome screen and the guide,
# not a forced setup form, and the install button stays hidden where the browser gives no install prompt.
import json, re, http.server, threading, functools
from playwright.sync_api import sync_playwright

ROOT = '/home/claude/baisang'
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8767), functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()

def handler(route):
    url = route.request.url
    if 'neonauth' in url:
        path = url.split('/neondb/auth')[1].split('?')[0]
        body = {'/get-session': {'user': {'id': 'u9', 'email': 'new@x.test', 'name': 'New'}}, '/token': {'token': 'jwt'}}
        return route.fulfill(status=200, content_type='application/json', body=json.dumps(body.get(path, {})))
    path = url.split('/neondb/rest/v1')[1].split('?')[0]
    out = [] if path == '/memberships' else None
    route.fulfill(status=200, content_type='application/json', body=json.dumps(out))

results = []
def check(name, ok, detail=''):
    results.append(ok); print(('PASS' if ok else 'FAIL'), name, detail)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 800})
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route(re.compile(r'https://.*neon\.tech/.*'), handler)
    page.route(re.compile(r'https://(fonts|cdnjs).*'), lambda r: r.abort())
    page.goto('http://127.0.0.1:8767/index.html')
    page.wait_for_selector('#btnWGuide', timeout=8000)
    check('welcome screen shows instead of forced setup', page.is_visible('#btnWGuide'))
    check('guide pops up on first arrival', page.is_visible('.guide'))
    page.click('#gClose')
    check('guide closes', page.locator('.guide').count() == 0)
    page.click('#btnWCreate')
    page.wait_for_selector('#btnBackW', timeout=5000)
    check('create-company form reachable from welcome', page.is_visible('#btnCreate'))
    page.click('#btnBackW')
    page.wait_for_selector('#btnWGuide', timeout=5000)
    check('back returns to welcome', page.is_visible('#btnWGuide'))
    check('install button hidden without an install prompt', not page.is_visible('#installBtn'))
    check('no page errors', not errors, str(errors[:3]))
    b.close()
print(f'\n{sum(results)}/{len(results)} passed')
