<?php

namespace App\Providers;

use App\Http\Observers\RoleObserver;
use App\Models\Business;
use App\Http\Observers\BusinessObserver;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\Vite;
use App\Http\Observers\PermissionObserver;
use Illuminate\Support\ServiceProvider;
use Spatie\Permission\Models\Permission;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);
        // Shared Inertia props (auth, flash, settings) live in HandleInertiaRequests.
        // Register observers
        Role::observe(RoleObserver::class);
        Permission::observe(PermissionObserver::class);
        Business::observe(BusinessObserver::class);
        \App\Models\Review::observe(\App\Http\Observers\ReviewObserver::class);

        // Windows PHP (local dev) needs an OpenSSL config for the EC keys Web Push uses.
        if (PHP_OS_FAMILY === 'Windows' && ! getenv('OPENSSL_CONF') && is_file($cnf = dirname(PHP_BINARY).'/extras/ssl/openssl.cnf')) {
            putenv('OPENSSL_CONF='.$cnf);
        }
    }
}
