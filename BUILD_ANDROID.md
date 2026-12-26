# My Day Android build

The Android app is now built from the native Jetpack Compose project in `android-native/`. It combines the native shared-space features with the website planner in an embedded **My Day** tab.

- Display name: **My Day**
- Android application ID: `com.duo.app` (kept so existing ANNA installations can receive an in-place update)
- Version: `1.0.0` / versionCode `13`
- OAuth callback: `myday://auth/callback`
- Legacy `anna://` callbacks and invitation links remain accepted for compatibility.

GitHub Actions runs native unit tests, builds `android-native/app/build/outputs/apk/debug/app-debug.apk`, uploads the `my-day-android-apk` artifact and publishes `My-Day.apk` in a GitHub Release.

For a local build, open `android-native/settings.gradle.kts` in Android Studio or install Gradle 8.14.4 and run:

```bash
gradle -p android-native :app:testDebugUnitTest
gradle -p android-native -PSUPABASE_URL="YOUR_SUPABASE_URL" -PSUPABASE_PUBLISHABLE_KEY="YOUR_PUBLISHABLE_KEY" :app:assembleDebug
```

The native app reads the two Supabase values from Gradle properties. Never put a Supabase service-role key in the APK.

The Android app now contains the web planner in a WebView tab. Web and native modules still keep separate local sessions and distinct data models; cross-module record migration and a single shared session require a separate verified backend migration. The old ANNA repository is retained temporarily as a recovery source until those checks pass.
