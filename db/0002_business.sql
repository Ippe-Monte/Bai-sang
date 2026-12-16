-- BaiSang phase 2a: master items, daily shopping lists, purchases, bills, expenses, edit logs.
-- Writes go only through security-definer RPCs that check the caller's role (my_role).
-- Base prices live in master_prices (owner/admin only), so buyers never receive them.

create table master_items (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  name        text not null check (length(trim(name)) > 0),
  main        text not null check (main in ('อาหารทะเล','เนื้อสัตว์','ผัก','เครื่องปรุง','ของใช้')),
  sub         text not null default '',
  unit        text not null default 'ชิ้น',
  archived    boolean not null default false,
  created_by  text not null default auth.user_id(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table master_prices (
  master_item_id uuid primary key references master_items(id) on delete cascade,
  org_id         uuid not null references organizations(id) on delete cascade,
  base_price     numeric(12,2) not null default 0 check (base_price >= 0),
  updated_at     timestamptz not null default now()
);

create table shopping_lists (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  list_date   date not null default ((now() at time zone 'Asia/Bangkok')::date),
  status      text not null default 'open' check (status in ('open','completed')),
  sent        boolean not null default false,
  sent_at     timestamptz,
  vat         boolean not null default false,
  total       numeric(12,2),
  created_by  text not null default auth.user_id(),
  created_at  timestamptz not null default now(),
  closed_at   timestamptz
);
create unique index one_open_list_per_org on shopping_lists(org_id) where status = 'open';

create table shopping_items (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organizations(id) on delete cascade,
  list_id       uuid not null references shopping_lists(id) on delete cascade,
  master_item_id uuid references master_items(id) on delete set null,
  name          text not null check (length(trim(name)) > 0),
  main          text not null check (main in ('อาหารทะเล','เนื้อสัตว์','ผัก','เครื่องปรุง','ของใช้')),
  sub           text not null default '',
  unit          text not null default 'ชิ้น',
  qty           numeric(12,2) not null check (qty > 0),
  checked       boolean not null default false,
  status        text not null default 'unpriced' check (status in ('unpriced','pending','completed')),
  actual        numeric(12,2) check (actual is null or actual >= 0),
  added_by_name text not null default '',
  checked_by_name text not null default '',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table list_logs (
  id          bigint generated always as identity primary key,
  org_id      uuid not null references organizations(id) on delete cascade,
  list_id     uuid not null references shopping_lists(id) on delete cascade,
  who_name    text not null default '',
  text        text not null,
  created_at  timestamptz not null default now()
);

create table expenses (
  id               uuid primary key default gen_random_uuid(),
  org_id           uuid not null references organizations(id) on delete cascade,
  list_id          uuid references shopping_lists(id) on delete set null,
  shopping_item_id uuid references shopping_items(id) on delete set null,
  expense_date     date not null default ((now() at time zone 'Asia/Bangkok')::date),
  title            text not null,
  main             text not null,
  sub              text not null default '',
  amount           numeric(12,2) not null check (amount >= 0),
  visibility       text not null check (visibility in ('public','private')),
  kind             text not null default 'manual' check (kind in ('bill','vat','manual')),
  created_by_name  text not null default '',
  created_at       timestamptz not null default now()
);

create index master_items_org on master_items(org_id);
create index shopping_items_list on shopping_items(list_id);
create index list_logs_list on list_logs(list_id);
create index expenses_org_date on expenses(org_id, expense_date);

alter table master_items    enable row level security;
alter table master_prices   enable row level security;
alter table shopping_lists  enable row level security;
alter table shopping_items  enable row level security;
alter table list_logs       enable row level security;
alter table expenses        enable row level security;

create policy master_items_select on master_items for select using (my_role(org_id) is not null);
create policy master_prices_select on master_prices for select using (my_role(org_id) in ('owner','admin'));
create policy shopping_lists_select on shopping_lists for select using (my_role(org_id) is not null);
create policy shopping_items_select on shopping_items for select using (my_role(org_id) is not null);
create policy list_logs_select on list_logs for select using (my_role(org_id) is not null);
create policy expenses_select on expenses for select using (
  (visibility = 'public' and my_role(org_id) is not null) or my_role(org_id) in ('owner','admin')
);

grant select on master_items, master_prices, shopping_lists, shopping_items, list_logs, expenses to authenticated;

-- ---------- helpers (internal) ----------
create function require_role(p_org uuid, p_roles text[]) returns text
language plpgsql security definer set search_path = public as $$
declare r text;
begin
  r := my_role(p_org);
  if r is null or not (r = any(p_roles)) then
    raise exception 'permission denied (role: %)', coalesce(r, 'none') using errcode = '42501';
  end if;
  return r;
end $$;

create function who_name(p_org uuid) returns text
language sql stable security definer set search_path = public as $$
  select coalesce(nullif(display_name, ''), 'ไม่ระบุชื่อ') from memberships
  where org_id = p_org and user_id = auth.user_id()
$$;

create function add_log(p_org uuid, p_list uuid, p_text text) returns void
language sql security definer set search_path = public as $$
  insert into list_logs(org_id, list_id, who_name, text) values (p_org, p_list, who_name(p_org), p_text)
$$;

create function open_list_id(p_org uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  select id into v from shopping_lists where org_id = p_org and status = 'open';
  if v is null then
    insert into shopping_lists(org_id) values (p_org) returning id into v;
  end if;
  return v;
end $$;

-- keep the bill line for one shopping item in step with its price and list status
create function sync_bill_expense(p_item uuid) returns void
language plpgsql security definer set search_path = public as $$
declare it shopping_items; L shopping_lists; v_sub numeric; v_vat numeric;
begin
  select * into it from shopping_items where id = p_item;
  if not found then return; end if;
  select * into L from shopping_lists where id = it.list_id;
  delete from expenses where shopping_item_id = p_item;
  if L.status = 'completed' and it.actual is not null then
    insert into expenses(org_id, list_id, shopping_item_id, expense_date, title, main, sub, amount, visibility, kind, created_by_name)
    values (it.org_id, it.list_id, it.id, L.list_date, it.name, it.main, it.sub, it.actual, 'public', 'bill', who_name(it.org_id));
  end if;
  -- recompute the VAT line and the list total when the list is closed
  if L.status = 'completed' then
    select coalesce(sum(actual), 0) into v_sub from shopping_items where list_id = L.id and actual is not null;
    v_vat := round(v_sub * 0.07, 2);
    update expenses set amount = v_vat where list_id = L.id and kind = 'vat';
    update shopping_lists set total = v_sub + case when L.vat then v_vat else 0 end where id = L.id;
  end if;
end $$;

-- ---------- master (owner / admin) ----------
create function add_master_item(p_org uuid, p_name text, p_main text, p_sub text, p_unit text, p_base numeric) returns uuid
language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  perform require_role(p_org, array['owner','admin']);
  if length(trim(coalesce(p_name, ''))) = 0 then raise exception 'name required'; end if;
  insert into master_items(org_id, name, main, sub, unit)
    values (p_org, trim(p_name), p_main, coalesce(nullif(trim(p_sub), ''), p_main), coalesce(nullif(trim(p_unit), ''), 'ชิ้น'))
    returning id into v;
  insert into master_prices(master_item_id, org_id, base_price) values (v, p_org, coalesce(p_base, 0));
  return v;
end $$;

create function update_master_item(p_id uuid, p_name text, p_main text, p_sub text, p_unit text, p_base numeric) returns void
language plpgsql security definer set search_path = public as $$
declare m master_items;
begin
  select * into m from master_items where id = p_id;
  if not found then raise exception 'not found'; end if;
  perform require_role(m.org_id, array['owner','admin']);
  if length(trim(coalesce(p_name, ''))) = 0 then raise exception 'name required'; end if;
  update master_items set name = trim(p_name), main = p_main,
    sub = coalesce(nullif(trim(p_sub), ''), p_main), unit = coalesce(nullif(trim(p_unit), ''), 'ชิ้น'), updated_at = now()
    where id = p_id;
  insert into master_prices(master_item_id, org_id, base_price) values (p_id, m.org_id, coalesce(p_base, 0))
    on conflict (master_item_id) do update set base_price = excluded.base_price, updated_at = now();
end $$;

-- ---------- daily list (requester, buyer, owner, admin) ----------
create function open_list(p_org uuid) returns uuid
language plpgsql security definer set search_path = public as $$
begin
  perform require_role(p_org, array['requester','buyer','owner','admin']);
  return open_list_id(p_org);
end $$;

create function add_list_item(p_org uuid, p_master uuid, p_name text, p_main text, p_sub text, p_unit text, p_qty numeric) returns uuid
language plpgsql security definer set search_path = public as $$
declare m master_items; L uuid; sent_flag boolean; ex_id uuid; v uuid; nm text; mn text; sb text; un text;
begin
  perform require_role(p_org, array['requester','owner','admin']);
  if p_qty is null or p_qty <= 0 then raise exception 'quantity must be positive'; end if;
  if p_master is not null then
    select * into m from master_items where id = p_master and org_id = p_org and not archived;
    if not found then raise exception 'master item not found'; end if;
    nm := m.name; mn := m.main; sb := m.sub; un := m.unit;
  else
    nm := trim(coalesce(p_name, ''));
    if nm = '' then raise exception 'name required'; end if;
    mn := p_main; sb := coalesce(p_sub, ''); un := coalesce(nullif(trim(p_unit), ''), 'ชิ้น');
  end if;
  L := open_list_id(p_org);
  select sent into sent_flag from shopping_lists where id = L;
  if p_master is not null then
    select id into ex_id from shopping_items where list_id = L and master_item_id = p_master and not checked limit 1;
  end if;
  if ex_id is not null then
    update shopping_items set qty = qty + p_qty, updated_at = now() where id = ex_id;
    v := ex_id;
  else
    insert into shopping_items(org_id, list_id, master_item_id, name, main, sub, unit, qty, added_by_name)
      values (p_org, L, p_master, nm, mn, sb, un, p_qty, who_name(p_org)) returning id into v;
  end if;
  if sent_flag then perform add_log(p_org, L, 'เพิ่ม ' || nm || ' ' || p_qty || ' ' || un); end if;
  return v;
end $$;

create function update_item_qty(p_item uuid, p_qty numeric) returns void
language plpgsql security definer set search_path = public as $$
declare it shopping_items; L shopping_lists; r text;
begin
  select * into it from shopping_items where id = p_item;
  if not found then raise exception 'not found'; end if;
  select * into L from shopping_lists where id = it.list_id;
  r := require_role(it.org_id, array['requester','owner','admin']);
  if p_qty is null or p_qty <= 0 then raise exception 'quantity must be positive'; end if;
  if r = 'requester' and (it.checked or L.status <> 'open') then raise exception 'item is locked'; end if;
  if it.qty = p_qty then return; end if;
  update shopping_items set qty = p_qty, updated_at = now() where id = p_item;
  if L.sent then
    perform add_log(it.org_id, L.id, 'แก้จำนวน ' || it.name || ' จาก ' || it.qty || ' เป็น ' || p_qty || ' ' || it.unit);
  end if;
end $$;

create function delete_item(p_item uuid) returns void
language plpgsql security definer set search_path = public as $$
declare it shopping_items; L shopping_lists; r text;
begin
  select * into it from shopping_items where id = p_item;
  if not found then raise exception 'not found'; end if;
  select * into L from shopping_lists where id = it.list_id;
  r := require_role(it.org_id, array['requester','owner','admin']);
  if r = 'requester' and (it.checked or L.status <> 'open') then raise exception 'item is locked'; end if;
  delete from expenses where shopping_item_id = p_item;
  delete from shopping_items where id = p_item;
  if L.status = 'completed' then perform recompute_list(L.id); end if;
  if L.sent then perform add_log(it.org_id, L.id, 'ลบ ' || it.name || ' ออกจากรายการ'); end if;
end $$;

create function recompute_list(p_list uuid) returns void
language plpgsql security definer set search_path = public as $$
declare L shopping_lists; v_sub numeric; v_vat numeric;
begin
  select * into L from shopping_lists where id = p_list;
  if L.status <> 'completed' then return; end if;
  select coalesce(sum(actual), 0) into v_sub from shopping_items where list_id = p_list and actual is not null;
  v_vat := round(v_sub * 0.07, 2);
  update expenses set amount = v_vat where list_id = p_list and kind = 'vat';
  update shopping_lists set total = v_sub + case when L.vat then v_vat else 0 end where id = p_list;
end $$;

create function send_list(p_list uuid) returns void
language plpgsql security definer set search_path = public as $$
declare L shopping_lists; n int;
begin
  select * into L from shopping_lists where id = p_list;
  if not found then raise exception 'not found'; end if;
  perform require_role(L.org_id, array['requester','owner','admin']);
  if L.status <> 'open' then raise exception 'list is closed'; end if;
  select count(*) into n from shopping_items where list_id = p_list;
  if n = 0 then raise exception 'list is empty'; end if;
  update shopping_lists set sent = true, sent_at = now() where id = p_list;
  perform add_log(L.org_id, p_list, 'ส่งรายการให้คนซื้อ (' || n || ' รายการ)');
end $$;

-- ---------- buying (buyer; owner and admin can also act) ----------
create function set_item_checked(p_item uuid, p_checked boolean) returns void
language plpgsql security definer set search_path = public as $$
declare it shopping_items; L shopping_lists; r text;
begin
  select * into it from shopping_items where id = p_item;
  if not found then raise exception 'not found'; end if;
  select * into L from shopping_lists where id = it.list_id;
  r := require_role(it.org_id, array['buyer','owner','admin']);
  if r = 'buyer' and L.status <> 'open' then raise exception 'list is closed'; end if;
  if r = 'buyer' and it.status = 'completed' then raise exception 'price already saved (locked)'; end if;
  if p_checked then
    update shopping_items set checked = true,
      status = case when status = 'completed' then 'completed' else 'pending' end,
      checked_by_name = who_name(it.org_id), updated_at = now()
      where id = p_item;
  else
    update shopping_items set checked = false, status = 'unpriced', actual = null, checked_by_name = '', updated_at = now()
      where id = p_item;
    perform sync_bill_expense(p_item);
  end if;
end $$;

create function save_item_price(p_item uuid, p_price numeric) returns void
language plpgsql security definer set search_path = public as $$
declare it shopping_items; L shopping_lists; r text; old numeric;
begin
  select * into it from shopping_items where id = p_item;
  if not found then raise exception 'not found'; end if;
  select * into L from shopping_lists where id = it.list_id;
  r := require_role(it.org_id, array['buyer','owner','admin']);
  if p_price is null or p_price <= 0 then raise exception 'price must be positive'; end if;
  if r = 'buyer' and L.status <> 'open' then raise exception 'list is closed'; end if;
  if r = 'buyer' and it.status = 'completed' then raise exception 'price already saved (locked)'; end if;
  old := it.actual;
  update shopping_items set actual = p_price, status = 'completed', checked = true,
    checked_by_name = who_name(it.org_id), updated_at = now() where id = p_item;
  perform sync_bill_expense(p_item);
  -- an edit of a price that was already saved is always logged (owner/admin only)
  if it.status = 'completed' then
    perform add_log(it.org_id, L.id, 'แก้ราคา ' || it.name || ' จาก ' || coalesce(old::text, '-') || ' เป็น ' || p_price);
  end if;
end $$;

create function set_list_vat(p_list uuid, p_vat boolean) returns void
language plpgsql security definer set search_path = public as $$
declare L shopping_lists;
begin
  select * into L from shopping_lists where id = p_list;
  if not found then raise exception 'not found'; end if;
  perform require_role(L.org_id, array['buyer','owner','admin']);
  if L.status <> 'open' then raise exception 'list is closed'; end if;
  update shopping_lists set vat = p_vat where id = p_list;
end $$;

-- closing the day: one public bill line per priced item, plus a VAT line when chosen
create function close_list(p_list uuid, p_vat boolean) returns numeric
language plpgsql security definer set search_path = public as $$
declare L shopping_lists; t numeric;
begin
  select * into L from shopping_lists where id = p_list;
  if not found then raise exception 'not found'; end if;
  perform require_role(L.org_id, array['buyer','owner','admin']);
  if L.status <> 'open' then raise exception 'list already closed'; end if;
  update shopping_lists set vat = coalesce(p_vat, false) where id = p_list;
  update shopping_lists set status = 'completed', closed_at = now() where id = p_list;
  insert into expenses(org_id, list_id, shopping_item_id, expense_date, title, main, sub, amount, visibility, kind, created_by_name)
    select org_id, list_id, id, L.list_date, name, main, sub, actual, 'public', 'bill', who_name(L.org_id)
    from shopping_items where list_id = p_list and actual is not null;
  if coalesce(p_vat, false) then
    insert into expenses(org_id, list_id, expense_date, title, main, sub, amount, visibility, kind, created_by_name)
      values (L.org_id, p_list, L.list_date, 'VAT 7% ใบสั่งวันที่ ' || to_char(L.list_date, 'DD/MM/YYYY'), 'ภาษี', 'VAT 7%', 0, 'public', 'vat', who_name(L.org_id));
  end if;
  perform recompute_list(p_list);
  select total into t from shopping_lists where id = p_list;
  perform add_log(L.org_id, p_list, 'ปิดงาน ยอดรวม ' || t || ' บาท' || (case when coalesce(p_vat, false) then ' (มี VAT 7%)' else ' (ไม่มี VAT)' end));
  return t;
end $$;

-- ---------- owner / admin ----------
create function add_private_expense(p_org uuid, p_title text, p_sub text, p_amount numeric, p_date date) returns uuid
language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  perform require_role(p_org, array['owner','admin']);
  if length(trim(coalesce(p_title, ''))) = 0 then raise exception 'title required'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'amount must be positive'; end if;
  insert into expenses(org_id, expense_date, title, main, sub, amount, visibility, kind, created_by_name)
    values (p_org, coalesce(p_date, (now() at time zone 'Asia/Bangkok')::date), trim(p_title), 'ค่าใช้จ่ายส่วนกลาง',
            coalesce(nullif(trim(p_sub), ''), 'อื่นๆ'), p_amount, 'private', 'manual', who_name(p_org))
    returning id into v;
  return v;
end $$;

create function price_watch(p_org uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform require_role(p_org, array['owner','admin']);
  return (
    select coalesce(jsonb_agg(to_jsonb(x) order by abs(x.pct) desc), '[]'::jsonb) from (
      select m.id, m.name, m.main, mp.base_price as base, round(last.unit_price, 2) as latest,
             round((last.unit_price - mp.base_price) / nullif(mp.base_price, 0) * 100, 1) as pct
      from master_items m
      join master_prices mp on mp.master_item_id = m.id
      join lateral (
        select si.actual / si.qty as unit_price from shopping_items si
        where si.master_item_id = m.id and si.status = 'completed' and si.actual is not null
        order by si.updated_at desc limit 1
      ) last on true
      where m.org_id = p_org and not m.archived and mp.base_price > 0
    ) x
  );
end $$;

-- ---------- privileges: only the functions above are callable by signed-in users ----------
revoke execute on all functions in schema public from public;
grant execute on function my_role(uuid) to authenticated;
grant execute on function add_master_item(uuid,text,text,text,text,numeric),
  update_master_item(uuid,text,text,text,text,numeric), open_list(uuid),
  add_list_item(uuid,uuid,text,text,text,text,numeric), update_item_qty(uuid,numeric), delete_item(uuid),
  send_list(uuid), set_item_checked(uuid,boolean), save_item_price(uuid,numeric), set_list_vat(uuid,boolean),
  close_list(uuid,boolean), add_private_expense(uuid,text,text,numeric,date), price_watch(uuid)
  to authenticated;
