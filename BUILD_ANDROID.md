# Android build

The Android release workflow builds a debug-signed, installable APK from the current `main` branch and publishes it as the latest GitHub Release asset named `My-Day.apk`.

The build bundles the web application with Vite before Capacitor syncs the Android platform. Google OAuth uses the `com.myday.planner://auth/callback` redirect and requires the Supabase redirect allow-list and Google provider credentials documented in `SUPABASE_SETUP.md`.
