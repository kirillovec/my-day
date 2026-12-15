# My Day — ежедневник

Business-style planner for web and Android. Tasks, calendar, goals, habits, notes, statistics, JSON backup/restore, offline PWA.

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run start
```

Open the printed local URL. For Android, install Android Studio and SDK, then run `npm install`, `npx cap add android`, `npx cap sync android`, and build from Android Studio or `cd android && ./gradlew assembleDebug`.

## Supabase cloud sync

Create a separate Supabase project, run `supabase/migrations/001_user_data.sql` in its SQL Editor, then add the Project URL and publishable/anon key to `www/supabase-config.js`. Never use a service_role/secret key in the client. Host the web app over HTTPS.

Cloud sync stores one JSON payload per user; it currently replaces the saved payload rather than merging concurrent edits. Configure email confirmation according to your Supabase Auth settings.

## APK

GitHub Actions workflow `.github/workflows/android-apk.yml` builds a debug APK on push to `main` or `master` and uploads artifact `my-day-debug-apk`. This is a debug build, not a Play Store release.


Build workflow: see the Actions tab for the debug APK artifact.


Android build workflow updated: SDK packages are installed explicitly.
