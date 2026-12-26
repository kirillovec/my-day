# My Day — native Android integration

The former ANNA Android source has been imported into this repository at `android-native/`. It is no longer a Git submodule.

- Imported source revision: `cc129315da8bea41bc465d65d5bdcc996359739b`
- Native app ID retained for update compatibility: `com.duo.app`
- Visible product name: **My Day**
- Native code, Android tests, Supabase migrations, Edge Function, verification SQL and release documentation are now versioned inside this repository.

The Android app includes a native shared-space experience and a WebView tab for the My Day web planner. The root Android workflow builds this native project.

## Remaining migration gates

1. Confirm the native and web clients point to the intended same Supabase project.
2. Check migration history before applying any timestamped native migrations.
3. Migrate existing ANNA users/spaces from the former backend if that backend was separate. Do not merge accounts by matching email/phone strings.
4. Implement a shared session bridge and deliberate mapping between web planner records and native `duo_*` records.
5. Run Auth, RLS, Storage, account-deletion, offline queue, two-device and APK upgrade tests.
6. Verify website privacy and account-deletion information.

The old GitHub repository is not deleted yet. It remains a recovery source until the database and application migration have been verified. Repository deletion is also not exposed by the connected GitHub integration.
