# ใบสั่ง (BaiSang) by Monte — phase 1

Static PWA (no build step). Backend: Neon Postgres + Neon Auth (Better Auth) + Neon Data API with RLS.

- `index.html`, `app.js`, `config.js`, `manifest.json`: the front end (login, onboarding, invites, role assignment)
- `db/0001_init.sql`: schema, RLS policies and RPC functions (already applied to Neon project `baisang`, branch `main`)

## Status
- Database: applied to Neon. Permissions checked (authenticated can call RPCs, public cannot).
- Front end: screens checked in Chromium with mocked Neon endpoints (login, onboarding, owner home).
- Not yet verified: real sign-in against Neon Auth (endpoint not reachable from the build sandbox), Google sign-in provider setup, cross-site cookie/JWT behaviour in the browser.

## Run locally
    python3 -m http.server 8000   # then open http://localhost:8000

Serve over http(s), not file://, because Neon Auth needs CORS with credentials.

## Rules
- Only public endpoints are in `config.js`. Never commit connection strings or secrets.
- All writes go through RPC functions; tables are read-only for clients.

## Phase 2 (V.1.04.00): business screens

- `biz.js`: requester (ใบสั่งวันนี้, คลังสินค้า, รายการพิเศษ, ส่งให้คนไปซื้อ), buyer (ไปซื้อของแบบ Blind Mode, ลงราคา, สรุปบิล VAT 7%, ปิดงาน, PDF), owner/admin (ภาพรวม, ใบสั่ง, รายจ่ายลับ, สินค้า Master พร้อมราคาตั้งต้น).
- `assets/biz.css`: styles for these screens.
- `db/0002_business.sql`: schema, RLS and security-definer RPCs. Verified on a Neon test branch with 34 checks (role access, blind prices, locks, send/log, close and VAT totals, private expense visibility, org isolation).
- `tests/ui_mock_test.py`: Playwright test at 360px with a mocked Neon Auth and Data API (30 checks, three roles). Run `python3 tests/ui_mock_test.py` after starting nothing else; it serves the repo itself on port 8765.
