# My Day — native Android client

This is the native Jetpack Compose Android client included in the unified My Day repository.

## Included features

- Email/password authentication, Google OAuth and SMS OTP when the corresponding Supabase providers are configured.
- Shared private space with invitation code and QR link.
- Chat, photos and short videos in private storage.
- Shared diary with date selection, text and photos.
- Shared tasks, shopping, calendar events, expenses, mood and wishes.
- Couple question games and activity ideas.
- Encrypted local storage, SQLCipher-backed offline queue and WorkManager retry.
- Account-scoped local data, export and account deletion flow.
- A **My Day** tab embedding the web planner at `https://kirillovec.ru/my-day/`.

## App identity

- Visible name: **My Day**
- Application ID: `com.duo.app` — intentionally retained to allow existing ANNA installs to update in place.
- Version: `1.0.0`, versionCode `13`.
- New callback scheme: `myday://`; legacy `anna://` links remain accepted for compatibility.

## Build

Open `android-native/settings.gradle.kts` in Android Studio, or install Gradle 8.14.4 and run from the repository root:

```bash
gradle -p android-native :app:testDebugUnitTest
gradle -p android-native -PSUPABASE_URL="YOUR_SUPABASE_URL" -PSUPABASE_PUBLISHABLE_KEY="YOUR_PUBLISHABLE_KEY" :app:assembleDebug
```

GitHub Actions runs unit tests and publishes the debug APK as `My-Day.apk`. A Play Store production release still requires a protected signing key and release verification.

## Backend

The native database migrations, Edge Function, SQL verification scripts and release/privacy documents are included under this folder and copied into the root `supabase/` directory. Read the root [Supabase setup](../../SUPABASE_SETUP.md) before applying migrations.

The web planner and native shared-space screens currently use separate data models and separate local sessions. A common Supabase project is supported, but cross-model record migration and a shared session bridge are not yet complete. Do not delete the old backend or backups before migration tests pass.
