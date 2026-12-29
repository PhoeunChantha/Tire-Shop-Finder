# Tire Shop Finder Cambodia

A location-based directory of tire shops across Cambodia, in English and Khmer. Visitors find shops near them, owners list their own shop, and admins verify listings before they go public.

## Features

**Visitors**
- Search the directory by province, district, commune and village
- "Use my location" search: shops sorted by distance, with GPS matched to the Cambodian administrative areas
- Shop pages with photos, services, opening hours and reviews
- English and Khmer interface

**Shop owners**
- Sign up with email or Google and submit a shop
- Manage shop details, photos and services from a dashboard
- In-app and Web Push alerts

**Admins**
- Verify or reject listings, one at a time or in bulk
- Manage shops, services, users, roles, permissions and banners
- Moderate reviews
- Business and SEO settings, sitemap and `robots.txt`
- Trash for deleted shops (kept 30 days) and an activity history

## How listing works

1. A signed-in user submits a shop. It starts as pending.
2. An admin reviews it and verifies or rejects it.
3. Only verified shops appear on the public site.

## Tech stack

| Layer | Choice |
| --- | --- |
| Backend | Laravel 12 (PHP 8.2+), Inertia.js |
| Frontend | React 19, TypeScript, Tailwind CSS 4, shadcn/ui |
| Build | Vite 7 |
| Database | MySQL or SQLite locally, Postgres (Neon) in production |
| Permissions | spatie/laravel-permission |
| Hosting | Vercel, with Neon Object Storage for uploads |

## Getting started

Requirements: PHP 8.2+, Composer, Node.js 22, and MySQL or SQLite.

```bash
git clone https://github.com/PhoeunChantha/Tire-Shop-Finder.git
cd Tire-Shop-Finder

composer install
npm install

cp .env.example .env
php artisan key:generate
```

`.env.example` uses SQLite. For MySQL, set `DB_CONNECTION=mysql` and fill in the other `DB_*` values. Then:

```bash
php artisan migrate
composer dev
```

`composer dev` starts the Laravel server, the queue worker and Vite. The site runs at http://localhost:8000.

### Location data

The migrations create the `provinces`, `districts`, `communes` and `villages` tables but do not fill them. Import your own Cambodian location data before using location search or the shop form.

### First admin

Register on the site, then run `php artisan tinker`:

```php
$user = App\Models\User::where('email', 'you@example.com')->firstOrFail();
$user->assignRole(Spatie\Permission\Models\Role::findOrCreate('admin', 'web'));
```

The admin panel is at `/admin/dashboard`.

### Sample shops

Researched shops in `database/data/cambodia-tire-shops.json` can be imported as pending listings. Running the command again skips shops that are already imported.

```bash
php artisan shops:import --dry-run   # preview
php artisan shops:import
```

Each listing records its `source_url`. Most come from [OpenStreetMap](https://www.openstreetmap.org/copyright) (© OpenStreetMap contributors, ODbL), the rest from pitstopkh.com.

### Optional services

| Feature | Variables |
| --- | --- |
| Google login | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` |
| Web Push alerts | `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` |
| Contact form mail | `MAIL_*` |
| S3-compatible uploads | `UPLOADS_DRIVER=s3`, `NEON_S3_*` |

Without them, uploads are stored in `public/uploads` and mail is written to the log.

## Development

| Command | Purpose |
| --- | --- |
| `composer dev` | Server, queue and Vite together |
| `composer test` | PHPUnit tests (in-memory SQLite) |
| `npm run build` | Production build |
| `npm run lint` | ESLint with auto-fix |
| `npm run types` | TypeScript check |
| `npm run format` | Prettier |

## Project layout

```
app/Http/Controllers/Frontends/   Public site and shop owner pages
app/Http/Controllers/Backends/    Admin panel
app/Services/                     Business logic (shop saving, reverse geocoding)
resources/js/pages/               Inertia React pages
resources/js/components/          Shared UI components
routes/web.php                    Application routes
tests/Feature/                    Feature tests
```

## Deployment

The app is set up for Vercel (`vercel.json`, entry point `api/index.php`) with a Neon Postgres database.

1. Copy the variables from `.env.vercel.example` into the Vercel project settings.
2. Use the direct Neon host, not the `-pooler` one.
3. Run `php artisan migrate --force` against the production database.
4. Deploy.

Only `/tmp` is writable on Vercel, so uploads must go to object storage.

See [CLAUDE.md](CLAUDE.md) for architecture and design system notes.
