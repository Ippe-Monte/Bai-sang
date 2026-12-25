/* ใบสั่ง (BaiSang) by Monte: business screens on real data (phase 2).
   Loaded after app.js. app.js calls window.BIZ.open(ctx) once the user has a role. */
(function () {
  const ICON = {
  list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  box:'<path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/>',
  cart:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/>',
  home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
  history:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  trend:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
  back:'<path d="M15 6l-6 6 6 6"/>',
  logout:'<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4M18 12H9"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  team:'<circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20a7 7 0 0 1 14 0M16 14.5a5 5 0 0 1 6 5"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>',
  moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  store:'<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9h16v11H4z"/><path d="M9 20v-6h6v6"/>',
  camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  fish:'<path d="M2 12c3.5-4.5 8-5.5 12-2.5L20 7v10l-6-2.5C10 17.5 5.5 16.5 2 12z"/><path d="M16 11h.01"/>',
  meat:'<path d="M7 9c-2 0-3 1.5-3 3.5S6 17 9 17h7c2.5 0 4-1.5 4-4.5S18 8 15 8H9z"/><path d="M14 11h.01M11 14h.01"/>',
  leaf:'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>',
  spice:'<path d="M12 3c3 4 5 6 5 10a5 5 0 0 1-10 0c0-4 2-6 5-10z"/>',
  pack:'<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  pdf:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 14h6M9 17h6"/>',
  log:'<path d="M4 6h16M4 12h10M4 18h7"/>',
  send:'<path d="M3 11l18-8-8 18-2-8z"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  eye:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/>'
};
  const VER = window.BAISANG.VERSION;
  const ic = (n, cls = '', size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true">${ICON[n] || ''}</svg>`;

  const MAIN_ICON = { 'อาหารทะเล': 'fish', 'เนื้อสัตว์': 'meat', 'ผัก': 'leaf', 'เครื่องปรุง': 'spice', 'ของใช้': 'pack' };
  const PRIV = [['ค่าแรง', 'พนักงาน'], ['ค่าไฟ', 'สาธารณูปโภค'], ['ค่าน้ำ', 'สาธารณูปโภค'], ['ค่าโทรศัพท์', 'อินเทอร์เน็ต']];
  const TH_MONTH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  // soft ingredient line drawings behind the business screens (about 10% visible)
  const DECO_SVG = '<g transform="translate(60 90) rotate(-12) scale(2.2) translate(-50 -50)"><path d="M8 50C24 26 52 24 68 42L92 28L86 50L92 72L68 58C52 76 24 74 8 50Z"/><circle cx="26" cy="46" r="2.6"/></g><g transform="translate(420 70) rotate(8) scale(2.0) translate(-50 -50)"><path d="M50 12C82 30 86 70 50 90C14 70 18 30 50 12Z"/><path d="M50 18V84M50 40L34 52M50 40L66 52M50 60L36 70M50 60L64 70"/></g><g transform="translate(800 80) rotate(30) scale(2.0) translate(-50 -50)"><path d="M66 14C58 34 50 56 38 84C36 90 44 92 46 86C60 60 74 36 82 18Z"/><path d="M66 14C70 8 76 8 80 12"/></g><g transform="translate(110 380) rotate(-6) scale(2.4) translate(-50 -50)"><path d="M12 44C16 22 48 16 70 24C88 32 90 60 80 74C68 90 34 90 20 76C12 68 10 56 12 44Z"/><path d="M26 46C40 38 56 40 70 48"/><path d="M26 66C36 60 48 60 56 66"/></g><g transform="translate(760 360) rotate(6) scale(2.0) translate(-50 -50)"><rect x="36" y="38" width="28" height="54" rx="7"/><path d="M40 28h20v10H40z"/><path d="M42 50h16M42 60h16M42 70h16"/></g><g transform="translate(430 410) rotate(0) scale(2.2) translate(-50 -50)"><ellipse cx="38" cy="40" rx="26" ry="20" transform="rotate(-35 38 40)"/><path d="M56 56L80 80"/><circle cx="84" cy="84" r="5"/><circle cx="90" cy="76" r="5"/></g><g transform="translate(60 700) rotate(-8) scale(1.8) translate(-50 -50)"><ellipse cx="50" cy="54" rx="26" ry="34"/><path d="M36 40q6-8 14-6"/></g><g transform="translate(820 660) rotate(-10) scale(2.0) translate(-50 -50)"><rect x="34" y="44" width="32" height="48" rx="9"/><path d="M44 44V26H56V44"/><rect x="40" y="14" width="20" height="12" rx="3"/><path d="M40 68h20"/></g><g transform="translate(400 700) rotate(-4) scale(2.0) translate(-50 -50)"><path d="M18 72C26 40 60 26 84 34"/><path d="M84 34l8-6M84 34l4 10"/><path d="M30 60l8-6M42 50l8-6M54 42l8-6"/></g><g transform="translate(170 880) rotate(14) scale(2.0) translate(-50 -50)"><path d="M50 12C82 30 86 70 50 90C14 70 18 30 50 12Z"/><path d="M50 18V84M50 40L34 52M50 40L66 52M50 60L36 70M50 60L64 70"/></g><g transform="translate(780 900) rotate(160) scale(1.8) translate(-50 -50)"><path d="M8 50C24 26 52 24 68 42L92 28L86 50L92 72L68 58C52 76 24 74 8 50Z"/><circle cx="26" cy="46" r="2.6"/></g><g transform="translate(520 930) rotate(20) scale(1.6) translate(-50 -50)"><ellipse cx="38" cy="40" rx="26" ry="20" transform="rotate(-35 38 40)"/><path d="M56 56L80 80"/><circle cx="84" cy="84" r="5"/><circle cx="90" cy="76" r="5"/></g>';
  const TABS = {
    requester: [['list', 'ใบสั่งวันนี้', 'list'], ['orders', 'ประวัติ', 'receipt'], ['master', 'คลังสินค้า', 'box'], ['profile', 'โปรไฟล์', 'user']],
    buyer: [['market', 'ไปซื้อของ', 'cart'], ['history', 'ประวัติบิล', 'receipt'], ['profile', 'โปรไฟล์', 'user']],
    owner: [['overview', 'ภาพรวม', 'home'], ['lists', 'ใบสั่ง', 'list'], ['expenses', 'รายจ่าย', 'receipt'], ['bills', 'ประวัติการสั่งซื้อ', 'list'], ['master', 'สินค้า Master', 'tag'], ['profile', 'โปรไฟล์', 'user']],
  };
  TABS.admin = TABS.owner;
  const ROLE_LABEL = { requester: 'แม่ครัว (ผู้สั่งซื้อ)', buyer: 'คนไปซื้อของ (Blind Mode)', owner: 'เจ้าของร้าน', admin: 'แอดมิน' };

  let C = null;                       // context from app.js
  let bound = false;
  const D = { list: null, items: [], master: [], prices: {}, lists: [], subItems: [], hist: [], exp: [], watch: [], cats: [], orders: [], allOrders: [], openItems: [], bills: [], members: [], invites: [], newCode: null, listStats: {} };
  const TEAM_ROLE = { owner: 'เจ้าของ', admin: 'แอดมิน', requester: 'แม่ครัว (ผู้สั่งซื้อ)', buyer: 'คนไปซื้อของ' };
  const U = { page: 'list', sub: null, q: '', mainF: 'ทั้งหมด', stF: 'all', expF: 'all', month: null, billCtx: null };

  /* ---------- helpers ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => '฿' + Number(n || 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const qtyTxt = n => Number(n || 0).toLocaleString('th-TH', { maximumFractionDigits: 2 });
  const pad = n => String(n).padStart(2, '0');
  const localDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const role = () => C.org.role;
  const isBoss = () => role() === 'owner' || role() === 'admin';
  const mainOf = i => i.main || 'อื่นๆ';
  const activeCats = () => D.cats.filter(c => !c.archived).map(c => c.name);
  const catOrder = () => D.cats.map(c => c.name);
  const val = id => (document.getElementById(id) || {}).value || '';
  const timeOf = t => t ? new Date(t).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) : '-';
  const empty = msg => `<div class="empty">${esc(msg)}</div>`;
  const sumOf = arr => arr.reduce((s, e) => s + Number(e.amount || 0), 0);
  const toast = msg => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 1800); };
  const closeSheet = () => { const o = document.getElementById('overlay'); if (o) o.remove(); };
  function sheet(html) {
    closeSheet();
    const o = document.createElement('div'); o.className = 'overlay'; o.id = 'overlay';
    o.innerHTML = `<div class="sheet" role="dialog"><div class="grab"></div>${html}</div>`;
    o.addEventListener('click', e => { if (e.target === o) closeSheet(); });
    document.body.appendChild(o);
  }
  function groupBy(arr, fn) {
    const g = {};
    arr.forEach(x => { const k = fn(x); (g[k] = g[k] || []).push(x); });
    return g;
  }
  function groupList(items, rowFn) {
    const g = groupBy(items, mainOf);
    const order = catOrder().concat(Object.keys(g).filter(k => !catOrder().includes(k)));
    return order.filter(m => g[m]).map(m =>
      `<div class="grp"><div class="mainhead">${ic(MAIN_ICON[m] || 'pack', '', 16)}${esc(m)}</div><div class="rows">${g[m].map(rowFn).join('')}</div></div>`
    ).join('');
  }
  const findItem = id => D.items.find(x => x.id === id) || D.subItems.find(x => x.id === id);
  const locked = i => {
    if (isBoss()) return false;
    if (role() === 'requester') return !!i.checked;
    return i.status === 'completed';
  };
  const statusTag = i => i.status === 'completed' ? `<span class="tag ok">${fmt(i.actual)}</span>`
    : i.status === 'pending' ? '<span class="tag warn">รอลงราคา</span>' : '';
  const qtyField = v => `<label class="lbl">จำนวน</label><div class="stepper"><button class="ghost" data-act="step" data-d="-1">−</button><input id="qty" type="number" step="any" min="0.01" value="${esc(v)}" inputmode="decimal"><button class="ghost" data-act="step" data-d="1">+</button></div>`;

  /* ---------- data ---------- */
  async function load() {
    const O = C.org.id;
    if (!O) throw new Error('ไม่พบรหัสบริษัท (ข้อมูล: ' + C.raw + ')');
    if (role() === 'requester') await C.rpc('open_list', { p_org: O });
    // open orders: the kitchen's unsent draft, plus every sent order still waiting to be bought
    const open = await C.api(`/shopping_lists?select=*&org_id=eq.${O}&status=eq.open&order=created_at.asc`);
    D.list = role() === 'requester' ? (open.find(l => !l.sent) || null) : null;
    D.items = D.list ? await C.api(`/shopping_items?select=*&list_id=eq.${D.list.id}&order=created_at`) : [];
    D.orders = open.filter(l => l.sent);
    D.openItems = D.orders.length && role() !== 'requester'
      ? await C.api(`/shopping_items?select=list_id,actual&org_id=eq.${O}&list_id=in.(${D.orders.map(o => o.id).join(',')})`)
      : [];
    D.cats = await C.api(`/categories?select=id,name,sort,archived&org_id=eq.${O}&order=sort`);
    D.master = await C.api(`/master_items?select=id,name,main,sub,unit&org_id=eq.${O}&archived=eq.false&order=main,name`);
    D.prices = {};
    if (isBoss()) {
      (await C.api(`/master_prices?select=master_item_id,base_price&org_id=eq.${O}`))
        .forEach(r => { D.prices[r.master_item_id] = r.base_price; });
    }
  }
  async function pageData() {
    const O = C.org.id;
    if (U.page === 'history') {
      D.hist = await C.api(`/shopping_lists?select=id,order_no,list_date,total,vat,closed_at&org_id=eq.${O}&status=eq.completed&order=closed_at.desc&limit=60`);
    }
    if (U.page === 'orders') {
      D.allOrders = await C.api(`/shopping_lists?select=id,order_no,list_date,sent_at,status,total,vat&org_id=eq.${O}&sent=eq.true&order=sent_at.desc&limit=200`);
    }
    if (U.page === 'market' && U.sub) {
      D.list = (D.orders || []).find(o => o.id === U.sub) || null;
      D.items = D.list ? await C.api(`/shopping_items?select=*&list_id=eq.${U.sub}&order=created_at`) : [];
    }
    if (U.page === 'lists') {
      D.lists = await C.api(`/shopping_lists?select=id,order_no,list_date,status,sent,vat,total&org_id=eq.${O}&order=list_date.desc,created_at.desc&limit=60`);
      const stats = await C.api(`/shopping_items?select=list_id,checked&org_id=eq.${O}&limit=5000`);
      D.listStats = {};
      stats.forEach(i => { const s = D.listStats[i.list_id] || (D.listStats[i.list_id] = { n: 0, c: 0 }); s.n++; if (i.checked) s.c++; });
      if (U.sub) D.subItems = await C.api(`/shopping_items?select=*&list_id=eq.${U.sub}&order=created_at`);
    }
    if (U.page === 'team') {
      D.members = await C.api(`/memberships?select=user_id,display_name,role&org_id=eq.${O}&order=joined_at`);
      D.invites = await C.api(`/invites?select=code,expires_at&org_id=eq.${O}&used_at=is.null&order=created_at.desc`);
    }
    if (U.page === 'overview' || U.page === 'expenses' || U.page === 'bills') await loadMonth();
  }
  async function loadMonth() {
    const m = U.month || localDate().slice(0, 7);
    U.month = m;
    const [y, mo] = m.split('-').map(Number);
    const next = new Date(y, mo, 1);
    const end = `${next.getFullYear()}-${pad(next.getMonth() + 1)}-01`;
    D.exp = await C.api(`/expenses?select=*&org_id=eq.${C.org.id}&expense_date=gte.${m}-01&expense_date=lt.${end}&order=expense_date.desc`);
    D.bills = await C.api(`/shopping_lists?select=id,order_no,list_date,total,vat,status,closed_at&org_id=eq.${C.org.id}&status=eq.completed&list_date=gte.${m}-01&list_date=lt.${end}&order=list_date.desc,closed_at.desc`);
    if (U.page === 'overview') D.watch = await C.rpc('price_watch', { p_org: C.org.id });
  }
  async function refresh() {
    try { await load(); await pageData(); } catch (e) { toast(e.message); }
  }
  // run a write, then reload data and re-render; closes any open sheet first
  async function run(fn, okMsg) {
    try { await fn(); if (okMsg) toast(okMsg); }
    catch (e) { toast(e.message || 'ทำรายการไม่สำเร็จ'); }
    closeSheet();
    await refresh();
    render();
  }

  /* ---------- sheets ---------- */
  function itemSheet(id) {
    const i = findItem(id); if (!i) return;
    if (locked(i)) return sheet(`<h2>${esc(i.name)}</h2><p class="muted">รายการนี้ถูกซื้อแล้ว แก้ไขไม่ได้</p><button class="ghost block" data-act="closeSheet">ปิด</button>`);
    sheet(`<h2>${esc(i.name)}</h2><div class="muted">${esc(mainOf(i))}${i.sub ? ' · ' + esc(i.sub) : ''}</div>
      ${qtyField(i.qty)}
      <div class="stack">
        <button class="block" data-act="saveQty" data-id="${i.id}">บันทึกจำนวน</button>
        <button class="ghost block" data-act="delItem" data-id="${i.id}">ลบรายการ</button>
        <button class="ghost block" data-act="closeSheet">ปิด</button>
      </div>`);
  }
  function addSheet(id) {
    const m = D.master.find(x => x.id === id); if (!m) return;
    sheet(`<h2>${esc(m.name)}</h2><div class="muted">${esc(m.sub || '')} · ${esc(m.unit)}</div>
      ${qtyField(1)}
      <div class="stack"><button class="block" data-act="addFromSheet" data-id="${m.id}">เพิ่มลงใบสั่งวันนี้</button>
      <button class="ghost block" data-act="closeSheet">ยกเลิก</button></div>`);
  }
  function customSheet() {
    sheet(`<h2>เพิ่มรายการพิเศษ</h2><p class="muted">สินค้าที่ไม่มีในคลัง ระบบจะบันทึกไว้ในใบสั่งวันนี้</p>
      <label class="lbl">ชื่อสินค้า</label><input id="cName" placeholder="เช่น มะนาว">
      <label class="lbl">หมวดหลัก</label><select id="cMain">${activeCats().map(x => `<option>${esc(x)}</option>`).join('')}</select>
      <label class="lbl">ประเภทย่อย (ไม่บังคับ)</label><input id="cSub">
      <label class="lbl">หน่วย</label><input id="cUnit" value="ชิ้น">
      ${qtyField(1)}
      <div class="stack"><button class="block" data-act="saveCustom">เพิ่มรายการ</button>
      <button class="ghost block" data-act="closeSheet">ยกเลิก</button></div>`);
  }
  function priceSheet(id) {
    const i = findItem(id); if (!i) return;
    const base = isBoss() && i.master_item_id ? D.prices[i.master_item_id] : null;
    const editable = isBoss() || i.status !== 'completed';
    const body = editable
      ? `<label class="lbl">ราคาที่จ่ายจริงรวมทั้งรายการ (บาท)</label>
         <input id="price" type="number" step="0.01" min="0" inputmode="decimal" value="${i.actual ?? ''}">
         <div class="stack">
           <button class="block" data-act="savePrice" data-id="${i.id}">บันทึกราคา</button>
           ${i.checked ? `<button class="ghost block" data-act="untick" data-id="${i.id}">ยกเลิกการซื้อ</button>` : ''}
           <button class="ghost block" data-act="closeSheet">ลงราคาทีหลัง</button>
         </div>`
      : `<p class="muted">ลงราคาแล้ว ${fmt(i.actual)} แก้ไขไม่ได้</p><button class="ghost block" data-act="closeSheet">ปิด</button>`;
    sheet(`<h2>${esc(i.name)}</h2><div class="muted">จำนวน ${qtyTxt(i.qty)} ${esc(i.unit)}${base != null ? ' · ราคาตั้งต้น ' + fmt(base) : ''}</div>${body}`);
  }
  function catSheet() {
    const rows = D.cats.map((c, k) => `<div class="cat-row">
        <input id="cat-${c.id}" value="${esc(c.name)}" ${c.archived ? 'disabled' : ''}>
        <button class="ghost small" data-act="catSave" data-id="${c.id}">บันทึก</button>
        <button class="ghost small" data-act="catMove" data-id="${c.id}" data-d="-1" ${k === 0 ? 'disabled' : ''}>▲</button>
        <button class="ghost small" data-act="catMove" data-id="${c.id}" data-d="1" ${k === D.cats.length - 1 ? 'disabled' : ''}>▼</button>
        <button class="ghost small" data-act="catArchive" data-id="${c.id}" data-on="${c.archived ? 0 : 1}">${c.archived ? 'เปิดใช้' : 'ซ่อน'}</button>
      </div>`).join('');
    sheet(`<h2>หมวดหลัก</h2>
      <p class="muted">หมวดที่ซ่อนจะไม่ขึ้นให้เลือกตอนเพิ่มสินค้า แต่สินค้าเดิมยังแสดงอยู่ ชื่อที่เปลี่ยนจะอัปเดตกับสินค้าทั้งหมดอัตโนมัติ</p>
      ${rows || '<p class="muted">ยังไม่มีหมวด</p>'}
      <label class="lbl">เพิ่มหมวดใหม่</label>
      <div class="cat-row"><input id="cat-new" placeholder="ชื่อหมวด"><button class="small" data-act="catAdd">เพิ่ม</button></div>
      <div class="stack"><button class="ghost block" data-act="closeSheet">ปิด</button></div>`);
  }
  function masterSheet(id) {
    const m = id ? D.master.find(x => x.id === id) : null;
    const base = m && D.prices[m.id] != null ? D.prices[m.id] : '';
    sheet(`<h2>${m ? 'แก้ไขสินค้า Master' : 'สินค้า Master ใหม่'}</h2>
      <label class="lbl">ชื่อสินค้า</label><input id="mName" value="${esc(m ? m.name : '')}">
      <label class="lbl">หมวดหลัก</label><select id="mMain">${activeCats().map(x => `<option ${m && m.main === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
      <label class="lbl">ประเภทย่อย</label><input id="mSub" value="${esc((m && m.sub) || '')}">
      <label class="lbl">หน่วย</label><input id="mUnit" value="${esc(m ? m.unit : 'ชิ้น')}">
      <label class="lbl">ราคาตั้งต้น (บาท)</label><input id="mBase" type="number" step="0.01" min="0" inputmode="decimal" value="${base}">
      <div class="stack"><button class="block" data-act="saveMaster" data-id="${m ? m.id : ''}">บันทึก</button>
      <button class="ghost block" data-act="closeSheet">ยกเลิก</button></div>`);
  }
  function expSheet() {
    const opts = PRIV.map(([t, s]) => `<option data-sub="${esc(s)}">${esc(t)}</option>`).join('') + '<option data-sub="อื่นๆ">อื่นๆ</option>';
    sheet(`<h2>บันทึกรายจ่ายลับ</h2><p class="muted">เห็นได้เฉพาะเจ้าของและแอดมิน</p>
      <label class="lbl">หมวด</label><select id="eCat">${opts}</select>
      <label class="lbl">ชื่อรายการ (ไม่บังคับ)</label><input id="eTitle" placeholder="เช่น ค่าไฟเดือนนี้">
      <label class="lbl">จำนวนเงิน (บาท)</label><input id="eAmt" type="number" step="0.01" min="0" inputmode="decimal">
      <label class="lbl">วันที่</label><input id="eDate" type="date" value="${localDate()}">
      <div class="stack"><button class="block" data-act="saveExp">บันทึก</button>
      <button class="ghost block" data-act="closeSheet">ยกเลิก</button></div>`);
  }

  /* ---------- bill ---------- */
  function totals(items, vat) {
    const sub = items.reduce((s, i) => s + (i.actual != null ? Number(i.actual) : 0), 0);
    const v = vat ? Math.round(sub * 0.07 * 100) / 100 : 0;
    return { sub, vat: v, total: Math.round((sub + v) * 100) / 100 };
  }
  function billHtml(L, items) {
    const t = totals(items, !!L.vat);
    const rows = groupList(items, i => `<div class="li"><div class="grow"><b>${esc(i.name)}</b><div class="muted">${qtyTxt(i.qty)} ${esc(i.unit)}</div></div>
      <div>${i.actual == null ? '<span class="muted">รอลงราคา</span>' : fmt(i.actual)}</div></div>`);
    return `<h2>สรุปบิล · ${esc(L.order_no || L.list_date)}</h2><div class="bill-list">${rows || '<p class="muted">ยังไม่มีรายการ</p>'}</div>
      <div class="sumrow"><span>ยอดก่อนภาษี</span><b>${fmt(t.sub)}</b></div>
      <div class="sumrow"><span>${L.vat ? 'VAT 7%' : 'ไม่มี VAT'}</span><b>${L.vat ? fmt(t.vat) : '-'}</b></div>
      <div class="sumrow big"><span>ยอดรวม</span><b>${fmt(t.total)}</b></div>`;
  }
  function openBill(L, items, readonly) {
    if (!L) return toast('ไม่พบใบสั่งนี้');
    U.billCtx = { L, items };
    const canAct = !readonly && (role() === 'buyer' || isBoss()) && L.status === 'open';
    sheet(`${billHtml(L, items)}
      <div class="stack">
        ${canAct ? `<button class="ghost block" data-act="toggleVat" data-id="${L.id}">${L.vat ? 'เอา VAT ออก' : 'คิด VAT 7%'}</button>` : ''}
        ${canAct ? `<button class="block" data-act="closeList" data-id="${L.id}">ปิดงานและลงรายจ่าย</button>` : ''}
        ${role() !== 'requester' ? '<button class="block" data-act="printBill">พิมพ์บิล</button><button class="ghost block" data-act="pdf">ดาวน์โหลด PDF</button>' : ''}
        <button class="ghost block" data-act="closeSheet">ปิด</button>
      </div>`);
  }
  // after summing: the same bill with print and PDF (flow: summary, PDF, print)
  function printSheet(L, items) {
    U.billCtx = { L, items };
    sheet(`${billHtml(L, items)}
      <div class="stack">
        <button class="block" data-act="printBill">พิมพ์บิล</button>
        <button class="ghost block" data-act="pdf">ดาวน์โหลด PDF</button>
        <button class="ghost block" data-act="closeSheet">ปิด</button>
      </div>`);
  }
  /* minimal PDF 1.4 writer and bill image (same layout as the approved mockup) */
  function drawBillCanvas(L, items) {
    const groups = Object.entries(groupBy(items, mainOf));
    const rows = groups.reduce((n, [, a]) => n + 1 + a.length, 0) || 1;
    const W = 620, H = 330 + rows * 34 + 170;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    const F = px => `${px}px "Noto Sans Thai", Tahoma, Arial, sans-serif`;
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#0F172A'; g.textAlign = 'center';
    g.font = F(28); g.fillText(C.org.name, W / 2, 60);
    g.fillStyle = '#64748B'; g.font = F(16); g.fillText('บิลรายจ่าย · ' + (L.order_no || 'ใบสั่ง') + ' · ' + L.list_date + ' · ' + VER, W / 2, 92);
    let y = 130;
    g.strokeStyle = '#CBD5E1'; g.beginPath(); g.moveTo(40, y); g.lineTo(W - 40, y); g.stroke(); y += 30;
    g.fillStyle = '#334155'; g.font = F(16); g.textAlign = 'left';
    g.fillText('รายการ', 40, y); g.textAlign = 'right'; g.fillText('จำนวน', W - 170, y); g.fillText('ยอด (บาท)', W - 40, y); y += 14;
    g.beginPath(); g.moveTo(40, y); g.lineTo(W - 40, y); g.stroke(); y += 24;
    groups.forEach(([main, arr]) => {
      g.fillStyle = '#0F172A'; g.font = F(17); g.textAlign = 'left'; g.fillText(main, 40, y); y += 34;
      arr.forEach(i => {
        g.fillStyle = '#0F172A'; g.font = F(16); g.textAlign = 'left';
        g.fillText('  ' + i.name + (i.actual == null ? ' (รอลงราคา)' : ''), 40, y);
        g.textAlign = 'right'; g.fillText(qtyTxt(i.qty) + ' ' + i.unit, W - 170, y);
        g.fillText(i.actual == null ? '-' : fmt(i.actual).replace('฿', ''), W - 40, y);
        y += 34;
      });
    });
    const t = totals(items, !!L.vat);
    y += 10; g.beginPath(); g.moveTo(40, y); g.lineTo(W - 40, y); g.stroke(); y += 34;
    g.fillStyle = '#0F172A'; g.font = F(17); g.textAlign = 'left';
    g.fillText('ยอดก่อนภาษี', 40, y); g.textAlign = 'right'; g.fillText(fmt(t.sub), W - 40, y); y += 32;
    g.textAlign = 'left'; g.fillText(L.vat ? 'VAT 7%' : 'ไม่มี VAT', 40, y); g.textAlign = 'right'; g.fillText(L.vat ? fmt(t.vat) : '-', W - 40, y); y += 36;
    g.font = F(22); g.textAlign = 'left'; g.fillText('ยอดรวม', 40, y); g.textAlign = 'right'; g.fillText(fmt(t.total), W - 40, y);
    g.fillStyle = '#94A3B8'; g.font = F(12); g.textAlign = 'center'; g.fillText('สร้างจากแอป ใบสั่ง (BaiSang by Monte)', W / 2, H - 30);
    return c;
  }
  /* ---- minimal PDF 1.4 writer: one page, one JPEG image ---- */
function makePdf(jpegBytes, W, H){
  const enc = s => new TextEncoder().encode(s);
  const o1 = '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n';
  const o2 = '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n';
  const o3 = `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`;
  const o4h = `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`;
  const o4t = '\nendstream\nendobj\n';
  const content = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
  const o5 = `5 0 obj\n<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj\n`;
  const head = enc('%PDF-1.4\n');
  const segs = [enc(o1), enc(o2), enc(o3), enc(o4h), jpegBytes, enc(o4t), enc(o5)];
  let pos = head.length; const offs = [];
  offs.push(pos); pos += segs[0].length;
  offs.push(pos); pos += segs[1].length;
  offs.push(pos); pos += segs[2].length;
  offs.push(pos); pos += segs[3].length + segs[4].length + segs[5].length;
  offs.push(pos); pos += segs[6].length;
  let xref = 'xref\n0 6\n0000000000 65535 f \n';
  offs.forEach(o => { xref += String(o).padStart(10,'0') + ' 00000 n \n'; });
  const tail = enc(xref + `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${pos}\n%%EOF\n`);
  const all = [head, ...segs, tail];
  const total = all.reduce((s,p)=>s+p.length, 0);
  const out = new Uint8Array(total); let o = 0;
  all.forEach(p => { out.set(p, o); o += p.length; });
  return new Blob([out], {type:'application/pdf'});
}
  function billPdf(L, items) {
    const c = drawBillCanvas(L, items);
    const b64 = c.toDataURL('image/jpeg', 0.92).split(',')[1];
    const bin = atob(b64); const bytes = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
    return makePdf(bytes, c.width, c.height);
  }
  function downloadBill() {
    const { L, items } = U.billCtx;
    const url = URL.createObjectURL(billPdf(L, items));
    const a = document.createElement('a'); a.href = url; a.download = 'BaiSang-' + (L.order_no || L.list_date) + '.pdf';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  // opens the PDF in a new tab; the phone's viewer or browser then prints it
  function printBill() {
    const { L, items } = U.billCtx;
    const url = URL.createObjectURL(billPdf(L, items));
    const w = window.open(url, '_blank');
    if (!w) { toast('เบราว์เซอร์บล็อกหน้าต่างใหม่ กดดาวน์โหลด PDF แทน'); return; }
    setTimeout(() => { try { w.print(); } catch (_) {} }, 1500);
    setTimeout(() => URL.revokeObjectURL(url), 120000);
  }
  // summary: close the order (every item must have a price), then show the bill to print
  async function closeAndPrint(id) {
    try { await C.rpc('close_list', { p_list: id, p_vat: !!(D.list && D.list.vat) }); }
    catch (e) { toast(e.message || 'สรุปบิลไม่สำเร็จ'); return; }
    closeSheet();
    U.sub = null; U.page = 'market';
    await refresh();
    const L = (await C.api(`/shopping_lists?select=*&id=eq.${id}`))[0];
    const items = await C.api(`/shopping_items?select=*&list_id=eq.${id}&order=created_at`);
    render();
    if (L) printSheet(L, items);
  }

  /* ---------- pages ---------- */
  function pgList() {
    const L = D.list, items = D.items;
    const sent = !!(L && L.sent);
    const inList = new Set(items.map(i => i.master_item_id));
    const cat = U.mainF;
    const countOf = c => c === 'ทั้งหมด' ? items.length : items.filter(i => mainOf(i) === c).length;
    const tabs = `<div class="pills">${['ทั้งหมด', ...catOrder()].map(c => `<button class="${cat === c ? 'on' : ''}" data-act="setMainF" data-v="${esc(c)}">${esc(c)} ${countOf(c)}</button>`).join('')}</div>`;
    const pool = D.master.filter(m => !inList.has(m.id) && (cat === 'ทั้งหมด' || m.main === cat));
    const chips = pool.slice(0, 9)
      .map(m => `<button class="quick-btn" data-act="quickAdd" data-id="${m.id}" title="${esc(m.name)}">${ic('plus', '', 14)}<span>${esc(m.name)}</span></button>`).join('');
    const rowFn = i => `<div class="li" data-act="itemSheet" data-id="${i.id}">
        <div class="grow"><b>${esc(i.name)}</b><div class="muted">${esc(i.sub || '')}${i.sub ? ' · ' : ''}${qtyTxt(i.qty)} ${esc(i.unit)}</div></div>
        ${i.checked ? `<span class="tag ok">${ic('lock', '', 14)}ซื้อแล้ว</span>` : ''}</div>`;
    const shown = cat === 'ทั้งหมด' ? items : items.filter(i => mainOf(i) === cat);
    const rows = shown.length
      ? (cat === 'ทั้งหมด' ? groupList(shown, rowFn) : `<div class="grp"><div class="rows">${shown.map(rowFn).join('')}</div></div>`)
      : empty(cat === 'ทั้งหมด' ? 'ยังไม่มีรายการในใบสั่งวันนี้ กดเพิ่มจากคลังหรือรายการด่วนด้านบน' : 'ยังไม่มีรายการในหมวดนี้');
    return `<div class="status-line"><span class="tag ${sent ? 'ok' : ''}">${sent ? 'ส่งให้คนไปซื้อแล้ว' : 'ยังไม่ส่ง'}</span></div>
      ${tabs}
      <div class="quick"><div class="quick-hd">รายการลัด</div>
        <div class="quick-grid">${chips || '<span class="muted">เพิ่มสินค้าในหมวดนี้ครบแล้ว</span>'}</div></div>
      ${rows}
      <div class="bottombar">
        <button class="ghost" data-act="customSheet">+ รายการพิเศษ</button>
        ${sent ? '' : `<button data-act="send" ${items.length ? '' : 'disabled'}>ส่งให้คนไปซื้อ</button>`}
      </div>`;
  }
  function pgMaster() {
    const q = U.q.trim().toLowerCase();
    const list = D.master.filter(m => !q || m.name.toLowerCase().includes(q) || (m.sub || '').toLowerCase().includes(q));
    const boss = isBoss();
    const row = m => `<div class="li" data-act="${boss ? 'masterSheet' : 'addSheet'}" data-id="${m.id}">
      <div class="grow"><b>${esc(m.name)}</b><div class="muted">${esc(m.sub || '')}${m.sub ? ' · ' : ''}${esc(m.unit)}</div></div>
      ${boss ? `<div class="price">${D.prices[m.id] != null ? fmt(D.prices[m.id]) : '-'}</div>` : ''}</div>`;
    return `<input class="search" data-input="q" placeholder="ค้นหาสินค้า" value="${esc(U.q)}">
      ${list.length ? groupList(list, row) : empty('ไม่พบสินค้า')}
      ${boss ? '<div class="bottombar"><button class="ghost" data-act="catSheet">หมวดหลัก</button><button data-act="masterSheet" data-id="">+ เพิ่มสินค้า Master</button></div>' : ''}`;
  }
  function pgMarket() {
    if (U.sub) return marketDetail();
    const orders = D.orders || [];
    if (!orders.length) return empty('ยังไม่มีคำสั่งซื้อที่ส่งมา');
    return orders.map(o => {
      const its = (D.openItems || []).filter(i => i.list_id === o.id);
      const left = its.filter(i => i.actual == null).length;
      return `<div class="li" data-act="openOrder" data-id="${o.id}">
        <div class="grow"><b>${esc(o.order_no || 'ใบสั่ง')}</b><div class="muted">ส่งเมื่อ ${timeOf(o.sent_at)} · ${its.length} รายการ</div></div>
        ${left ? `<span class="tag warn">ค้างลงราคา ${left}</span>` : '<span class="tag ok">ลงราคาครบ</span>'}</div>`;
    }).join('');
  }
  function marketDetail() {
    const L = D.list;
    if (!L) return empty('ไม่พบคำสั่งนี้ (อาจสรุปบิลไปแล้ว)');
    const stOpts = [['all', 'ทั้งหมด'], ['unpriced', 'ยังไม่ซื้อ'], ['pending', 'รอลงราคา'], ['completed', 'ลงราคาแล้ว']];
    const list = D.items.filter(i => (U.stF === 'all' || i.status === U.stF) && (U.mainF === 'ทั้งหมด' || mainOf(i) === U.mainF));
    const row = i => `<div class="li buy-row">
      <button class="tick ${i.checked ? 'on' : ''}" data-act="${locked(i) && !isBoss() ? 'priceSheet' : 'tick'}" data-id="${i.id}" aria-label="ซื้อแล้ว">${i.checked ? ic('check', '', 16) : ''}</button>
      <div class="grow" data-act="${i.checked ? 'priceSheet' : 'tick'}" data-id="${i.id}"><b>${esc(i.name)}</b>
        <div class="muted">${qtyTxt(i.qty)} ${esc(i.unit)}${i.sub ? ' · ' + esc(i.sub) : ''}</div></div>
      <button class="ghost small" data-act="qtySheet" data-id="${i.id}" ${i.status === 'completed' ? 'disabled' : ''}>จำนวน</button>
      ${statusTag(i)}</div>`;
    const total = D.items.reduce((s, i) => s + (i.actual != null ? Number(i.actual) : 0), 0);
    const left = D.items.filter(i => i.actual == null).length;
    const checked = D.items.filter(i => i.checked).length;
    return `<div class="status-line"><span class="tag ${left ? 'warn' : 'ok'}">${esc(L.order_no || '')} · ${left ? 'ค้างลงราคา ' + left + ' รายการ' : 'ลงราคาครบแล้ว'}</span></div>
      <div class="pills">${stOpts.map(([k, l]) => `<button class="${U.stF === k ? 'on' : ''}" data-act="setStF" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="pills">${['ทั้งหมด', ...catOrder()].map(m => `<button class="${U.mainF === m ? 'on' : ''}" data-act="setMainF" data-v="${esc(m)}">${esc(m)}</button>`).join('')}</div>
      ${list.length ? groupList(list, row) : empty('ไม่มีรายการในตัวกรองนี้')}
      <div class="bottombar"><div><div class="muted">ซื้อแล้ว ${checked}/${D.items.length} รายการ</div><b>${fmt(total)}</b></div>
      <button data-act="billSheet" ${left ? 'disabled' : ''}>${left ? 'ค้างอีก ' + left + ' รายการ' : 'สรุปบิล'}</button></div>`;
  }
  // kitchen view of sent orders: number, date, bought or not (no prices)
  function pgOrders() {
    const list = D.allOrders || [];
    if (!list.length) return empty('ยังไม่มีประวัติการสั่ง กดส่งใบสั่งจากหน้าใบสั่งวันนี้');
    const byDay = groupBy(list, o => o.list_date);
    return Object.keys(byDay).sort().reverse().map(day => `<div class="grp"><div class="mainhead">${esc(day)}</div><div class="rows">${
      byDay[day].map(o => `<div class="li" data-act="orderDetail" data-id="${o.id}">
        <div class="grow"><b>${esc(o.order_no || 'ใบสั่ง')}</b><div class="muted">ส่งเมื่อ ${timeOf(o.sent_at)}</div></div>
        ${o.status === 'completed' ? '<span class="tag ok">ซื้อแล้ว</span>' : '<span class="tag warn">รอซื้อ</span>'}</div>`).join('')
    }</div></div>`).join('');
  }
  function pgHistory() {
    if (!D.hist.length) return empty('ยังไม่มีบิลที่ปิดงานแล้ว');
    return D.hist.map(h => `<div class="li" data-act="histBill" data-id="${h.id}">
      <div class="grow"><b>${esc(h.order_no || h.list_date)}</b><div class="muted">${esc(h.list_date)} · ${h.vat ? 'มี VAT 7%' : 'ไม่มี VAT'}</div></div>
      <b>${fmt(h.total)}</b></div>`).join('');
  }
  function monthList() {
    const out = []; const d = new Date();
    for (let k = 0; k < 6; k++) { const x = new Date(d.getFullYear(), d.getMonth() - k, 1); out.push(`${x.getFullYear()}-${pad(x.getMonth() + 1)}`); }
    return out;
  }
  const monthLabel = m => { const [y, mo] = m.split('-').map(Number); return `${TH_MONTH[mo - 1]} ${y}`; };
  // only the selected month is shown; the sort icon opens the month list
  const SORT_IC = '<svg width="11" height="14" viewBox="0 0 12 14" aria-hidden="true" style="margin-left:6px;vertical-align:-2px"><path d="M6 1l4.5 5.5h-9z" fill="currentColor"/><path d="M6 13l4.5-5.5h-9z" fill="currentColor"/></svg>';
  function monthPills() {
    const m = U.month || localDate().slice(0, 7);
    return `<div class="pills"><button class="on" data-act="monthPick">${monthLabel(m)}${SORT_IC}</button></div>`;
  }
  function pgOverview() {
    const pub = sumOf(D.exp.filter(e => e.visibility === 'public'));
    const priv = sumOf(D.exp.filter(e => e.visibility === 'private'));
    const [y, mo] = (U.month || localDate().slice(0, 7)).split('-').map(Number);
    const days = new Date(y, mo, 0).getDate();
    const per = {};
    D.exp.forEach(e => {
      const d = Number(e.expense_date.slice(8, 10));
      per[d] = per[d] || { pub: 0, priv: 0 };
      per[d][e.visibility === 'public' ? 'pub' : 'priv'] += Number(e.amount);
    });
    const max = Math.max(1, ...Object.values(per).map(v => v.pub + v.priv));
    const bars = Array.from({ length: days }, (_, k) => {
      const v = per[k + 1] || { pub: 0, priv: 0 }; const tot = v.pub + v.priv;
      const h = Math.round(tot / max * 110);
      const hp = tot ? Math.round(v.pub / tot * h) : 0, hv = tot ? h - hp : 0;
      return `<div class="bar" title="${k + 1}"><div class="seg priv" style="height:${hv}px"></div><div class="seg pub" style="height:${hp}px"></div></div>`;
    }).join('');
    const watch = D.watch.length ? D.watch.map(w => `<div class="li">
        <div class="grow"><b>${esc(w.name)}</b><div class="muted">ตั้งต้น ${fmt(w.base)} · ล่าสุด ${fmt(w.latest)}</div></div>
        <span class="tag ${w.pct > 0 ? 'bad' : 'ok'}">${w.pct > 0 ? '▲' : '▼'} ${Math.abs(w.pct)}%</span></div>`).join('')
      : empty('ยังไม่มีข้อมูลราคาเปรียบเทียบ');
    return `${monthPills()}
      <div class="stat-row">
        <div class="stat"><span>สาธารณะ</span><b>${fmt(pub)}</b></div>
        <div class="stat priv"><span>ส่วนกลาง (ลับ)</span><b>${fmt(priv)}</b></div>
      </div>
      <div class="card"><div class="legend"><span><i class="dot pub"></i>สาธารณะ</span><span><i class="dot priv"></i>ส่วนกลาง</span></div>
        <div class="chart">${bars}</div></div>
      <h2>ราคาที่ขยับจากราคาตั้งต้น</h2>${watch}
`;
  }
  // status light: blue = closed, green = everything bought but not closed, amber = still buying
  const LIGHT = { closed: ['#38bdf8', 'ปิดแล้ว'], bought: ['#22c55e', 'ซื้อแล้ว รอลงราคา'], buying: ['#f59e0b', 'รอซื้อ'] };
  function lightOf(l) {
    if (l.status === 'completed') return LIGHT.closed;
    const s = D.listStats[l.id] || { n: 0, c: 0 };
    return s.n > 0 && s.c === s.n ? LIGHT.bought : LIGHT.buying;
  }
  const lamp = c => `<span class="lamp" style="--c:${c}" aria-hidden="true"></span>`;
  function pgLists() {
    if (U.sub) return listDetail();
    // owner and admin see sent orders only; the kitchen's unsent draft stays with the requester
    const list = isBoss() ? D.lists.filter(l => l.sent) : D.lists;
    if (!list.length) return empty('ยังไม่มีใบสั่ง');
    const legend = `<div class="legend">${Object.values(LIGHT).map(([c, t]) => `<span>${lamp(c)}${t}</span>`).join('')}</div>`;
    return legend + list.map(l => {
      const [c, label] = l.sent ? lightOf(l) : ['#94a3b8', 'ร่าง'];
      return `<div class="li" data-act="openList" data-id="${l.id}">
      <div class="grow"><b>${esc(l.order_no || l.list_date)}</b><div class="muted">${esc(l.list_date)} · ${label}</div></div>
      ${l.status === 'completed' ? `<b>${fmt(l.total)}</b>` : ''}${l.sent ? lamp(c) : ''}</div>`;
    }).join('');
  }
  function listDetail() {
    const L = D.lists.find(x => x.id === U.sub);
    if (!L) return empty('ไม่พบใบสั่งนี้');
    const rows = D.subItems.length ? groupList(D.subItems, i => `<div class="li buy-row">
        <button class="tick ${i.checked ? 'on' : ''}" data-act="tick" data-id="${i.id}" aria-label="ซื้อแล้ว">${i.checked ? ic('check', '', 16) : ''}</button>
        <div class="grow" data-act="priceSheet" data-id="${i.id}"><b>${esc(i.name)}</b><div class="muted">${qtyTxt(i.qty)} ${esc(i.unit)}</div></div>
        ${statusTag(i)}</div>`) : empty('ไม่มีรายการ');
    return `<div class="status-line"><span class="tag">${esc(L.list_date)}</span> <span class="muted">${L.status === 'open' ? 'เปิดอยู่' : 'ปิดงานแล้ว'}</span></div>
      ${rows}
      <div class="bottombar"><button class="ghost" data-act="histBill" data-id="${L.id}">ดูบิล / PDF</button></div>`;
  }
  const dmy = s => { const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; };
  // days of the month that have completed bills, newest first, with bill counts
  function daysWithBills() {
    const bills = D.bills || [];
    const days = [...new Set(bills.map(b => b.list_date))].sort().reverse();
    return days.map(d => [d, bills.filter(b => b.list_date === d).length]);
  }
  function pickDay() {
    const days = daysWithBills().map(([d]) => d);
    if (!days.includes(U.expDay)) U.expDay = days[0] || null;
    return U.expDay;
  }
  // รายจ่าย: the selected day's items only; the day pill opens a picker
  function pgExpenses() {
    const day = pickDay();
    const f = [['all', 'ทั้งหมด'], ['public', 'สาธารณะ'], ['private', 'ส่วนกลาง (ลับ)']];
    const dayExp = D.exp.filter(e => e.expense_date === day && (U.expF === 'all' || (U.expF === 'public' ? e.visibility === 'public' : e.visibility === 'private')));
    return `${monthPills()}
      <div class="pills">${f.map(([k, l]) => `<button class="${U.expF === k ? 'on' : ''}" data-act="setExpF" data-v="${k}">${l}</button>`).join('')}</div>
      ${day ? `<div class="pills"><button class="on" data-act="dayPick">${dmy(day)} ▾</button></div>` : ''}
      ${day ? `<div class="card"><div class="grow"><b>รวมวันนี้</b><div class="muted">${dayExp.length} รายการ</div></div><b>${fmt(sumOf(dayExp))}</b></div>` : ''}
      ${dayExp.length ? dayExp.map(e => `<div class="li"><div class="grow"><b>${esc(e.title)}</b>
        <div class="muted">${esc(e.sub || '')} ${e.visibility === 'private' ? '<span class="tag bad">ลับ</span>' : ''}</div></div>
        <b>${fmt(e.amount)}</b></div>`).join('') : empty(day ? 'ไม่มีรายจ่ายในวันนี้' : 'ไม่มีรายจ่ายในเดือนนี้')}
      <div class="bottombar"><button data-act="expSheet">+ บันทึกรายจ่ายลับ</button></div>`;
  }
  // ประวัติการสั่งซื้อ: every day with bills, each bill opens its summary
  function pgBills() {
    const bills = D.bills || [];
    const days = daysWithBills();
    if (!bills.length) return `${monthPills()}${empty('ยังไม่มีบิลที่ปิดงานในเดือนนี้')}`;
    const day = pickDay();
    return `${monthPills()}
      <div class="pills">${days.map(([d]) => `<button class="${U.expDay === d ? 'on' : ''}" data-act="setExpDay" data-v="${d}">${dmy(d)}</button>`).join('')}</div>
      ${bills.filter(b => b.list_date === day).map(b => `<div class="li" data-act="histBill" data-id="${b.id}">
        <div class="grow"><b>${esc(b.order_no || 'บิล')}</b><div class="muted">${esc(b.list_date)} · ซื้อแล้ว${b.vat ? ' · มี VAT 7%' : ''}</div></div>
        <b>${fmt(b.total)}</b></div>`).join('')}`;
  }
  /* ---------- team and invites (owner/admin) ---------- */
  function pgTeam() {
    const orgs = (C.memberships || []).length > 1
      ? `<select class="small" data-switch-org>${C.memberships.map(m => `<option value="${m.org_id}" ${m.org_id === C.org.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select>` : '';
    const members = D.members.map(m => {
      const isMe = m.user_id === C.userId;
      const action = (m.role !== 'owner' && !isMe)
        ? `<select class="small" data-set-role="${m.user_id}"><option value="">— ยังไม่กำหนด —</option>${['requester', 'buyer', 'admin'].map(r => `<option value="${r}" ${m.role === r ? 'selected' : ''}>${TEAM_ROLE[r]}</option>`).join('')}</select>` : '';
      const label = m.role ? TEAM_ROLE[m.role] : '<span class="tag warn">รอกำหนดบทบาท</span>';
      const canRemove = !isMe && m.role !== 'owner' && (role() === 'owner' || role() === 'admin');
      const removeBtn = canRemove ? `<button class="ghost danger small" data-act="removeMember" data-id="${m.user_id}" data-name="${esc(m.display_name || 'สมาชิก')}">ลบออก</button>` : '';
      return `<div class="row mem-row"><div class="mem-info"><b>${esc(m.display_name || 'สมาชิก')}${isMe ? ' (คุณ)' : ''}</b><div class="muted">${m.role ? label : ''}</div>${m.role ? '' : label}</div>${(action || removeBtn) ? `<div class="mem-act">${action}${removeBtn}</div>` : ''}</div>`;
    }).join('') || '<p class="muted">ยังไม่มีสมาชิก</p>';
    const invites = D.invites.map(i => `<div class="row"><b class="grow">${esc(i.code)}</b><span class="muted">หมดอายุ ${new Date(i.expires_at).toLocaleDateString('th-TH')}</span></div>`).join('') || '<p class="muted">ยังไม่มีรหัสเชิญที่ใช้ได้</p>';
    return `<div class="team-wrap">
      <div class="card team-full"><div class="grow"><b>${esc(C.org.name)}</b><div class="muted">บทบาทของคุณ: ${esc(ROLE_LABEL[role()] || role())}</div></div>${orgs}</div>
      <div class="card team-card"><h2>ทีม (${D.members.length})</h2>${members}</div>
      <div class="card team-card"><h2>เชิญสมาชิก</h2><p class="muted">สร้างรหัสให้ผู้ถูกเชิญ แล้วกรอกที่หน้า “เข้าร่วมด้วยรหัสเชิญ” หลังจากนั้นกำหนดบทบาทที่รายชื่อด้านซ้าย</p>
        <button class="block" data-act="createInvite">สร้างรหัสเชิญ</button>
        ${D.newCode ? `<div class="card" style="margin-top:10px"><b>${esc(D.newCode)}</b></div>` : ''}
        <h2>รหัสที่ใช้ได้</h2>${invites}</div>
    </div>`;
  }
  // role and organisation pickers use change events, so they are wired after each render
  /* profile photo: centre-crop to a 256px square JPEG, saved through set_avatar */
  async function resizeAvatar(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const side = Math.min(img.naturalWidth, img.naturalHeight), size = 256;
      const cv = document.createElement('canvas'); cv.width = size; cv.height = size;
      cv.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
      return cv.toDataURL('image/jpeg', 0.85);
    } finally { URL.revokeObjectURL(url); }
  }
  async function saveAvatar(dataUrl) {
    try {
      await C.rpc('set_avatar', { p_url: dataUrl || '' });
      C.avatar = dataUrl || null; render(); toast(dataUrl ? 'บันทึกรูปโปรไฟล์แล้ว' : 'ลบรูปโปรไฟล์แล้ว');
    } catch (e) { toast(/set_avatar|function/i.test(e.message || '') ? 'ยังไม่ได้อัปเดตฐานข้อมูลสำหรับรูปโปรไฟล์' : (e.message || 'บันทึกรูปไม่สำเร็จ')); }
  }
  function bindProfile() {
    const fi = document.getElementById('avFile'); if (!fi) return;
    fi.onchange = async () => {
      const f = fi.files && fi.files[0]; if (!f) return;
      if (!/^image\//.test(f.type)) return toast('เลือกไฟล์รูปภาพ');
      try { const url = await resizeAvatar(f); if (url.length > 90000) return toast('รูปใหญ่เกินไป ลองรูปที่เล็กลง'); await saveAvatar(url); }
      catch (e) { toast('อ่านรูปไม่สำเร็จ'); }
    };
  }

  function bindTeam() {
    const root = document.getElementById('biz'); if (!root) return;
    root.querySelectorAll('select[data-set-role]').forEach(sel => sel.onchange = () => {
      if (!sel.value) return;
      run(() => C.rpc('set_member_role', { p_org: C.org.id, p_user: sel.dataset.setRole, p_role: sel.value }), 'กำหนดบทบาทแล้ว');
    });
    root.querySelectorAll('select[data-switch-org]').forEach(sel => sel.onchange = () => C.switchOrg(sel.value));
  }
  async function createInvite() {
    try {
      D.newCode = await C.rpc('create_invite', { p_org: C.org.id });
      toast('สร้างรหัสเชิญแล้ว');
    } catch (e) { toast(e.message || 'สร้างรหัสเชิญไม่สำเร็จ'); }
    await refresh();
    render();
  }
  function pgProfile() {
    const boss = isBoss();
    const rowIc = (n, title, sub, act, extra = '') => `<button class="menu-row" data-act="${act}"><span class="ic-chip">${ic(n, '', 18)}</span>
      <span class="grow"><b>${title}</b>${sub ? `<div class="muted">${esc(sub)}</div>` : ''}</span>${extra}</button>`;
    const chev = ic('back', '', 16).replace('d="M15 6l-6 6 6 6"', 'd="M9 6l6 6-6 6"');
    const who = C.org.displayName || C.userEmail || '?';
    const pic = C.avatar
      ? `<img src="${C.avatar}" alt="รูปโปรไฟล์">`
      : esc(who.slice(0, 1).toUpperCase());
    return `<div class="card profile-card"><div class="av-wrap">
          <span class="avatar big${C.avatar ? ' has-img' : ''}">${pic}</span>
          <label class="av-edit" for="avFile" aria-label="เปลี่ยนรูปโปรไฟล์">${ic('camera', '', 14)}</label>
          <input id="avFile" type="file" accept="image/*" hidden></div>
        <span class="grow"><b>${esc(who)}</b><div class="muted">${esc(C.org.name || '')}</div><div class="chip brand">${esc(ROLE_LABEL[role()] || role())}</div>
          <div class="av-actions">${C.avatar ? '<button class="ghost sm" data-act="removeAvatar">ลบรูป</button>' : '<span class="muted">แตะไอคอนกล้องเพื่อใส่รูป</span>'}</div></span></div>
      <p class="muted note">บทบาทกำหนดโดยเจ้าของหรือแอดมิน ผู้ใช้เปลี่ยนบทบาทของตัวเองไม่ได้</p>
      <div class="menu-group">
        ${boss ? rowIc('store', 'โปรไฟล์บริษัท', C.org.name, 'companySheet', chev) : ''}
        ${boss ? rowIc('team', 'ทีมและการเชิญ', 'กำหนดบทบาทและรหัสเชิญของสมาชิก', 'openTeam', chev) : ''}
        ${rowIc('help', 'ช่วยเหลือและเวอร์ชัน', VER, 'helpSheet')}
        ${rowIc('moon', 'โหมดมืด', '', 'toggleTheme')}
        ${rowIc('logout', 'ออกจากระบบ', '', 'logoutConfirm')}
      </div>`;
  }

  /* ---------- render ---------- */
  function render() {
    const root = document.getElementById('app');
    if (!root || !C) return;
    const tabs = TABS[role()] || TABS.requester;
    if (!tabs.some(t => t[0] === U.page) && U.page !== 'team') U.page = tabs[0][0];
    const pages = { list: pgList, orders: pgOrders, master: pgMaster, market: pgMarket, history: pgHistory, overview: pgOverview, lists: pgLists, expenses: pgExpenses, bills: pgBills, profile: pgProfile, team: pgTeam };
    const navOn = U.page === 'team' ? 'profile' : U.page;
    const label = U.page === 'team' ? 'ทีมและการเชิญ' : ((tabs.find(t => t[0] === U.page) || [])[1] || '');
    const title = U.sub ? 'รายละเอียดใบสั่ง' : label;
    const back = (U.sub || U.page === 'team') ? `<button class="icon-btn" data-act="back" aria-label="ย้อนกลับ">${ic('back')}</button>` : '';
    root.innerHTML = `<div class="deco" aria-hidden="true"><svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${DECO_SVG}</svg></div><div class="biz" id="biz">
      <div class="biz-hd"><button class="biz-logo${C.avatar ? ' has-img' : ''}" data-act="tab" data-page="profile" aria-label="โปรไฟล์">${C.avatar ? `<img src="${C.avatar}" alt="">` : ic('store', '', 18)}</button>
        <div class="grow"><b>${esc(C.org.name)}</b><small>${esc(ROLE_LABEL[role()] || role())}</small></div><span class="ver">${VER}</span></div>
      <div class="pagebar">${back}<h1>${esc(title)}</h1></div>
      ${(pages[U.page] || pgProfile)()}
      <nav class="bottom" style="grid-template-columns:repeat(${tabs.length},1fr)">${tabs.map(([id, l, icn]) =>
        `<button class="${navOn === id ? 'on' : ''}" data-act="tab" data-page="${id}">${ic(icn)}<span>${l}</span></button>`).join('')}</nav>
    </div>`;
    bindTeam(); bindProfile();
    window.scrollTo(0, 0);
  }
  async function go(page, sub = null) {
    U.page = page; U.sub = sub;
    try { await pageData(); } catch (e) { toast(e.message); }
    render();
  }

  /* ---------- actions ---------- */
  const ACT = {
    tab: d => { U.stF = 'all'; U.mainF = 'ทั้งหมด'; U.q = ''; go(d.page, null); },
    back: () => go(U.page === 'team' ? 'profile' : U.page, null),
    openTeam: () => { D.newCode = null; go('team', null); },
    createInvite: () => createInvite(),
    switchOrg: d => C.switchOrg(d.v),
    closeSheet: () => closeSheet(),
    quickAdd: d => run(() => C.rpc('add_list_item', { p_org: C.org.id, p_master: d.id, p_name: null, p_main: null, p_sub: null, p_unit: null, p_qty: 1 }), 'เพิ่มลงใบสั่งแล้ว'),
    addSheet: d => addSheet(d.id),
    addFromSheet: d => { const q = Number(val('qty')); if (!(q > 0)) return toast('จำนวนต้องมากกว่า 0'); return run(() => C.rpc('add_list_item', { p_org: C.org.id, p_master: d.id, p_name: null, p_main: null, p_sub: null, p_unit: null, p_qty: q }), 'เพิ่มลงใบสั่งแล้ว'); },
    customSheet: () => customSheet(),
    saveCustom: () => {
      const name = val('cName').trim(); const qty = Number(val('qty'));
      if (!name) return toast('กรอกชื่อสินค้า');
      if (!(qty > 0)) return toast('จำนวนต้องมากกว่า 0');
      return run(() => C.rpc('add_list_item', { p_org: C.org.id, p_master: null, p_name: name, p_main: val('cMain'), p_sub: val('cSub').trim(), p_unit: val('cUnit').trim() || 'ชิ้น', p_qty: qty }), 'เพิ่มรายการแล้ว');
    },
    send: () => run(() => C.rpc('send_list', { p_list: D.list.id }), 'ส่งให้คนไปซื้อแล้ว'),
    itemSheet: d => itemSheet(d.id),
    step: d => { const el = document.getElementById('qty'); if (el) el.value = Math.max(0.01, Number(el.value || 0) + Number(d.d)); },
    saveQty: d => {
      const qty = Number(val('qty'));
      if (!(qty > 0)) return toast('จำนวนต้องมากกว่า 0');
      return run(() => C.rpc('update_item_qty', { p_item: d.id, p_qty: qty }), 'บันทึกจำนวนแล้ว');
    },
    delItem: d => run(() => C.rpc('delete_item', { p_item: d.id }), 'ลบรายการแล้ว'),
    tick: d => {
      const i = findItem(d.id); if (!i) return;
      if (!isBoss() && i.status === 'completed') return toast('รายการนี้ลงราคาแล้ว');
      return run(() => C.rpc('set_item_checked', { p_item: i.id, p_checked: !i.checked }), i.checked ? 'ยกเลิกการซื้อแล้ว' : 'ทำเครื่องหมายซื้อแล้ว');
    },
    priceSheet: d => priceSheet(d.id),
    savePrice: d => {
      const raw = val('price');
      const price = Number(raw);
      if (raw === '' || !(price >= 0)) return toast('กรอกราคาให้ถูกต้อง');
      return run(() => C.rpc('save_item_price', { p_item: d.id, p_price: price }), 'บันทึกราคาแล้ว');
    },
    untick: d => run(() => C.rpc('set_item_checked', { p_item: d.id, p_checked: false }), 'ยกเลิกการซื้อแล้ว'),
    setStF: d => { U.stF = d.v; render(); },
    setMainF: d => { U.mainF = d.v; render(); },
    billSheet: () => openBill(D.list, D.items, false),
    openOrder: d => go('market', d.id),
    qtySheet: d => {
      const i = findItem(d.id);
      if (!i) return;
      if (i.status === 'completed') return toast('รายการนี้ลงราคาแล้ว แก้จำนวนไม่ได้');
      sheet(`<h2>${esc(i.name)}</h2><p class="muted">แก้จำนวนที่จะซื้อ (คำสั่งเดิม ${qtyTxt(i.qty)} ${esc(i.unit)})</p>
        ${qtyField(i.qty)}
        <div class="stack"><button class="block" data-act="saveQty" data-id="${i.id}">บันทึกจำนวน</button>
        <button class="ghost block" data-act="closeSheet">ยกเลิก</button></div>`);
    },
    saveQty: d => { const q = Number(val('qty')); return run(() => C.rpc('update_item_qty', { p_item: d.id, p_qty: q }), 'แก้จำนวนแล้ว'); },
    orderDetail: async d => {
      const o = (D.allOrders || []).find(x => x.id === d.id);
      if (!o) return toast('ไม่พบคำสั่งนี้');
      const items = await C.api(`/shopping_items?select=name,qty,unit,sub,checked&list_id=eq.${d.id}&order=created_at`);
      sheet(`<h2>${esc(o.order_no || 'ใบสั่ง')}</h2>
        <p class="muted">${esc(o.list_date)} · ส่งเมื่อ ${timeOf(o.sent_at)} · ${o.status === 'completed' ? 'ซื้อแล้ว' : 'รอซื้อ'}</p>
        ${items.length ? groupList(items, i => `<div class="li"><div class="grow"><b>${esc(i.name)}</b>
          <div class="muted">${qtyTxt(i.qty)} ${esc(i.unit)}</div></div>${i.checked ? '<span class="tag ok">ซื้อแล้ว</span>' : ''}</div>`) : empty('ไม่มีรายการ')}
        <div class="stack">${(role() !== 'requester' && o.status === 'completed') ? `<button class="block" data-act="histBill" data-id="${o.id}">ดูบิลและพิมพ์</button>` : ''}
        <button class="ghost block" data-act="closeSheet">ปิด</button></div>`);
    },
    toggleVat: async () => {
      await run(() => C.rpc('set_list_vat', { p_list: D.list.id, p_vat: !D.list.vat }));
      if (D.list) openBill(D.list, D.items, false);
    },
    closeList: d => closeAndPrint(d.id),
    histBill: d => {
      const L = [D.list, ...(D.orders || []), ...D.hist, ...D.lists, ...(D.allOrders || []), ...(D.bills || [])].find(x => x && x.id === d.id);
      if (!L) return toast('ไม่พบใบสั่งนี้');
      C.api(`/shopping_items?select=*&list_id=eq.${d.id}&order=created_at`)
        .then(items => openBill(L, items, true))
        .catch(e => toast(e.message));
    },
    pdf: () => downloadBill(),
    printBill: () => printBill(),
    openList: d => go('lists', d.id),
    setMonth: d => { U.month = d.v; closeSheet(); go(U.page, null); },
    monthPick: () => sheet(`<h2>เลือกเดือน</h2>${monthList().map(m => `<button class="${U.month === m ? 'block' : 'ghost block'}" data-act="setMonth" data-v="${m}">${monthLabel(m)}</button>`).join('')}<button class="ghost block" data-act="closeSheet">ปิด</button>`),
    setExpF: d => { U.expF = d.v; render(); },
    setExpDay: d => { U.expDay = d.v; closeSheet(); render(); },
    dayPick: () => sheet(`<h2>เลือกวันที่</h2>${daysWithBills().map(([d, n]) => `<button class="ghost block" data-act="setExpDay" data-v="${d}">${dmy(d)} · ${n} บิล</button>`).join('') || '<p class="muted">ยังไม่มีการซื้อในเดือนนี้</p>'}<button class="ghost block" data-act="closeSheet">ปิด</button>`),
    expSheet: () => expSheet(),
    saveExp: () => {
      const opt = document.getElementById('eCat').selectedOptions[0];
      const title = val('eTitle').trim() || (opt ? opt.textContent : 'รายจ่าย');
      const sub = (opt && opt.dataset.sub) || 'อื่นๆ';
      const amount = Number(val('eAmt')); const date = val('eDate') || localDate();
      if (!(amount > 0)) return toast('กรอกจำนวนเงินให้มากกว่า 0');
      return run(() => C.rpc('add_private_expense', { p_org: C.org.id, p_title: title, p_sub: sub, p_amount: amount, p_date: date }), 'บันทึกรายจ่ายแล้ว');
    },
    masterSheet: d => masterSheet(d.id || null),
    saveMaster: d => {
      const name = val('mName').trim(); const base = Number(val('mBase'));
      if (!name) return toast('กรอกชื่อสินค้า');
      if (!(base > 0)) return toast('ราคาตั้งต้นต้องมากกว่า 0');
      const p = { p_name: name, p_main: val('mMain'), p_sub: val('mSub').trim(), p_unit: val('mUnit').trim() || 'ชิ้น', p_base: base };
      return run(() => d.id
        ? C.rpc('update_master_item', { p_id: d.id, ...p })
        : C.rpc('add_master_item', { p_org: C.org.id, ...p }), 'บันทึกสินค้าแล้ว');
    },
    catSheet: () => catSheet(),
    catAdd: () => run(() => C.rpc('add_category', { p_org: C.org.id, p_name: val('cat-new').trim() }), 'เพิ่มหมวดแล้ว'),
    catSave: d => run(() => C.rpc('update_category', { p_id: d.id, p_name: val('cat-' + d.id).trim(), p_sort: null, p_archived: null }), 'บันทึกชื่อหมวดแล้ว'),
    catArchive: d => run(() => C.rpc('update_category', { p_id: d.id, p_name: null, p_sort: null, p_archived: d.on === '1' }), d.on === '1' ? 'ซ่อนหมวดแล้ว' : 'เปิดใช้หมวดแล้ว'),
    catMove: d => {
      const k = D.cats.findIndex(c => c.id === d.id); const j = k + Number(d.d);
      if (k < 0 || j < 0 || j >= D.cats.length) return;
      const a = D.cats[k], b = D.cats[j];
      return run(async () => {
        await C.rpc('update_category', { p_id: a.id, p_name: null, p_sort: b.sort, p_archived: null });
        await C.rpc('update_category', { p_id: b.id, p_name: null, p_sort: a.sort, p_archived: null });
      });
    },
    removeAvatar: () => saveAvatar(''),
    removeMember: d => sheet(`<h2>ลบ ${esc(d.name)} ออกจากทีม?</h2><p class="muted">ผู้นี้จะเข้าแอปของร้านไม่ได้อีก ประวัติการสั่งซื้อและรายจ่ายยังคงอยู่</p>
      <div class="stack"><button class="block danger" data-act="doRemoveMember" data-id="${d.id}">ลบออกจากทีม</button><button class="ghost block" data-act="closeSheet">ยกเลิก</button></div>`),
    doRemoveMember: d => run(() => C.rpc('remove_member', { p_org: C.org.id, p_user: d.id }), 'ลบสมาชิกแล้ว'),
    deleteShopSheet: () => sheet(`<h2>ลบร้านถาวร?</h2><p class="muted">ข้อมูลทั้งหมดของร้าน (ใบสั่ง รายจ่าย สินค้า ทีม) จะหายไปและกู้คืนไม่ได้ ถ้าแน่ใจ พิมพ์ชื่อร้าน <b>${esc(C.org.name)}</b> ด้านล่าง</p>
      <input id="delName" placeholder="พิมพ์ชื่อร้านให้ตรงทุกตัวอักษร">
      <div class="stack"><button class="block danger" data-act="doDeleteShop">ลบร้านถาวร</button><button class="ghost block" data-act="closeSheet">ยกเลิก</button></div>`),
    doDeleteShop: async () => {
      try { await C.rpc('delete_org', { p_org: C.org.id, p_name: val('delName') }); }
      catch (e) { return toast(e.message || 'ลบร้านไม่สำเร็จ'); }
      closeSheet(); toast('ลบร้านแล้ว'); await C.reload();
    },
    companySheet: async () => {
      let o = {};
      try { o = (await C.api(`/organizations?select=name,type,phone,address&id=eq.${C.org.id}`))[0] || {}; }
      catch (e) { return toast(e.message || 'โหลดโปรไฟล์ไม่สำเร็จ'); }
      const types = ['ร้านอาหาร', 'ร้านค้าปลีก', 'โรงงาน / ผลิต', 'อื่นๆ'];
      sheet(`<h2>โปรไฟล์บริษัท</h2>
        <label class="muted">ชื่อร้าน / บริษัท</label><input id="cpName" value="${esc(o.name || C.org.name)}">
        <label class="muted">ประเภท</label><select id="cpType">${types.map(x => `<option ${x === o.type ? 'selected' : ''}>${x}</option>`).join('')}</select>
        <label class="muted">เบอร์โทร</label><input id="cpPhone" value="${esc(o.phone || '')}">
        <label class="muted">ที่อยู่</label><input id="cpAddr" value="${esc(o.address || '')}">
        <div class="sumrow"><span>บทบาทของคุณ</span><b>${esc(ROLE_LABEL[role()] || role())}</b></div>
        <div class="stack">
          <button class="block" data-act="saveCompany">บันทึกโปรไฟล์</button>
          <button class="ghost block" data-act="openTeam">จัดการทีมและการเชิญ</button>
          ${role() === 'owner' ? '<button class="ghost block danger" data-act="deleteShopSheet">ลบร้านถาวร</button>' : ''}
          <button class="ghost block" data-act="closeSheet">ยกเลิก</button>
        </div>`);
    },
    saveCompany: async () => {
      const name = val('cpName').trim();
      if (!name) return toast('กรอกชื่อร้าน / บริษัท');
      try {
        await C.rpc('update_organization', { p_org: C.org.id, p_name: name, p_type: val('cpType'), p_phone: val('cpPhone').trim(), p_address: val('cpAddr').trim() });
        closeSheet();
        toast('บันทึกโปรไฟล์แล้ว');
        await C.reload();
      } catch (e) { toast(e.message || 'บันทึกไม่สำเร็จ'); }
    },
    helpSheet: () => sheet(`<h2>ช่วยเหลือและเวอร์ชัน</h2>
      <p class="muted">เวอร์ชันปัจจุบัน ${VER}</p>
      <div class="stack"><button class="ghost block" data-act="closeSheet">ปิด</button></div>`),
    toggleTheme: () => {
      const dark = document.body.dataset.theme !== 'dark';
      document.body.dataset.theme = dark ? 'dark' : 'light';
      try { localStorage.setItem('baisang-theme', dark ? 'dark' : 'light'); } catch (_) {}
      toast(dark ? 'เปิดโหมดมืดแล้ว' : 'เปิดโหมดสว่างแล้ว');
      render();
    },
    logoutConfirm: () => sheet(`<h2>ออกจากระบบ?</h2><p class="muted">กลับไปหน้าเข้าสู่ระบบ</p>
      <div class="stack"><button class="block" data-act="logout">ออกจากระบบ</button>
      <button class="ghost block" data-act="closeSheet">ยกเลิก</button></div>`),
    logout: () => C.signOut(),
  };

  function bind() {
    if (bound) return; bound = true;
    document.addEventListener('click', e => {
      const el = e.target.closest('[data-act]');
      if (!el || !C) return;
      const fn = ACT[el.dataset.act];
      if (fn) fn(el.dataset, el);
    });
    document.addEventListener('input', e => {
      const el = e.target;
      if (!C || el.dataset.input !== 'q') return;
      U.q = el.value; const pos = el.selectionStart;
      render();
      const again = document.querySelector('[data-input="q"]');
      if (again) { again.focus(); again.setSelectionRange(pos, pos); }
    });
  }

  /* ---------- entry point (called by app.js) ---------- */
  async function open(ctx) {
    C = ctx;
    bind();
    try { document.body.dataset.theme = localStorage.getItem('baisang-theme') || 'light'; } catch (_) {}
    U.page = (TABS[role()] || TABS.requester)[0][0];
    U.sub = null; U.q = ''; U.stF = 'all'; U.mainF = 'ทั้งหมด'; U.expF = 'all';
    const root = document.getElementById('app');
    root.innerHTML = window.BS_SPLASH ? window.BS_SPLASH.replace('class="splash"', 'class="splash inline"') : '<div class="empty">กำลังโหลด…</div>';
    try {
      await load(); await pageData(); render();
    } catch (e) {
      root.innerHTML = `<div class="card"><h2>โหลดข้อมูลไม่สำเร็จ</h2><p class="err">${esc(e.message)}</p>
        <button id="bizRetry">ลองใหม่</button><button class="ghost" id="bizOut">ออกจากระบบ</button></div>`;
      document.getElementById('bizRetry').onclick = () => open(ctx);
      document.getElementById('bizOut').onclick = () => ctx.signOut();
    }
  }

  window.BIZ = { open };
})();
