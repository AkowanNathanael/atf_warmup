# To-Do List Web App

A clean, responsive, multi-user to-do list web application built for the Warm Up Exercise. Users can sign up, manage multiple lists, track open vs. completed items with optional due dates, and access their data securely from any device.

## Live Demo & Repository

- **Live URL:** URL here (e.g. `https://your-app.onrender.com` or Laravel Cloud URL)_
- **Repository:** _Add your GitHub/GitLab repository URL here_

## Test Account (Seeded)

After running migrations and seeders (locally or on your host), judges can log in right away with:

- **Email:** `demo@example.com`
- **Password:** `Password123!`

The demo account comes pre-populated with two lists (**Product Launch** and **Weekly Errands**) containing a mix of open, completed, due-today, and overdue items.

## Features Implemented

### Core Requirements
- **Authentication:** Sign up, log in, and log out with email and password. Sessions persist across page refreshes. Signed-out visitors are redirected to `/login` and cannot reach any list or item endpoints.
- **Validation & Errors:** Inline error messages for empty fields, duplicate accounts, and invalid login credentials.
- **Lists:** Create, rename, and delete lists (with a confirmation dialog). Sidebar shows each list's open item count.
- **Items:** Add items, edit item text inline (or double-click), toggle done/not done, and delete items. Completed items are visibly struck through, dimmed, and sorted to the bottom.
- **Server-Side Persistence & Isolation:** All lists and items are stored in the server database and scoped strictly to the authenticated user via Laravel Policies (`TodoListPolicy`, `TodoItemPolicy`). Accessing or modifying another user's list or item returns `403 Forbidden`.

### Stretch Goals Included
- **Due dates** on items with **Overdue** and **Due today** badges
- **Filtering** by **All**, **Open**, and **Done**, plus a **Clear completed** action
- **Dark mode** support (via existing appearance settings and system theme tokens)
- **Keyboard accessibility** & ARIA labels on controls (Enter to save, Escape to cancel inline edits)
- **Automated tests & CI** via PHPUnit and GitHub Actions (`.github/workflows/tests.yml`)

## Tech Stack & Hosting

- **Backend:** PHP 8.3+, Laravel 13, Laravel Fortify (session auth & bcrypt/argon2 password hashing), Laravel Policies
- **Frontend:** React 19, Inertia.js v3, TypeScript, Tailwind CSS v4, Radix UI / shadcn components, Lucide icons
- **Database:** SQLite (default for local dev; swap `DB_CONNECTION` to PostgreSQL/MySQL for persistent production hosting)
- **Hosting:** Any HTTPS PHP host (recommended: **Laravel Cloud**, **Render**, **Railway**, or **Fly.io**)

## Security Practices

- Passwords are always hashed via Laravel's `'hashed'` Eloquent cast (`bcrypt`/`argon2id`), never stored in plain text.
- Secrets (`APP_KEY`, database credentials, etc.) live in `.env` and are excluded from version control via `.gitignore`.
- Every list and item endpoint requires `auth` middleware and runs explicit policy authorization (`Gate::authorize`).
- Login attempts are rate-limited (`5 requests/minute` per email + IP).
- Production mode forces HTTPS URLs via `URL::forceScheme('https')`.

## Run Locally

### Prerequisites
- PHP >= 8.3 (with SQLite, mbstring, openssl, pdo_sqlite extensions)
- Composer
- Node.js >= 20 and npm

### Steps

```bash
# 1. Install PHP dependencies
composer install

# 2. Create environment file and generate app key
cp .env.example .env
php artisan key:generate

# 3. Create SQLite database, run migrations, and seed demo account
touch database/database.sqlite
php artisan migrate --seed

# 4. Install frontend dependencies and build assets
npm install
npm run build

# 5. Start the local server
php artisan serve
```

Visit `http://localhost:8000` in your browser.

### Running Tests & Checks

```bash
php artisan test
npm run types:check
composer ci:check
```

## Deploying to Production (HTTPS)

1. Push this repository to GitHub/GitLab.
2. Connect the repo to your host (e.g., Laravel Cloud, Railway, Render, or Fly.io).
3. Configure environment variables:
   - `APP_ENV=production`
   - `APP_DEBUG=false`
   - `APP_KEY=` (generated with `php artisan key:generate --show`)
   - `APP_URL=https://your-live-domain`
   - Database credentials (`DB_CONNECTION=pgsql` / `mysql` recommended for persistence across redeploys)
4. Run build & release commands:
   - `composer install --no-dev --optimize-autoloader`
   - `npm ci && npm run build`
   - `php artisan migrate --force && php artisan db:seed --force`
5. Verify the live HTTPS URL, test signing up a new user, and confirm the seeded demo account works.

## Known Issues

- The starter kit includes two-factor authentication, passkeys, and password reset routes in settings; password reset emails require configuring an SMTP/mail provider (`MAIL_MAILER`) in production.
- Email verification is intentionally disabled so new users can sign up and start managing lists immediately without requiring SMTP.
