# My Day — Supabase setup

The web planner and native Android application should use the **same Supabase project**. The browser configuration is in `www/supabase-config.js`; the native Android build reads `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` from GitHub Actions secrets / Gradle properties. Never put a service-role key, database password or JWT secret in the client.

## 1. Web planner migrations

In Supabase Dashboard → SQL Editor, check whether these migrations are already applied. If not, apply them in this order:

1. `supabase/migrations/001_user_data.sql`
2. `supabase/migrations/002_shared_spaces.sql`
3. `supabase/migrations/003_my_day_security.sql`
4. `supabase/migrations/004_space_member_limit_50.sql`

These create the web planner's private user payload, shared spaces (1–50 members) and private photo storage.

## 2. Native shared-space migrations

The native Android module's database schema has been copied into the same repository and into the root `supabase/migrations/` folder. Its 19 timestamped migrations create and secure the `duo_*` tables, private media bucket, invitation RPCs, diary records, account-deletion routines and RLS policies.

Before applying them, inspect Supabase → Database → Migrations and the existing schema. If the ANNA backend was already deployed to this exact Supabase project, **do not run these SQL files again**. If it was deployed to a different project, the migrations can create the native schema in the My Day project, but existing user data and accounts are not automatically copied.

If the native schema is not present and no corresponding migrations have been applied, run the files matching `supabase/migrations/2026*.sql` in timestamp order, after the three web migrations. Keep the existing timestamped migration names unchanged.

## 3. Account and redirect configuration

Enable Email authentication in Authentication → Sign In / Providers → Email. Enable Google only after entering the OAuth Web Client ID and Client Secret in Supabase. SMS login requires a separately configured SMS provider and may incur provider charges.

For Android, add these redirects to Authentication → URL Configuration:

- `myday://auth/callback` — current native app callback.
- `anna://auth/callback` — compatibility for older installed versions.
- `https://kirillovec.ru/my-day/` — website.

New invitation links use `myday://pair/invite?code=...`; legacy `anna://pair/invite?code=...` links are still accepted by the Android app.

The native Android package ID remains `com.duo.app` so existing installations can update in place. The visible app name is My Day.

## 4. Native Android build secrets

In GitHub → Settings → Secrets and variables → Actions, configure:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`

The APK can still build without these values, but native cloud authentication and sync will not be configured. Use only a publishable/anon key in the APK.

## 5. Account deletion Edge Function

The native account-deletion flow uses the Edge Function in `supabase/functions/delete-account/index.ts`. Review the release runbook and deploy the function to the same Supabase project before advertising account deletion as production-ready. Never expose the Supabase service-role key in the Android app or website.

## 6. Verification

After confirming the correct migration state:

1. Run `supabase/verification/verify_backend.sql`.
2. Run the RLS, Storage and account-deletion transaction checks in `supabase/verification/` in a safe test environment.
3. Test registration, email confirmation, password reset and Google OAuth on web and Android.
4. Sign in with two separate accounts on two devices. Test creating and joining a shared space, chat, diary text/photo, tasks, offline changes and account deletion.
5. Sign in to the embedded web planner and verify its own planner sync.

## 7. Current integration boundary

The Android app contains both native shared-space screens and an embedded My Day web planner. Both clients are intended to use the same Supabase project, but the web planner's `user_data/shared_spaces` model and the native app's `duo_*` model remain separate. The WebView currently has its own browser session; it does not automatically inherit the native Android login. A deliberate account/data migration and shared-session bridge are still required before claiming that every task, diary item and session is synchronized across all screens.

Do not delete the previous Supabase project, user accounts, backups or the old GitHub source repository until the data migration and two-device checks have passed.
