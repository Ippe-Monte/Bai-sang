-- 0004: many orders per day. Each kitchen order gets a number BN26-MMDD-NN (NN restarts each day),
-- a kitchen can keep sending orders all day, the buyer can change quantities before pricing, and an
-- order can be closed only when every item has a price.

alter table shopping_lists add column if not exists order_no text;

-- one draft per organization (the order being written now); any number of sent, still-open orders
drop index if exists one_open_list_per_org;
create unique index if not exists one_draft_per_org on shopping_lists(org_id) where status = 'open' and not sent;
create unique index if not exists order_no_per_org on shopping_lists(org_id, order_no) where order_no is not null;

create or replace function next_order_no(p_org uuid, p_day date) returns text
language plpgsql security definer set search_path = public as $$
declare pre text := 'BN' || to_char(p_day, 'YY') || '-' || to_char(p_day, 'MMDD') || '-'; n int;
begin
  select count(*) into n from shopping_lists where org_id = p_org and order_no like pre || '%';
  return pre || lpad((n + 1)::text, 2, '0');
end $$;

-- the kitchen's draft: an unsent open list; a draft left from an earlier day moves to today
create or replace function open_list_id(p_org uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare v uuid; today date := (now() at time zone 'Asia/Bangkok')::date;
begin
  select id into v from shopping_lists where org_id = p_org and status = 'open' and not sent;
  if v is null then
    insert into shopping_lists(org_id, list_date) values (p_org, today) returning id into v;
  else
    update shopping_lists set list_date = today where id = v and list_date < today;
  end if;
  return v;
end $$;

create or replace function send_list(p_list uuid) returns void
language plpgsql security definer set search_path = public as $$
declare L shopping_lists; n int; today date := (now() at time zone 'Asia/Bangkok')::date; no text;
begin
  select * into L from shopping_lists where id = p_list;
  if not found then raise exception 'not found'; end if;
  perform require_role(L.org_id, array['requester','owner','admin']);
  if L.status <> 'open' or L.sent then raise exception 'list is closed'; end if;
  select count(*) into n from shopping_items where list_id = p_list;
  if n = 0 then raise exception 'list is empty'; end if;
  update shopping_lists set sent = true, sent_at = now(), list_date = today,
    order_no = next_order_no(L.org_id, today) where id = p_list
    returning order_no into no;
  perform add_log(L.org_id, p_list, 'ส่งรายการ ' || no || ' ให้คนซื้อ (' || n || ' รายการ)');
end $$;

-- buyer may change the quantity of an item that is not priced yet (e.g. ordered 2 kg, bought 1 kg)
create or replace function update_item_qty(p_item uuid, p_qty numeric) returns void
language plpgsql security definer set search_path = public as $$
declare it shopping_items; L shopping_lists; r text;
begin
  select * into it from shopping_items where id = p_item;
  if not found then raise exception 'not found'; end if;
  select * into L from shopping_lists where id = it.list_id;
  r := require_role(it.org_id, array['requester','buyer','owner','admin']);
  if p_qty is null or p_qty <= 0 then raise exception 'quantity must be positive'; end if;
  if r = 'requester' and (it.checked or L.status <> 'open') then raise exception 'item is locked'; end if;
  if r = 'buyer' and (L.status <> 'open' or it.status = 'completed') then raise exception 'item is locked'; end if;
  if it.qty = p_qty then return; end if;
  update shopping_items set qty = p_qty, updated_at = now() where id = p_item;
  if L.sent then
    perform add_log(it.org_id, L.id, 'แก้จำนวน ' || it.name || ' จาก ' || it.qty || ' เป็น ' || p_qty || ' ' || it.unit);
  end if;
end $$;

-- an order can be summed only after it was sent and every item has a price
create or replace function close_list(p_list uuid, p_vat boolean) returns numeric
language plpgsql security definer set search_path = public as $$
declare L shopping_lists; t numeric; unpriced int;
begin
  select * into L from shopping_lists where id = p_list;
  if not found then raise exception 'not found'; end if;
  perform require_role(L.org_id, array['buyer','owner','admin']);
  if L.status <> 'open' then raise exception 'list already closed'; end if;
  if not L.sent then raise exception 'order not sent yet'; end if;
  select count(*) into unpriced from shopping_items where list_id = p_list and actual is null;
  if unpriced > 0 then raise exception 'ยังลงราคาไม่ครบ (เหลือ % รายการ)', unpriced; end if;
  update shopping_lists set vat = coalesce(p_vat, false) where id = p_list;
  update shopping_lists set status = 'completed', closed_at = now() where id = p_list;
  insert into expenses(org_id, list_id, shopping_item_id, expense_date, title, main, sub, amount, visibility, kind, created_by_name)
    select org_id, list_id, id, L.list_date, name, main, sub, actual, 'public', 'bill', who_name(L.org_id)
    from shopping_items where list_id = p_list and actual is not null;
  if coalesce(p_vat, false) then
    insert into expenses(org_id, list_id, expense_date, title, main, sub, amount, visibility, kind, created_by_name)
      values (L.org_id, p_list, L.list_date, 'VAT 7% ' || coalesce(L.order_no, '') , 'ภาษี', 'VAT 7%', 0, 'public', 'vat', who_name(L.org_id));
  end if;
  perform recompute_list(p_list);
  select total into t from shopping_lists where id = p_list;
  perform add_log(L.org_id, p_list, 'สรุปบิล ' || coalesce(L.order_no, '') || ' ยอดรวม ' || t || ' บาท' || (case when coalesce(p_vat, false) then ' (มี VAT 7%)' else ' (ไม่มี VAT)' end));
  return t;
end $$;

-- numbers for orders sent before this migration, in the order they were sent
do $$
declare r record;
begin
  for r in select id, org_id, list_date from shopping_lists where sent and order_no is null order by org_id, sent_at nulls last, created_at
  loop
    update shopping_lists set order_no = next_order_no(r.org_id, r.list_date) where id = r.id;
  end loop;
end $$;
