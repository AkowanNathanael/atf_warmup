#!/usr/bin/env sh
set -e

PORT="${PORT:-8080}"

# Configure Apache to listen on Render's injected PORT
sed -ri "s/Listen 80/Listen ${PORT}/g" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:80>/<VirtualHost *:${PORT}>/g" /etc/apache2/sites-available/000-default.conf

# If using SQLite, ensure the database file exists and is writable
if [ "${DB_CONNECTION:-sqlite}" = "sqlite" ]; then
    DB_FILE="${DB_DATABASE:-/var/www/html/database/database.sqlite}"
    mkdir -p "$(dirname "$DB_FILE")"
    touch "$DB_FILE"
    chown www-data:www-data "$DB_FILE"
fi

# Ensure storage and cache permissions
chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

# Optimize Laravel for production
php artisan package:discover --ansi --no-interaction
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Run database migrations automatically on boot
php artisan migrate --force --no-interaction

# Optional demo seed (set SEED_DEMO=true in Render env vars to seed demo@example.com)
if [ "${SEED_DEMO:-false}" = "true" ]; then
    php artisan db:seed --force --no-interaction
fi

exec apache2-foreground
