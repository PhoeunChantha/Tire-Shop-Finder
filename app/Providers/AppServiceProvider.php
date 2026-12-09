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
    }
}
