-- Shared My Day workspaces. Apply this migration in Supabase SQL Editor.
create table if not exists public.shared_spaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  invite_code text not null unique,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.shared_space_members (
  space_id uuid not null references public.shared_spaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  joined_at timestamptz not null default now(),
  primary key (space_id,user_id)
);
alter table public.shared_spaces enable row level security;
alter table public.shared_space_members enable row level security;
create or replace function public.is_my_day_space_member(p_space_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $
  select exists (
    select 1
    from public.shared_space_members m
    where m.space_id = p_space_id
      and m.user_id = (select auth.uid())
  );
$;
revoke all on function public.is_my_day_space_member(uuid) from public, anon;
grant execute on function public.is_my_day_space_member(uuid) to authenticated;
drop policy if exists "Members can read shared spaces" on public.shared_spaces;
create policy "Members can read shared spaces" on public.shared_spaces for select to authenticated
using (public.is_my_day_space_member(id));
drop policy if exists "Members can update shared spaces" on public.shared_spaces;
create policy "Members can update shared spaces" on public.shared_spaces for update to authenticated
using (exists(select 1 from public.shared_space_members m where m.space_id=id and m.user_id=(select auth.uid())))
with check (exists(select 1 from public.shared_space_members m where m.space_id=id and m.user_id=(select auth.uid())));
drop policy if exists "Users can read memberships in their spaces" on public.shared_space_members;
create policy "Users can read memberships in their spaces" on public.shared_space_members for select to authenticated
using (public.is_my_day_space_member(space_id));
create or replace function public.create_my_day_space()
returns table(space_id uuid, invite_code text)
language plpgsql security definer set search_path=public,auth
as $$
declare new_id uuid; new_code text;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 new_code := upper(substr(encode(gen_random_bytes(8),'hex'),1,10));
 insert into public.shared_spaces(owner_id,invite_code) values(auth.uid(),new_code) returning id into new_id;
 insert into public.shared_space_members(space_id,user_id,role) values(new_id,auth.uid(),'owner');
 return query select new_id,new_code;
end; $$;
create or replace function public.join_my_day_space(p_invite_code text)
returns table(space_id uuid, invite_code text)
language plpgsql security definer set search_path=public,auth
as $$
declare found_id uuid; found_code text;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select s.id,s.invite_code into found_id,found_code from public.shared_spaces s where s.invite_code=upper(trim(p_invite_code));
 if found_id is null then raise exception 'Invite code not found'; end if;
 insert into public.shared_space_members(space_id,user_id,role) values(found_id,auth.uid(),'member')
 on conflict(space_id,user_id) do nothing;
 return query select found_id,found_code;
end; $$;
revoke all on function public.create_my_day_space() from public,anon;
grant execute on function public.create_my_day_space() to authenticated;
revoke all on function public.join_my_day_space(text) from public,anon;
grant execute on function public.join_my_day_space(text) to authenticated;
grant select,update on public.shared_spaces to authenticated;
grant select on public.shared_space_members to authenticated;
do $$ begin
 alter publication supabase_realtime add table public.shared_spaces;
exception when duplicate_object then null;
end $$;
