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

require __DIR__ . '/../public/index.php';
