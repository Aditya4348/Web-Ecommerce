#!/bin/sh
# Persiapan container backend: APP_KEY, database SQLite, migrasi, dan seed pertama kali.
set -e

DATA_DIR="$(dirname "$DB_DATABASE")"
mkdir -p "$DATA_DIR" storage/framework/cache storage/framework/sessions storage/framework/views storage/logs

# APP_KEY: pakai dari env; jika kosong, buat sekali lalu simpan di volume agar tetap sama setelah restart
if [ -z "$APP_KEY" ]; then
    KEY_FILE="$DATA_DIR/.app_key"
    if [ ! -f "$KEY_FILE" ]; then
        php -r "echo 'base64:'.base64_encode(random_bytes(32));" > "$KEY_FILE"
    fi
    APP_KEY="$(cat "$KEY_FILE")"
    export APP_KEY
fi

FIRST_RUN=false
if [ ! -f "$DB_DATABASE" ]; then
    touch "$DB_DATABASE"
    FIRST_RUN=true
fi

php artisan migrate --force --no-interaction

# Seed hanya saat database baru dibuat (data tidak tertimpa saat container restart)
if [ "$FIRST_RUN" = "true" ] && [ "${SEED_ON_FIRST_RUN:-true}" = "true" ]; then
    php artisan db:seed --force --no-interaction
fi

php artisan optimize --no-interaction

exec "$@"
