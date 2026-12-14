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
