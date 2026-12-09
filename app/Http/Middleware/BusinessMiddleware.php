<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class BusinessMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     */
    public function handle(Request $request, Closure $next)
    {
        if (!Auth::check()) {
            return to_route('login');
        }

        $user = Auth::user();

        // Allow admin users to access business dashboard (for testing/management)
        if ($user->hasRole('admin')) {
            return $next($request);
        }

        // Not an owner yet: take them straight to the shop form.
        if (! $user->hasRole('business')) {
            // Shop made for them by an admin: grant the owner role instead of looping to the form.
            if (\App\Models\Business::where('created_by', $user->id)->exists()) {
                $user->assignRole('business');

                return $next($request);
            }

            return to_route('business.create')->with('info', __('List your tire shop to get your dashboard.'));
        }

        return $next($request);
    }
}