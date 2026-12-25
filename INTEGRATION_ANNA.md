# My Day — ANNA Android integration

The complete ANNA Android project is attached to this repository as the `android-native` Git submodule.

- Source repository: https://github.com/kirillovec/ANNA
- Imported source revision: `cc129315da8bea41bc465d65d5bdcc996359739b`
- Source PR: https://github.com/kirillovec/ANNA/pull/3
- Imported revision is the ANNA 0.11.1 Android 16 / secure sync / account deletion release-candidate branch.

## Included in the imported source

The pinned source revision contains the Kotlin/Jetpack Compose Android client, Room/SQLCipher offline cache and WorkManager outbox, account-scoped local storage, Supabase Auth/OAuth and pairing, private media handling, account deletion Edge Function, 19 timestamped Supabase migrations, SQL verification tests, Android instrumentation/unit tests, release workflows, privacy/account-deletion drafts and release documentation.

## Checkout

```bash
git submodule update --init --recursive
```

Open `android-native/settings.gradle.kts` as the Android Gradle project. The Android app is currently retained as a separate native application module under this repository; it has not yet been merged into the existing Vite/Capacitor web client or switched to the My Day Supabase schema.

## Required before retiring the ANNA source repository

1. Port the Android product identity/package/application ID and UI branding to My Day.
2. Reconcile the ANNA data model and its 19 migrations with My Day's existing Supabase schema. Do not apply both migration histories blindly to one project.
3. Implement and test a deliberate data migration for existing ANNA users/spaces; do not silently merge or delete accounts.
4. Configure one supported Auth/session strategy and shared account lifecycle across web, Android and Windows.
5. Run Android CI, web build, signed APK/AAB, two-device pairing/offline tests, Auth/Storage/account-deletion tests.
6. Verify website deployment and public privacy/account-deletion pages.

The ANNA repository remains the immutable source of the submodule until these gates pass. This integration commit does not archive or delete it.
