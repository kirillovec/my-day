-- My Day: raise shared space capacity from 6 to 50 members.
-- Apply after 001_user_data.sql, 002_shared_spaces.sql and 003_my_day_security.sql.

create or replace function public.join_my_day_space(p_invite_code text)
returns table(space_id uuid, invite_code text)
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  found_id uuid;
  found_code text;
  member_count integer;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select s.id, s.invite_code
    into found_id, found_code
    from public.shared_spaces s
   where s.invite_code = upper(trim(p_invite_code));

  if found_id is null then
    raise exception 'Invite code not found';
  end if;

  if not exists (
    select 1 from public.shared_space_members m
     where m.space_id = found_id and m.user_id = auth.uid()
  ) then
    select count(*) into member_count
      from public.shared_space_members m
     where m.space_id = found_id;
    if member_count >= 50 then
      raise exception 'This shared space is full';
    end if;
    insert into public.shared_space_members(space_id, user_id, role)
    values(found_id, auth.uid(), 'member')
    on conflict(space_id, user_id) do nothing;
  end if;

  return query select found_id, found_code;
end;
$$;

revoke all on function public.join_my_day_space(text) from public, anon;
grant execute on function public.join_my_day_space(text) to authenticated;
