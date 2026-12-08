<?php

/*
 * Vercel serverless entry (vercel-php runtime). Only /tmp is writable on Vercel,
 * so compiled views and framework caches are pointed there via env vars
 * (see .env.vercel.example). Everything else boots exactly like public/index.php.
 */

foreach (['/tmp/views', '/tmp/storage/framework/cache', '/tmp/storage/logs'] as $dir) {
    if (! is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
}

// The function lives at /api/index.php, so Symfony would treat "/api" as the base path
// and strip it from every URL (/api/public/... became /public/... → 404). Pretend we are
// the normal front controller at the web root.
$_SERVER['SCRIPT_FILENAME'] = __DIR__ . '/../public/index.php';
$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['PHP_SELF'] = '/index.php';

require __DIR__ . '/../public/index.php';
