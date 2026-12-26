# My Day — Android integration

The former standalone Android application has been imported into `android-native/` in this repository. The native source, tests, Supabase migrations, Edge Function and release documentation now live with the web planner.

- Visible app name: **My Day**
- Android application ID: `com.duo.app` (kept for update compatibility)
- New callback scheme: `myday://`; legacy `anna://` links remain accepted.
- Native source revision imported: `cc129315da8bea41bc465d65d5bdcc996359739b`

The app has native shared-space features and a tab embedding the web planner at `https://kirillovec.ru/my-day/`. The root GitHub Actions workflow builds the native APK.

## Remaining integration work

The browser planner's `user_data/shared_spaces` model and the native client's `duo_*` model remain separate, as do their local sessions. A common Supabase project is intended, but existing user data must be migrated deliberately and the shared-session bridge still needs implementation and testing. Check [SUPABASE_SETUP.md](SUPABASE_SETUP.md) before applying SQL.

The previous GitHub repository is retained temporarily as a recovery source. The connected GitHub integration does not expose repository deletion, and deleting the source before the backend migration is verified would be unsafe.
