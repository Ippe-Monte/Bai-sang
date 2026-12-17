/* BaiSang phase 1: login, company, invites, role assignment.
   Auth: Neon Auth (Better Auth endpoints). Data: Neon Data API with RLS; every write goes through RPC functions. */
(function () {
  const C = window.BAISANG;
  const app = document.getElementById('app');
  const EYE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/><line x1="3" y1="3" x2="21" y2="21"/></svg>';
  // password field with a show/hide eye button; one delegated handler on #app covers every screen
  const pwField = attrs => `<div class="pw"><input class="in" type="password" ${attrs}><button type="button" class="eye" aria-label="แสดงรหัสผ่าน">${EYE}</button></div>`;
  app.addEventListener('click', e => {
    const b = e.target.closest('.eye'); if (!b) return;
    const i = b.parentElement.querySelector('input'); const show = i.type === 'password';
    i.type = show ? 'text' : 'password';
    b.innerHTML = show ? EYE_OFF : EYE;
    b.setAttribute('aria-label', show ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน');
  });
  const S = { user: null, token: null, memberships: [], current: null, members: [], invites: [] };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const GOOGLE_G = '<svg class="g-logo" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  const ROLE = { owner:'เจ้าของ', admin:'แอดมิน', requester:'แม่ครัว (ผู้สั่งซื้อ)', buyer:'คนไปซื้อของ' };

  /* ---------- auth (Better Auth via Neon Auth) ---------- */
  async function authCall(method, path, body) {
    const r = await fetch(C.AUTH_URL + path, {
      method, credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined
    });
    const text = await r.text(); let data = null; try { data = text ? JSON.parse(text) : null; } catch (_) {}
    if (!r.ok) throw new Error((data && (data.message || data.error && data.error.message)) || ('HTTP ' + r.status));
    return data;
  }
  async function loadSession() {
    const s = await authCall('GET', '/get-session').catch(() => null);
    if (!s || !s.user) return false;
    S.user = s.user;
    const t = await authCall('GET', '/token').catch(() => null);
    S.token = t && t.token;
    return !!S.token;
  }

  /* ---------- data (Neon Data API, JWT in Authorization) ---------- */
  async function api(path, opts = {}, retried = false) {
    const r = await fetch(C.DATA_URL + path, {
      ...opts,
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + S.token, ...(opts.headers || {}) }
    });
    if (r.status === 401 && !retried) {
      // the JWT is short-lived: fetch a fresh one from the session and retry once
      const t = await authCall('GET', '/token').catch(() => null);
      if (t && t.token) { S.token = t.token; return api(path, opts, true); }
    }
    if (!r.ok) {
      let m = 'HTTP ' + r.status;
      try { const j = await r.json(); m = j.message || j.hint || m; } catch (_) {}
      throw new Error(m);
    }
    return r.status === 204 ? null : r.json();
  }
  const rpc = (name, body) => api('/rpc/' + name, { method: 'POST', body: JSON.stringify(body || {}) });
  const enc = encodeURIComponent;

  async function refresh() {
    await rpc('ensure_profile', { p_email: S.user.email || '', p_name: S.user.name || '' });
    S.memberships = await api('/memberships?select=org_id,role,display_name,organizations(name)&user_id=eq.' + enc(S.user.id));
    if (S.memberships.length && !S.current) S.current = S.memberships[0];
    if (S.current) S.current = S.memberships.find(m => m.org_id === S.current.org_id) || S.memberships[0];
  }
  async function loadTeam() {
    S.members = await api('/memberships?select=user_id,display_name,role&org_id=eq.' + enc(S.current.org_id) + '&order=joined_at');
    S.invites = await api('/invites?select=code,expires_at&org_id=eq.' + enc(S.current.org_id) + '&used_at=is.null&order=created_at.desc');
  }

  /* ---------- screens ---------- */
  function shell(inner) {
    app.innerHTML = `<div class="logo">ใบสั่ง</div><div class="tag">สั่งของไว ซื้อครบตามลิสต์ ปิดบิลรายจ่ายจบในที่เดียว</div>${inner}<div class="foot">${C.VERSION}</div>`;
  }
  function loginScreen(msg = '') {
    app.innerHTML = `<div class="login">
      <div class="login-top">
        <img class="logo-img" src="assets/logo.png" alt="ใบสั่ง by Monte">
        
        <p class="tagline">สั่งของไว ซื้อครบตามลิสต์ ปิดบิลรายจ่ายจบในที่เดียว</p>
      </div>
      <div class="login-card">
        <button class="g-btn" id="btnGoogle">${GOOGLE_G}เข้าสู่ระบบด้วย Google</button>
        <div class="divider">หรือใช้อีเมล</div>
        <input class="in" id="em" type="email" placeholder="อีเมล" autocomplete="email">
        ${pwField('id="pw" placeholder="รหัสผ่าน (อย่างน้อย 8 ตัวอักษร)" autocomplete="current-password"')}
        <div class="err" id="err">${esc(msg)}</div>
        <button class="grad-btn" id="btnLogin">เข้าสู่ระบบ</button>
        <p class="forgot"><button class="linkish" id="btnForgot">ลืมรหัสผ่าน?</button></p>
        <p class="link-line">ยังไม่มีบัญชี? <button class="linkish" id="btnSignup">สมัครใหม่</button></p>
        <p class="login-note"><button class="linkish" id="btnPrivacy">นโยบายความเป็นส่วนตัว</button></p>
      </div>
      <div class="login-ver">${C.VERSION}</div>
    </div>`;
    const err = m => (document.getElementById('err').textContent = m);
    document.getElementById('btnLogin').onclick = async () => {
      try { await authCall('POST', '/sign-in/email', { email: em.value.trim(), password: pw.value }); await start(); }
      catch (e) { err(e.message); }
    };
    document.getElementById('btnForgot').onclick = () => forgotScreen();
    document.getElementById('btnSignup').onclick = () => signupScreen();
    document.getElementById('btnPrivacy').onclick = () => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = 'นโยบายความเป็นส่วนตัวกำลังจัดทำ'; document.body.appendChild(d); setTimeout(() => d.remove(), 1800); };
    document.getElementById('btnGoogle').onclick = async () => {
      try { const r = await authCall('POST', '/sign-in/social', { provider: 'google', callbackURL: location.href }); location.href = r.url; }
      catch (e) { err(e.message); }
    };
    const em = document.getElementById('em'), pw = document.getElementById('pw');
  }
  function forgotScreen(msg = '', ok = false) {
    app.innerHTML = `<div class="login">
      <div class="login-top"><img class="logo-img" src="assets/logo.png" alt="ใบสั่ง by Monte"><h1 class="login-title">ลืมรหัสผ่าน</h1>
      <p class="tagline">กรอกอีเมลที่ใช้สมัคร ระบบจะส่งลิงก์ตั้งรหัสผ่านใหม่ไปให้</p></div>
      <div class="login-card">
        <input class="in" id="fEm" type="email" placeholder="อีเมล" autocomplete="email">
        <div class="${ok ? 'ok' : 'err'}" id="err">${esc(msg)}</div>
        <button class="grad-btn" id="btnSend">ส่งลิงก์ตั้งรหัสผ่านใหม่</button>
        <p class="link-line"><button class="linkish" id="btnBackLogin">กลับไปเข้าสู่ระบบ</button></p>
      </div>
      <div class="login-ver">${C.VERSION}</div></div>`;
    const err = m => (document.getElementById('err').textContent = m);
    document.getElementById('btnBackLogin').onclick = () => loginScreen();
    document.getElementById('btnSend').onclick = async () => {
      const email = document.getElementById('fEm').value.trim();
      if (!email) return err('กรอกอีเมล');
      try {
        await authCall('POST', '/request-password-reset', { email, redirectTo: location.origin + location.pathname });
        forgotScreen('ถ้ามีบัญชีนี้อยู่ ระบบได้ส่งลิงก์ไปที่อีเมลแล้ว (อาจอยู่ในกล่องสแปม)', true);
      } catch (e) { err(e.message); }
    };
  }
  function resetScreen(token) {
    app.innerHTML = `<div class="login">
      <div class="login-top"><img class="logo-img" src="assets/logo.png" alt="ใบสั่ง by Monte"><h1 class="login-title">ตั้งรหัสผ่านใหม่</h1></div>
      <div class="login-card">
        ${pwField('id="rPw" placeholder="รหัสผ่านใหม่ (อย่างน้อย 8 ตัวอักษร)" autocomplete="new-password"')}
        ${pwField('id="rPw2" placeholder="ยืนยันรหัสผ่านใหม่" autocomplete="new-password"')}
        <div class="err" id="err"></div>
        <button class="grad-btn" id="btnReset">บันทึกรหัสผ่านใหม่</button>
      </div>
      <div class="login-ver">${C.VERSION}</div></div>`;
    const err = m => (document.getElementById('err').textContent = m);
    document.getElementById('btnReset').onclick = async () => {
      const a = document.getElementById('rPw').value, b = document.getElementById('rPw2').value;
      if (a.length < 8) return err('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
      if (a !== b) return err('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      try {
        await authCall('POST', '/reset-password', { newPassword: a, token });
        history.replaceState(null, '', location.pathname);
        loginScreen('ตั้งรหัสผ่านใหม่แล้ว กรุณาเข้าสู่ระบบ');
      } catch (e) { err(e.message); }
    };
  }
  function signupScreen() {
    shell(`<div class="card">
      <h2>สมัครสมาชิก</h2>
      <input id="nm" placeholder="ชื่อที่แสดง">
      <input id="em" type="email" placeholder="อีเมล" autocomplete="email">
      ${pwField('id="pw" placeholder="รหัสผ่าน (อย่างน้อย 8 ตัว)" autocomplete="new-password"')}
      <div class="err" id="err"></div>
      <button id="btnSign">สมัครสมาชิก</button>
      <button class="ghost" id="btnBack">กลับไปเข้าสู่ระบบ</button>
    </div>`);
    document.getElementById('btnBack').onclick = () => loginScreen();
    document.getElementById('btnSign').onclick = async () => {
      try {
        await authCall('POST', '/sign-up/email', { name: nm.value.trim(), email: em.value.trim(), password: pw.value });
        await start();
      } catch (e) { document.getElementById('err').textContent = e.message; }
    };
    const nm = document.getElementById('nm'), em = document.getElementById('em'), pw = document.getElementById('pw');
  }
  function onboardingScreen(msg = '') {
    shell(`<div class="card">
      <h2>เริ่มต้นใช้งาน</h2>
      <p class="muted">ผู้สร้างบริษัทคนแรกจะเป็นเจ้าของ หรือถ้ามีรหัสเชิญแล้วให้เข้าร่วมด้วยรหัส</p>
      <h2>สร้างบริษัทใหม่</h2>
      <input id="cn" placeholder="ชื่อบริษัท / ร้าน">
      <select id="ct"><option>ร้านอาหาร</option><option>ร้านค้าปลีก</option><option>โรงงาน / ผลิต</option><option>อื่นๆ</option></select>
      <button id="btnCreate">สร้างบริษัท</button>
      <h2>เข้าร่วมด้วยรหัสเชิญ</h2>
      <input id="ic" placeholder="INV-XXXXXXXX">
      <button class="ghost" id="btnJoin">เข้าร่วม</button>
      <div class="err" id="err">${esc(msg)}</div>
      <button class="ghost" id="btnBackW">กลับหน้าต้อนรับ</button>
      <button class="ghost" id="btnOut">ออกจากระบบ</button>
    </div>`);
    const err = m => (document.getElementById('err').textContent = m);
    document.getElementById('btnBackW').onclick = () => welcomeScreen();
    document.getElementById('btnCreate').onclick = async () => {
      try { await rpc('create_organization', { p_name: cn.value, p_type: ct.value, p_phone: '', p_address: '' }); await start(); }
      catch (e) { err(e.message); }
    };
    document.getElementById('btnJoin').onclick = async () => {
      try { await rpc('join_with_invite', { p_code: ic.value }); await start(); }
      catch (e) { err(e.message); }
    };
    document.getElementById('btnOut').onclick = signOut;
    const cn = document.getElementById('cn'), ct = document.getElementById('ct'), ic = document.getElementById('ic');
  }
  function waitingScreen() {
    shell(`<div class="card">
      <h2>${esc(S.current.organizations.name)}</h2>
      <p>รอเจ้าของหรือแอดมินกำหนดบทบาทให้คุณ</p>
      <p class="muted">เมื่อได้รับบทบาทแล้ว กดปุ่มด้านล่างเพื่อรีเฟรช</p>
      <button id="btnRefresh">รีเฟรช</button>
      <button class="ghost" id="btnOut">ออกจากระบบ</button>
    </div>`);
    document.getElementById('btnRefresh').onclick = start;
    document.getElementById('btnOut').onclick = signOut;
  }
  async function homeScreen() {
    const boss = ['owner', 'admin'].includes(S.current.role);
    await loadTeam();
    const orgs = S.memberships.length > 1 ? `<select id="sw">${S.memberships.map(m => `<option value="${m.org_id}" ${m.org_id === S.current.org_id ? 'selected' : ''}>${esc(m.organizations.name)}</option>`).join('')}</select>` : '';
    const members = S.members.map(m => {
      const isMe = m.user_id === S.user.id;
      let action = '';
      if (boss && m.role !== 'owner' && !isMe) {
        action = `<select data-role="${m.user_id}" class="small"><option value="">— ยังไม่กำหนด —</option>${['requester','buyer','admin'].map(r => `<option value="${r}" ${m.role === r ? 'selected' : ''}>${ROLE[r]}</option>`).join('')}</select>`;
      }
      const label = m.role ? ROLE[m.role] : '<span class="chip warn">รอกำหนดบทบาท</span>';
      return `<div class="row"><div class="grow"><b>${esc(m.display_name || 'สมาชิก')}${isMe ? ' (คุณ)' : ''}</b><div class="muted">${m.role ? label : ''}</div>${m.role ? '' : label}</div>${action}</div>`;
    }).join('');
    const invites = S.invites.map(i => `<div class="row"><b class="grow">${esc(i.code)}</b><span class="muted">หมดอายุ ${new Date(i.expires_at).toLocaleDateString('th-TH')}</span></div>`).join('') || '<p class="muted">ยังไม่มีรหัสเชิญที่ใช้ได้</p>';
    shell(`<div class="team-wrap">
      <div class="team-full"><button class="ghost" id="btnBack">← กลับหน้าหลัก</button></div>
      <div class="team-full card">
        <h2>${esc(S.current.organizations.name)}</h2>
        <div class="muted">บทบาทของคุณ: ${esc(ROLE[S.current.role] || '')}</div>
        ${orgs}
      </div>
      ${boss ? `<div class="card team-card"><h2>ทีม (${S.members.length})</h2>${members}</div>
        <div class="card team-card"><h2>เชิญสมาชิก</h2><p class="muted">สร้างรหัสให้ผู้ถูกเชิญ แล้วกรอกที่หน้า “เข้าร่วมด้วยรหัสเชิญ” หลังจากนั้นกำหนดบทบาทที่รายชื่อด้านบน</p>
        <button id="btnInvite">สร้างรหัสเชิญ</button><div id="newCode"></div><h2>รหัสที่ใช้ได้</h2>${invites}</div>` :
        `<div class="card team-full"><p>หน้าจอของ${esc(ROLE[S.current.role])} กำลังอยู่ในขั้นตอนถัดไป (เฟส 2)</p></div>`}
      <div class="card team-full"><button class="ghost" id="btnOut">ออกจากระบบ</button></div>
    </div>`);
    if (boss) {
      document.getElementById('btnInvite').onclick = async () => {
        try { const code = await rpc('create_invite', { p_org: S.current.org_id }); document.getElementById('newCode').innerHTML = `<div class="card"><b>${esc(code)}</b></div>`; await start(); }
        catch (e) { alert(e.message); }
      };
      app.querySelectorAll('select[data-role]').forEach(sel => sel.onchange = async () => {
        if (!sel.value) return;
        try { await rpc('set_member_role', { p_org: S.current.org_id, p_user: sel.dataset.role, p_role: sel.value }); await start(); }
        catch (e) { alert(e.message); }
      });
    }
    const bb = document.getElementById('btnBack'); if (bb) bb.onclick = () => start();
    const sw = document.getElementById('sw');
    if (sw) sw.onchange = () => { S.current = S.memberships.find(m => m.org_id === sw.value); start(); };
    document.getElementById('btnOut').onclick = signOut;
  }
  async function signOut() {
    await authCall('POST', '/sign-out').catch(() => {});
    Object.assign(S, { user: null, token: null, memberships: [], current: null, members: [], invites: [] });
    loginScreen();
  }

  /* ---------- router ---------- */
  const GUIDE_STEPS = [
    'ตอนนี้ยังไม่ต้องทำอะไรก่อน แอปจะไม่บังคับให้สร้างบริษัทหรือใส่รหัสเชิญ',
    'ถ้าคุณเป็นเจ้าของร้านหรือบริษัท กดสร้างบริษัทหรือร้านใหม่',
    'ถ้ามีคนส่งรหัสเชิญ (INV-XXXXXXXX) มาให้ กดมีรหัสเชิญแล้ว แล้วกรอกรหัส',
    'เมื่อเข้าร่วมแล้ว เจ้าของจะกำหนดบทบาทให้ แล้วจึงเข้าใช้งานได้เต็มรูปแบบ',
    'กดปุ่มติดตั้งแอปที่มุมขวาบน จะได้เปิดจากหน้าจอโฮมได้เหมือนแอปทั่วไป'
  ];
  function showGuide() {
    const o = document.createElement('div');
    o.className = 'overlay';
    o.innerHTML = `<div class="sheet guide"><h2>คู่มือเริ่มต้น</h2><ol>${GUIDE_STEPS.map(s => `<li>${esc(s)}</li>`).join('')}</ol><button class="ghost block" id="gClose">ปิด</button></div>`;
    document.body.appendChild(o);
    const close = () => o.remove();
    o.onclick = e => { if (e.target === o) close(); };
    o.querySelector('#gClose').onclick = close;
  }
  function welcomeScreen() {
    shell(`<div class="card">
      <h2>ยินดีต้อนรับ</h2>
      <p class="muted">คุณยังไม่ได้อยู่ในบริษัทหรือร้านใด ดูคู่มือเพื่อรู้ว่าต้องทำอะไรก่อนหลัง</p>
      <button id="btnWGuide">ดูคู่มือการเริ่มต้น</button>
      <button class="ghost" id="btnWCreate">สร้างบริษัทหรือร้านใหม่</button>
      <button class="ghost" id="btnWJoin">มีรหัสเชิญแล้ว</button>
      <button class="ghost" id="btnOut">ออกจากระบบ</button>
    </div>`);
    document.getElementById('btnWGuide').onclick = showGuide;
    document.getElementById('btnWCreate').onclick = () => onboardingScreen();
    document.getElementById('btnWJoin').onclick = () => onboardingScreen();
    document.getElementById('btnOut').onclick = signOut;
    if (!sessionStorage.getItem('bs-guide-seen')) { sessionStorage.setItem('bs-guide-seen', '1'); showGuide(); }
  }

  async function start() {
    const qp = new URLSearchParams(location.search);
    if (qp.get('token')) return resetScreen(qp.get('token'));
    if (qp.get('error')) { history.replaceState(null, '', location.pathname); loginScreen('ลิงก์ตั้งรหัสผ่านไม่ถูกต้องหรือหมดอายุ กรุณาขอใหม่'); return; }
    try {
      if (!(await loadSession())) return loginScreen();
      await refresh();
      if (!S.memberships.length || !S.current) return welcomeScreen();
      if (!S.current.role) return waitingScreen();
      // business screens (phase 2): requester, buyer, owner/admin
      const ctx = {
        org: { id: S.current.org_id, name: S.current.organizations.name, role: S.current.role, displayName: S.current.display_name },
        avatar: await api('/profiles?select=avatar_url&user_id=eq.' + enc(S.user.id)).then(r => (Array.isArray(r) && r[0] && r[0].avatar_url) || null, () => null),
        api, rpc, signOut: () => signOut(), reload: () => start(), openTeam: () => homeScreen(), userEmail: S.user.email || '', userId: S.user.id, raw: JSON.stringify(S.current),
        memberships: S.memberships.map(m => ({ org_id: m.org_id, name: m.organizations.name })),
        switchOrg: orgId => { S.current = S.memberships.find(m => m.org_id === orgId); start(); }
      };
      return window.BIZ.open(ctx);
    } catch (e) {
      // a lost or blocked session must send the user to sign-in, never to the company setup form
      if (/signed in|jwt|token|401|unauthori[sz]ed/i.test(e.message || '')) {
        S.token = null;
        return loginScreen('เซสชันหมดอายุ กรุณาเข้าสู่ระบบอีกครั้ง');
      }
      onboardingScreen(e.message);
    }
  }
  // install prompt: Chrome/Edge fire beforeinstallprompt; iPhone/iPad need the Share menu instead
  let deferredPrompt = null;
  const installBtn = document.getElementById('installBtn');
  const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
  function refreshInstall() { if (installBtn) installBtn.hidden = isStandalone() || !(deferredPrompt || isIOS()); }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; refreshInstall(); });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; refreshInstall(); });
  function toastMsg(text) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = text; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
  if (installBtn) installBtn.onclick = async () => {
    if (deferredPrompt) { deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; refreshInstall(); return; }
    if (isIOS()) {
      const o = document.createElement('div');
      o.className = 'overlay';
      o.innerHTML = '<div class="sheet guide"><h2>ติดตั้งบน iPhone / iPad</h2><ol><li>กดปุ่มแชร์ (ไอคอนสี่เหลี่ยมมีลูกศรชี้ขึ้น) ที่แถบล่างของ Safari</li><li>เลือก "เพิ่มไปยังหน้าจอโฮม"</li><li>กด "เพิ่ม" ที่มุมขวาบน</li></ol><button class="ghost block" id="gClose">ปิด</button></div>';
      document.body.appendChild(o);
      o.onclick = e => { if (e.target === o) o.remove(); };
      o.querySelector('#gClose').onclick = () => o.remove();
      return;
    }
    toastMsg('ใช้ Chrome หรือ Edge เพื่อติดตั้งแอป');
  };
  refreshInstall();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  start();
})();
