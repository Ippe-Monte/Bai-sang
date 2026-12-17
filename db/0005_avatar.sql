-- BaiSang: user profile photo (small square JPEG stored as a data URL, max about 60 KB)
alter table profiles add column avatar_url text
  check (avatar_url is null or (avatar_url like 'data:image/jpeg;base64,%' and length(avatar_url) <= 90000));

create function set_avatar(p_url text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.user_id() is null then raise exception 'not signed in'; end if;
  update profiles set avatar_url = nullif(p_url, '') where user_id = auth.user_id();
  if not found then raise exception 'profile not found'; end if;
end $$;

grant execute on function set_avatar(text) to authenticated;
