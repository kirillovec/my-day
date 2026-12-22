# My Day — ежедневник

A cross-platform daily planner for Android, Windows, and the web. Shared app logic includes tasks, calendar, goals, habits, notes, statistics, themes, localization, offline use, JSON backups, and optional Supabase sync.

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run start
```

## Android

The GitHub Actions workflow builds a debug APK on pushes to `main` or `master`. Download the `my-day-android-apk` artifact from the Actions run. For local builds:

```bash
npm install
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

## Windows

The Windows desktop build uses Electron and produces an x64 NSIS installer:

```bash
npm install
npm run desktop:dev
npm run desktop:dist
```

The installer is written to `release/`. The GitHub Actions workflow uploads it as `my-day-windows-installer`.

## Supabase authentication, cloud sync and shared spaces

The web app uses the Supabase project configured in `www/supabase-config.js`. The browser key must be a Supabase publishable key; never put a service-role or secret key in this repository.

### Database setup

In the Supabase Dashboard, open **SQL Editor** and run these migrations in order if they have not already been applied:

1. `supabase/migrations/001_user_data.sql` — private per-account planner data with row-level security.
2. `supabase/migrations/002_shared_spaces.sql` — invite-code shared spaces, membership checks and Realtime publication.

The signed-in user can keep a private planner synced across devices, create a shared space, and invite another registered user by code. Shared task, goal and note payloads are visible only to members of that space. Changes are sent through Supabase Realtime; simultaneous edits are currently resolved by the user's explicit reload prompt, not by field-level merge.

### Authentication providers

In **Authentication → Providers**:

- Enable **Email**. Configure email confirmation and the SMTP settings appropriate for your project.
- Enable **Google** and enter the OAuth Client ID and Client Secret from Google Cloud Console.

In **Authentication → URL Configuration**, set the Site URL to:

`https://kirillovec.github.io/my-day/`

Add these Redirect URLs:

- `https://kirillovec.github.io/my-day/`
- `http://localhost:5173/` (local Vite development)

Google OAuth in the browser requires the matching authorized redirect URI shown by Supabase's Google provider settings to be added in Google Cloud Console. Packaged Android and Windows OAuth deep-link return flows are not yet implemented or verified; email/password and Google should not be advertised as tested in those packages until that is completed.

### App behavior and safety

- Email sign-in and registration are separate actions; registration may require email confirmation.
- The first login checks for existing local and cloud data and asks which copy to keep if both contain data.
- Use **Save to cloud** or **Load from cloud** to manually choose the direction.
- Shared spaces are optional; use **Create shared space** and send the generated code to another authenticated user.
- Realtime updates prompt before replacing local changes. Keep a JSON export before the first sync or when switching devices.

## Notes

- Android artifact is currently a debug APK, not a Play Store-signed release.
- Windows artifact is an unsigned x64 installer; Windows SmartScreen may show a publisher warning.
- Google OAuth and email-confirmation redirects need provider-side callback configuration and have not been verified end-to-end in the packaged desktop app.
