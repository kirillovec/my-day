# My Day — Supabase setup

The web and Android builds use the Supabase project already configured in `www/supabase-config.js`. Android builds bundle the Capacitor plugins with Vite before syncing the native project. Android builds bundle the Capacitor plugins with Vite before syncing the native project. Never place a Supabase service-role key in the client application.

## Database and photo storage

In the Supabase Dashboard, open **SQL Editor** and run these repository migrations in order:

1. `supabase/migrations/001_user_data.sql`
2. `supabase/migrations/002_shared_spaces.sql`
3. `supabase/migrations/003_my_day_security.sql`

Migration 003 protects shared-space identity fields, limits a shared space to six members, creates the private `my-day-photos` bucket, and adds owner/member storage policies. The app keeps compressed local copies and uploads journal photos to private storage when the bucket is available.

## Email authentication

In **Authentication → Sign In / Providers → Email**, enable Email/password. Set the desired email-confirmation policy. The app supports registration, sign-in, sign-out and password-reset email.

## Google authentication

In **Authentication → Sign In / Providers → Google**, enable the provider and enter the OAuth Client ID and Client Secret from Google Cloud Console.

The Supabase OAuth callback to register in Google Cloud is:

`https://hbxywniuouwyydgnildc.supabase.co/auth/v1/callback`

Add these redirect URLs to the Supabase Auth URL configuration:

- `https://kirillovec.github.io/my-day/`
- `com.myday.planner://auth/callback` (required for Android OAuth and email-confirmation callbacks) (required for Android OAuth and email-confirmation callbacks)

For the Android app, Google sign-in opens the system browser and returns through the Capacitor deep-link scheme. The custom scheme must remain `com.myday.planner`, matching the Capacitor app ID.

## Smoke tests after applying settings

- Create an Email account, confirm it if required, then sign in.
- Use password reset and follow the email link.
- Sign in with Google from both the website and Android APK.
- Create a shared space on one account and join from a second account.
- Add a journal entry and photo, then verify it appears on the second device.
- Test simultaneous edits to separate tasks and verify merged updates are retained.

The Google provider cannot be enabled from repository code alone: the OAuth Client ID and Client Secret must be entered in the Supabase Dashboard.