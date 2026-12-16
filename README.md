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

## Supabase cloud sync

The app is configured to use the existing Supabase project. The table and row-level security policies are defined in `supabase/migrations/001_user_data.sql`. Only the public publishable key belongs in the client. Never put a service-role or secret key in this repository or in an app package.

Cloud sync stores one JSON payload per user. It does not merge simultaneous edits. When both the device and cloud contain data, the app now avoids silently replacing either copy; choose whether to upload the device copy or explicitly load the cloud copy. Export a JSON backup before switching directions.

## Notes

- Android artifact is currently a debug APK, not a Play Store-signed release.
- Windows artifact is an unsigned x64 installer; Windows SmartScreen may show a publisher warning.
- Google OAuth and email-confirmation redirects need provider-side callback configuration and have not been verified end-to-end in the packaged desktop app.
