# Supabase migrations (syncDay / My Day)

Миграции применяются вручную в Supabase SQL Editor (Dashboard). Файлы с датами (`2026…`) — хронологические; файлы 001–006 — актуальные изменения My Day.

Важно: не переносите старые файлы (duo_schema, anna_*, RLS-фиксы) в архив — поздние миграции (RLS policy cleanup, account deletion) ссылаются на объекты, созданные в duo_schema. Порядок применения сохранять.

Актуальные миграции My Day:
- 001_user_data.sql — личные данные (user_data)
- 002_shared_spaces.sql — общие пространства, RPC create/join
- 003_my_day_security.sql — усиление безопасности
- 004_space_member_limit_50.sql — лимит участников 50
- 005_space_member_names.sql — display_name участников + RPC чтения/задания имени
- 006_space_members_realtime.sql — realtime-обновление списка участников
