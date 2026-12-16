import json, re, sys, http.server, threading, functools
from playwright.sync_api import sync_playwright
ROOT = '/home/claude/baisang'
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8766), functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
posts = []
def auth(route):
    req = route.request; path = req.url.split('/neondb/auth')[1].split('?')[0]
    if req.method == 'POST': posts.append((path, json.loads(req.post_data or '{}')))
    body = {'/get-session': {}, '/request-password-reset': {'status': True}, '/reset-password': {'status': True}}
    route.fulfill(status=200, content_type='application/json', body=json.dumps(body.get(path, {})))
results = []
def check(n, ok): results.append(ok); print('PASS' if ok else 'FAIL', n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_context(viewport={'width': 360, 'height': 800}).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route(re.compile(r'https://.*neon\.tech/.*'), auth)
    pg.goto('http://127.0.0.1:8766/index.html'); pg.wait_for_selector('#btnForgot')
    pg.click('#btnForgot'); pg.fill('#fEm', 'user@x.test'); pg.click('#btnSend'); pg.wait_for_timeout(300)
    check('request-password-reset sent with email and redirectTo', any(p_ == '/request-password-reset' and d.get('email') == 'user@x.test' and 'redirectTo' in d for p_, d in posts))
    check('confirmation message shown', 'ระบบได้ส่งลิงก์' in pg.inner_text('#err'))
    pg.goto('http://127.0.0.1:8766/index.html?token=TOK123'); pg.wait_for_selector('#btnReset')
    pg.fill('#rPw', 'abc'); pg.fill('#rPw2', 'abc'); pg.click('#btnReset'); pg.wait_for_timeout(200)
    check('short password rejected locally', not any(p_ == '/reset-password' for p_, _ in posts))
    pg.fill('#rPw', 'newpass123'); pg.fill('#rPw2', 'newpass999'); pg.click('#btnReset'); pg.wait_for_timeout(200)
    check('mismatch rejected', not any(p_ == '/reset-password' for p_, _ in posts))
    pg.fill('#rPw2', 'newpass123'); pg.click('#btnReset'); pg.wait_for_timeout(400)
    check('reset-password sent with token', any(p_ == '/reset-password' and d == {'newPassword': 'newpass123', 'token': 'TOK123'} for p_, d in posts))
    check('returns to login with notice', 'ตั้งรหัสผ่านใหม่แล้ว' in pg.inner_text('#err'))
    check('token removed from URL', 'token' not in pg.url)
    check('no page errors', not errs)
    b.close()
srv.shutdown()
print(f'{sum(results)}/{len(results)} passed'); sys.exit(0 if all(results) else 1)
