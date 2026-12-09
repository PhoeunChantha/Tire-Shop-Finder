<?php

namespace App\Http\Middleware;

use App\Models\BusinessSetting;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Session;

/**
 * Site language, first match wins:
 * ?lang= → visitor's choice (session, then 1-year `locale` cookie) → admin "Default language" setting → config.
 */
class LocalizationMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        $available = config('app.available_locales', ['en', 'km']);
        $valid = fn ($l) => is_string($l) && in_array($l, $available, true);

        if ($valid($request->query('lang'))) {
            Session::put('locale', $request->query('lang'));
        }

        $locale = collect([
            Session::get('locale'),
            $request->cookie('locale'),
            fn () => $this->siteDefault(),
            config('app.locale'),
        ])->map(fn ($v) => $v instanceof \Closure ? $v() : $v)->first($valid) ?? 'en';

        App::setLocale($locale);

        return $next($request);
    }

    private function siteDefault(): ?string
    {
        try {
            return BusinessSetting::valueOf('default_language');
        } catch (\Throwable) {
            return null; // settings table not ready (fresh install / tests)
        }
    }
}
