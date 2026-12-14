-- BaiSang phase 1: profiles, organizations, memberships (role assigned after join), invites, RLS, RPCs

create table profiles (
  user_id      text primary key default auth.user_id(),
  email        text not null default '',
  display_name text not null default '',
  created_at   timestamptz not null default now()
);

create table organizations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (length(trim(name)) > 0),
  type        text not null default 'ร้านอาหาร',
  phone       text not null default '',
  address     text not null default '',
  created_by  text not null default auth.user_id(),
  created_at  timestamptz not null default now()
);

create table memberships (
  org_id       uuid not null references organizations(id) on delete cascade,
  user_id      text not null,
  display_name text not null default '',
  role         text check (role in ('owner','admin','requester','buyer')), -- null = joined, waiting for a role
  joined_at    timestamptz not null default now(),
  role_set_by  text,
  role_set_at  timestamptz,
  primary key (org_id, user_id)
);

create table invites (
  code        text primary key,
  org_id      uuid not null references organizations(id) on delete cascade,
  created_by  text not null,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '7 days',
  used_by     text,
  used_at     timestamptz
);

-- role of the signed-in user in an organization (null if not a member)
create function my_role(p_org uuid) returns text
language sql stable security definer set search_path = public as $$
  select role from memberships where org_id = p_org and user_id = auth.user_id()
$$;

alter table profiles      enable row level security;
alter table organizations enable row level security;
alter table memberships   enable row level security;
alter table invites       enable row level security;

create policy profiles_self_select on profiles for select using (user_id = auth.user_id());
create policy organizations_member_select on organizations for select using (my_role(id) is not null);
-- a member sees only their own row; owner and admin see every row of their organization
create policy memberships_select on memberships for select
  using (user_id = auth.user_id() or my_role(org_id) in ('owner','admin'));
create policy invites_admin_select on invites for select using (my_role(org_id) in ('owner','admin'));

grant usage on schema public to authenticated;
grant select on profiles, organizations, memberships, invites to authenticated;

-- RPCs: every change goes through these
create function ensure_profile(p_email text, p_name text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.user_id() is null then raise exception 'not signed in'; end if;
  insert into profiles (user_id, email, display_name) values (auth.user_id(), coalesce(p_email,''), coalesce(p_name,''))
  on conflict (user_id) do update set email = excluded.email,
    display_name = case when excluded.display_name <> '' then excluded.display_name else profiles.display_name end;
end $$;

create function create_organization(p_name text, p_type text, p_phone text, p_address text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_name text;
begin
  if auth.user_id() is null then raise exception 'not signed in'; end if;
  if length(trim(coalesce(p_name,''))) = 0 then raise exception 'company name required'; end if;
  select display_name into v_name from profiles where user_id = auth.user_id();
  insert into organizations (name, type, phone, address) values (trim(p_name), coalesce(p_type,'ร้านอาหาร'), coalesce(p_phone,''), coalesce(p_address,''))
    returning id into v_id;
  insert into memberships (org_id, user_id, display_name, role, role_set_by, role_set_at)
    values (v_id, auth.user_id(), coalesce(v_name,''), 'owner', auth.user_id(), now());
  return v_id;
end $$;

create function update_organization(p_org uuid, p_name text, p_type text, p_phone text, p_address text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if my_role(p_org) not in ('owner','admin') then raise exception 'only owner or admin'; end if;
  update organizations set name = trim(p_name), type = coalesce(p_type,type), phone = coalesce(p_phone,''), address = coalesce(p_address,'')
    where id = p_org;
end $$;

create function create_invite(p_org uuid) returns text
language plpgsql security definer set search_path = public as $$
declare v_code text;
begin
  if my_role(p_org) not in ('owner','admin') then raise exception 'only owner or admin'; end if;
  v_code := 'INV-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
  insert into invites (code, org_id, created_by) values (v_code, p_org, auth.user_id());
  return v_code;
end $$;

-- joining: membership starts with no role; owner or admin assigns it afterwards
create function join_with_invite(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_inv invites; v_name text;
begin
  if auth.user_id() is null then raise exception 'not signed in'; end if;
  select * into v_inv from invites where code = upper(trim(p_code)) for update;
  if not found or v_inv.used_at is not null or v_inv.expires_at < now() then raise exception 'invalid or used invite'; end if;
  if exists (select 1 from memberships where org_id = v_inv.org_id and user_id = auth.user_id()) then raise exception 'already a member'; end if;
  select display_name into v_name from profiles where user_id = auth.user_id();
  insert into memberships (org_id, user_id, display_name, role) values (v_inv.org_id, auth.user_id(), coalesce(v_name,''), null);
  update invites set used_by = auth.user_id(), used_at = now() where code = v_inv.code;
  return v_inv.org_id;
end $$;

-- owner or admin assigns a role. Owner role cannot be granted or changed here, and nobody changes their own role.
create function set_member_role(p_org uuid, p_user text, p_role text) returns void
language plpgsql security definer set search_path = public as $$
declare v_target memberships;
begin
  if my_role(p_org) not in ('owner','admin') then raise exception 'only owner or admin'; end if;
  if p_user = auth.user_id() then raise exception 'cannot change your own role'; end if;
  if p_role not in ('requester','buyer','admin') then raise exception 'invalid role'; end if;
  select * into v_target from memberships where org_id = p_org and user_id = p_user;
  if not found then raise exception 'not a member'; end if;
  if v_target.role = 'owner' then raise exception 'cannot change owner'; end if;
  update memberships set role = p_role, role_set_by = auth.user_id(), role_set_at = now()
    where org_id = p_org and user_id = p_user;
end $$;

revoke execute on all functions in schema public from public;
grant execute on function ensure_profile(text,text), create_organization(text,text,text,text),
  update_organization(uuid,text,text,text,text), create_invite(uuid), join_with_invite(text),
  set_member_role(uuid,text,text) to authenticated;
