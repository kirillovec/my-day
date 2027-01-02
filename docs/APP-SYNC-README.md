# Syncday (2SPACE)

Веб-часть приложения: www/ (app.js, cloud.js, index.html, supabase-config.js, public/).
Сборки: android-native/ (нативный Kotlin APK), electron/ (Windows NSIS).
Supabase: проект hbxywniuouwyydgnildc, миграции в supabase/migrations (001–006 применены).

## Синхронизация с сайтом
Сайт kirillovec.ru/my-day собирается workflow «Deploy static site to GitHub Pages»
из репозитория kirillovec/kirillovec: он делает checkout этого репозитория
(kirillovec/my-day, работает через редирект), запускает `vite build` из папки www
и публикует результат по пути /my-day/. Пуши в этот репозиторий сайт не деплоят —
деплой запускается вручную или пушем в kirillovec/kirillovec.

## Правки
Любые правки вносить в www/ — это единственный источник веб-версии.
