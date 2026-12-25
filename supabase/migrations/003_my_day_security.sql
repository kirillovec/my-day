-- My Day hardening and private journal photo storage.
-- Apply after 001_user_data.sql and 002_shared_spaces.sql.

create or replace function public.guard_my_day_shared_space_identity()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.owner_id is distinct from old.owner_id then
    raise exception 'Shared space owner cannot be changed';
  end if;
  if new.invite_code is distinct from old.invite_code then
    raise exception 'Invite code cannot be changed directly';
  end if;
  return new;
end;
$$;

drop trigger if exists my_day_shared_space_identity_guard on public.shared_spaces;
create trigger my_day_shared_space_identity_guard
before update on public.shared_spaces
for each row execute function public.guard_my_day_shared_space_identity();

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
    if member_count >= 6 then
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

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values (
  'my-day-photos',
  'my-day-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = 5242880,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "My Day photos read own and shared" on storage.objects;
create policy "My Day photos read own and shared"
on storage.objects for select to authenticated
using (
  bucket_id = 'my-day-photos'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (
      (storage.foldername(name))[1] = 'spaces'
      and case
        when (storage.foldername(name))[2] ~* '^[0-9a-f-]{36}$'
        then public.is_my_day_space_member(((storage.foldername(name))[2])::uuid)
        else false
      end
    )
  )
);

drop policy if exists "My Day photos upload own and shared" on storage.objects;
create policy "My Day photos upload own and shared"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'my-day-photos'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (
      (storage.foldername(name))[1] = 'spaces'
      and case
        when (storage.foldername(name))[2] ~* '^[0-9a-f-]{36}$'
        then public.is_my_day_space_member(((storage.foldername(name))[2])::uuid)
        else false
      end
    )
  )
);

drop policy if exists "My Day photos update own and shared" on storage.objects;
create policy "My Day photos update own and shared"
on storage.objects for update to authenticated
using (
  bucket_id = 'my-day-photos'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (
      (storage.foldername(name))[1] = 'spaces'
      and case
        when (storage.foldername(name))[2] ~* '^[0-9a-f-]{36}$'
        then public.is_my_day_space_member(((storage.foldername(name))[2])::uuid)
        else false
      end
    )
  )
)
with check (
  bucket_id = 'my-day-photos'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (
      (storage.foldername(name))[1] = 'spaces'
      and case
        when (storage.foldername(name))[2] ~* '^[0-9a-f-]{36}$'
        then public.is_my_day_space_member(((storage.foldername(name))[2])::uuid)
        else false
      end
    )
  )
);

drop policy if exists "My Day photos delete own and shared" on storage.objects;
create policy "My Day photos delete own and shared"
on storage.objects for delete to authenticated
using (
  bucket_id = 'my-day-photos'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (
      (storage.foldername(name))[1] = 'spaces'
      and case
        when (storage.foldername(name))[2] ~* '^[0-9a-f-]{36}$'
        then public.is_my_day_space_member(((storage.foldername(name))[2])::uuid)
        else false
      end
    )
  )
);
