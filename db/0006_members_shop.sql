-- BaiSang: remove members (owner and admin) and delete a shop (owner only)
-- owner: may remove anyone except self; admin: may remove anyone except owner and self

create function remove_member(p_org uuid, p_user text) returns void
language plpgsql security definer set search_path = public as $$
declare v_my text; v_target memberships;
begin
  v_my := my_role(p_org);
  if v_my not in ('owner','admin') then raise exception 'only owner or admin'; end if;
  if p_user = auth.user_id() then raise exception 'cannot remove yourself'; end if;
  select * into v_target from memberships where org_id = p_org and user_id = p_user;
  if not found then raise exception 'not a member'; end if;
  if v_target.role = 'owner' then raise exception 'cannot remove owner'; end if;
  delete from memberships where org_id = p_org and user_id = p_user;
end $$;

create function delete_org(p_org uuid, p_name text) returns void
language plpgsql security definer set search_path = public as $$
declare v_name text;
begin
  if my_role(p_org) is distinct from 'owner' then raise exception 'only owner'; end if;
  select name into v_name from organizations where id = p_org;
  if v_name is null then raise exception 'shop not found'; end if;
  if trim(coalesce(p_name, '')) <> v_name then raise exception 'shop name does not match'; end if;
  delete from organizations where id = p_org;
end $$;

revoke execute on function remove_member(uuid,text), delete_org(uuid,text) from public;
grant execute on function remove_member(uuid,text), delete_org(uuid,text) to authenticated;
