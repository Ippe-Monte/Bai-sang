-- 0003: user-defined main categories (หมวดหลัก) per organization
-- Replaces the fixed CHECK on master_items.main and shopping_items.main with a
-- composite foreign key (org_id, main) -> categories(org_id, name).
-- Renaming a category cascades to products and list items; a category in use cannot be deleted (archive instead).

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (length(btrim(name)) between 1 and 60),
  sort int not null default 0,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  unique (org_id, name)
);

alter table public.categories enable row level security;
drop policy if exists categories_select on public.categories;
create policy categories_select on public.categories for select to authenticated
  using (public.my_role(org_id) is not null);
grant select on public.categories to authenticated;

-- seed the five original categories for every existing organization
insert into public.categories (org_id, name, sort)
select o.id, m.name, m.ord
from public.organizations o
cross join (values ('อาหารทะเล',1), ('เนื้อสัตว์',2), ('ผัก',3), ('เครื่องปรุง',4), ('ของใช้',5)) as m(name, ord)
on conflict (org_id, name) do nothing;

-- new organizations get the same defaults
create or replace function public.seed_categories() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.categories (org_id, name, sort) values
    (new.id,'อาหารทะเล',1), (new.id,'เนื้อสัตว์',2), (new.id,'ผัก',3), (new.id,'เครื่องปรุง',4), (new.id,'ของใช้',5)
  on conflict (org_id, name) do nothing;
  return new;
end $$;
drop trigger if exists organizations_seed_categories on public.organizations;
create trigger organizations_seed_categories after insert on public.organizations
  for each row execute function public.seed_categories();

-- replace the fixed value lists with foreign keys
alter table public.master_items drop constraint if exists master_items_main_check;
alter table public.shopping_items drop constraint if exists shopping_items_main_check;
alter table public.master_items drop constraint if exists master_items_main_fk;
alter table public.master_items add constraint master_items_main_fk
  foreign key (org_id, main) references public.categories (org_id, name) on update cascade on delete restrict;
alter table public.shopping_items drop constraint if exists shopping_items_main_fk;
alter table public.shopping_items add constraint shopping_items_main_fk
  foreign key (org_id, main) references public.categories (org_id, name) on update cascade on delete restrict;

-- owner/admin manage categories through these functions only
create or replace function public.add_category(p_org uuid, p_name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_sort int;
begin
  perform require_role(p_org, array['owner','admin']);
  if length(btrim(coalesce(p_name, ''))) = 0 then raise exception 'กรอกชื่อหมวด'; end if;
  select coalesce(max(sort), 0) + 1 into v_sort from categories where org_id = p_org;
  begin
    insert into categories (org_id, name, sort) values (p_org, btrim(p_name), v_sort) returning id into v_id;
  exception when unique_violation then
    raise exception 'มีหมวดชื่อนี้อยู่แล้ว';
  end;
  return v_id;
end $$;

create or replace function public.update_category(p_id uuid, p_name text, p_sort int, p_archived boolean) returns void
language plpgsql security definer set search_path = public as $$
declare v_org uuid;
begin
  select org_id into v_org from categories where id = p_id;
  if not found then raise exception 'ไม่พบหมวด'; end if;
  perform require_role(v_org, array['owner','admin']);
  begin
    update categories set
      name = coalesce(nullif(btrim(p_name), ''), name),
      sort = coalesce(p_sort, sort),
      archived = coalesce(p_archived, archived)
    where id = p_id;
  exception when unique_violation then
    raise exception 'มีหมวดชื่อนี้อยู่แล้ว';
  end;
end $$;

revoke all on function public.add_category(uuid, text) from public;
revoke all on function public.update_category(uuid, text, int, boolean) from public;
grant execute on function public.add_category(uuid, text) to authenticated;
grant execute on function public.update_category(uuid, text, int, boolean) to authenticated;
