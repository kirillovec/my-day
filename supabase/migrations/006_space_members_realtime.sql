-- Enable realtime updates for shared space members (My Day / syncDay).
-- Apply in Supabase SQL Editor.
do $$ begin
  alter publication supabase_realtime add table public.shared_space_members;
exception when duplicate_object then null;
end $$;
