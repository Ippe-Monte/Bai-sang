import json, re, sys, http.server, threading, functools, pathlib
from playwright.sync_api import sync_playwright

ROOT = '/home/claude/baisang'
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8765), functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()

ORG = 'org-1'
MASTERS = [
  {'id':'m1','name':'กุ้งขาว','main':'อาหารทะเล','sub':'กุ้ง','unit':'กก.'},
  {'id':'m2','name':'หมูสับ','main':'เนื้อสัตว์','sub':'หมู','unit':'กก.'},
  {'id':'m3','name':'ผักชี','main':'ผัก','sub':'ผักใบ','unit':'กำ'},
  {'id':'m4','name':'น้ำมันพืช','main':'เครื่องปรุง','sub':'น้ำมัน','unit':'ขวด'},
]
PRICES = {'m1':320,'m2':180,'m3':10,'m4':55}
ITEMS = [
  {'id':'i1','list_id':'L1','master_item_id':'m1','name':'กุ้งขาว','main':'อาหารทะเล','sub':'กุ้ง','unit':'กก.','qty':5,'checked':False,'status':'unpriced','actual':None,'created_at':'2026-12-16T01:00:00Z'},
  {'id':'i2','list_id':'L1','master_item_id':'m2','name':'หมูสับ','main':'เนื้อสัตว์','sub':'หมู','unit':'กก.','qty':3,'checked':True,'status':'pending','actual':None,'created_at':'2026-12-16T01:01:00Z'},
  {'id':'i3','list_id':'L1','master_item_id':None,'name':'มะนาว','main':'ผัก','sub':'','unit':'กก.','qty':2,'checked':True,'status':'completed','actual':80,'created_at':'2026-12-16T01:02:00Z'},
]
LIST = {'id':'L1','list_date':'2026-12-16','status':'open','sent':True,'vat':False,'total':None,'closed_at':None}
EXP = [
  {'id':'e1','title':'กุ้งขาว','main':'ค่าใช้จ่ายส่วนกลาง','sub':'','amount':1200,'visibility':'public','expense_date':'2026-12-03'},
  {'id':'e2','title':'ค่าไฟ','main':'ค่าใช้จ่ายส่วนกลาง','sub':'สาธารณูปโภค','amount':4300,'visibility':'private','expense_date':'2026-12-10'},
]
CATS = [{'id':'c1','name':'อาหารทะเล','sort':1,'archived':False},{'id':'c2','name':'เนื้อสัตว์','sort':2,'archived':False},{'id':'c3','name':'ผัก','sort':3,'archived':False},{'id':'c4','name':'เครื่องปรุง','sort':4,'archived':False},{'id':'c5','name':'ของใช้','sort':5,'archived':False}]
WATCH = [{'id':'m1','name':'กุ้งขาว','main':'อาหารทะเล','base':320,'latest':350,'pct':9.4}]

def make_handler(role, calls):
    def handle(route):
        req = route.request; url = req.url
        if 'neonauth' in url:
            body = {'/get-session': {'user':{'id':'u1','email':'t@x.test','name':'T'}}, '/token': {'token':'jwt'}}
            path = url.split('/neondb/auth')[1].split('?')[0]
            return route.fulfill(status=200, content_type='application/json', body=json.dumps(body.get(path, {})))
        path = url.split('/neondb/rest/v1')[1].split('?')[0]
        q = url.split('?',1)[1] if '?' in url else ''
        calls.append(req.method + ' ' + path + ('?' + q if q else ''))
        if path == '/memberships':
            out = [{'org_id':ORG,'role':role,'display_name':'คุณทดสอบ','organizations':{'name':'ร้านทดสอบ'}}]
        elif path == '/rpc/open_list': out = 'L1'
        elif path == '/rpc/price_watch': out = WATCH
        elif path == '/shopping_lists':
            # kitchen works on its unsent draft; buyer and owner see the sent order BN26-1216-01
            draft = dict(LIST, sent=False, order_no=None)
            order = dict(LIST, sent=True, order_no='BN26-1216-01', sent_at='2026-12-16T01:30:00Z')
            head = draft if role == 'requester' else order
            done = {'id':'L0','order_no':'BN26-1215-01','list_date':'2026-12-15','status':'completed','sent':True,'vat':True,'total':1234.5,'closed_at':'2026-12-15T10:00:00Z','sent_at':'2026-12-15T02:00:00Z'}
            if 'status=eq.open' in q: out = [head]
            elif 'sent=eq.true' in q: out = [order, done]
            else: out = [head, done]
        elif path == '/shopping_items': out = ITEMS
        elif path == '/master_items': out = MASTERS
        elif path == '/categories': out = CATS
        elif path == '/master_prices': out = [{'master_item_id':k,'base_price':v} for k,v in PRICES.items()]
        elif path == '/expenses': out = EXP
        elif path == '/list_logs': out = []
        elif path == '/profiles': out = [{'avatar_url': None}]
        elif path == '/organizations': out = [{'name':'ร้านทดสอบ','type':'ร้านอาหาร','phone':'','address':''}]
        else: out = None
        route.fulfill(status=200, content_type='application/json', body=json.dumps(out))
    return handle

results = []
def check(name, ok, detail=''):
    results.append((name, bool(ok), detail)); print(('PASS' if ok else 'FAIL'), name, detail)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for role in ['requester', 'buyer', 'owner']:
        calls = []
        ctx = b.new_context(viewport={'width':360,'height':800}, device_scale_factor=2)
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.route(re.compile(r'https://.*neon\.tech/.*'), make_handler(role, calls))
        page.route(re.compile(r'https://(fonts|cdnjs).*'), lambda r: r.abort())
        page.goto('http://127.0.0.1:8765/index.html')
        page.wait_for_selector('#biz', timeout=8000)
        check(f'{role}: business home renders', True)
        sw = page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        check(f'{role}: no horizontal scroll (home)', sw)
        page.screenshot(path=f'/home/claude/build/t2/{role}_home.png', full_page=True)
        tabs = page.eval_on_selector_all('nav.bottom button', 'els => els.map(e => e.textContent.trim())')
        check(f'{role}: bottom tabs', len(tabs) >= 3, str(tabs))
        for t in tabs[1:]:
            page.click(f'nav.bottom button:has-text("{t}")')
            page.wait_for_timeout(250)
            ok = page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
            check(f'{role}: tab "{t}" renders, no h-scroll', ok and page.query_selector('#biz') is not None)
            page.screenshot(path=f'/home/claude/build/t2/{role}_{t}.png', full_page=True)
        if role == 'requester':
            page.click('nav.bottom button:has-text("ประวัติ")'); page.wait_for_timeout(250)
            check(f'{role}: order history lists sent order numbers', 'BN26-1216-01' in page.inner_text('#biz') and 'ซื้อแล้ว' in page.inner_text('#biz'))
            check(f'{role}: order history shows no prices', '฿' not in page.inner_text('#biz'))
            page.click('nav.bottom button:has-text("ใบสั่งวันนี้")'); page.wait_for_timeout(200)
            page.click('.li:has-text("กุ้งขาว")'); page.wait_for_timeout(200)
            page.screenshot(path='/home/claude/build/t2/requester_sheet.png')
            check(f'{role}: sheet opens for unchecked item', page.query_selector('#overlay') is not None)
            page.click('button:has-text("ลบรายการ")')
            page.wait_for_timeout(400)
            check(f'{role}: delete calls delete_item', any('/rpc/delete_item' in c for c in calls), calls[-3:] if calls else '')
        if role == 'buyer':
            page.click('nav.bottom button:has-text("ไปซื้อของ")'); page.wait_for_timeout(250)
            page.click('.li:has-text("BN26-1216-01")'); page.wait_for_timeout(250)
            page.click('.tick[data-id="i1"]'); page.wait_for_timeout(400)
            check(f'{role}: tick calls set_item_checked', any('/rpc/set_item_checked' in c for c in calls))
            page.click('.buy-row .grow:has-text("มะนาว")'); page.wait_for_timeout(250)
            check(f'{role}: completed item shows locked price', 'แก้ไขไม่ได้' in page.inner_text('#overlay'))
            page.click('#overlay button:has-text("ปิด")'); page.wait_for_timeout(150)
            page.click('.buy-row button:has-text("จำนวน") >> nth=0'); page.wait_for_timeout(250)
            check(f'{role}: buyer can edit quantity before pricing', page.query_selector('#qty') is not None and 'บันทึกจำนวน' in page.inner_text('#overlay'))
            page.click('#overlay button:has-text("ยกเลิก")'); page.wait_for_timeout(150)
            page.click('.buy-row .grow:has-text("หมูสับ")'); page.wait_for_timeout(250)
            check(f'{role}: pending item opens price sheet', page.query_selector('#price') is not None)
            page.fill('#price', '190'); page.click('button:has-text("บันทึกราคา")'); page.wait_for_timeout(400)
            check(f'{role}: save price calls save_item_price', any('/rpc/save_item_price' in c for c in calls))
            page.click('nav.bottom button:has-text("ไปซื้อของ")'); page.wait_for_timeout(200)
            page.click('.li:has-text("BN26-1216-01")'); page.wait_for_timeout(250)
            check(f'{role}: summary locked while an item has no price', page.is_disabled('button:has-text("ค้างอีก")'))
            page.screenshot(path=f'/home/claude/build/t2/{role}_bill.png')
        if role == 'owner':
            page.click('nav.bottom button:has-text("สินค้า Master")'); page.wait_for_timeout(250)
            check(f'{role}: base price visible on master', page.query_selector('.price') is not None)
            page.click('nav.bottom button:has-text("รายจ่าย")'); page.wait_for_timeout(250)
            check(f'{role}: private expense visible to owner', 'ลับ' in page.inner_text('#biz'))
            page.click('nav.bottom button:has-text("ภาพรวม")'); page.wait_for_timeout(250)
            check(f'{role}: overview shows watch item', 'กุ้งขาว' in page.inner_text('#biz'))
            page.screenshot(path=f'/home/claude/build/t2/owner_overview_full.png', full_page=True)
            page.click('nav.bottom button:has-text("โปรไฟล์")'); page.wait_for_timeout(250)
            txt = page.inner_text('#biz')
            check(f'{role}: profile has company, team, help, theme, logout rows', all(k in txt for k in ['โปรไฟล์บริษัท','ทีมและการเชิญ','ช่วยเหลือและเวอร์ชัน','โหมดมืด','ออกจากระบบ']))
            page.click('.menu-row:has-text("โหมดมืด")'); page.wait_for_timeout(200)
            check(f'{role}: dark mode applies', page.evaluate("document.body.dataset.theme") == 'dark')
            page.screenshot(path='/home/claude/build/t2/owner_profile_dark.png', full_page=True)
            page.click('.menu-row:has-text("โหมดมืด")'); page.wait_for_timeout(200)
        print('  console/page errors:', errors[:5])
        check(f'{role}: no page errors', not errors, str(errors[:3]))
        ctx.close()
    b.close()

failed = [r for r in results if not r[1]]
print(f'\n{len(results)-len(failed)}/{len(results)} passed')
srv.shutdown()
sys.exit(1 if failed else 0)
