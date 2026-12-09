<?php

namespace App\Http\Middleware;

use App\Helpers\ImageManager;
use App\Models\BusinessSetting;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines how to format page titles.
     *
     * @see https://inertiajs.com/title-and-meta
     *
     * @param  string  $title
     * @return string
     */
    public function title(string $title): string
    {
        // Try to get business name from settings, fallback to config
        $businessName = BusinessSetting::valueOf('business_name', config('app.name'));

        // If title is empty, use business name
        if (empty($title)) {
            return $businessName;
        }
        
        // If title matches business name, just return title
        if ($title === $businessName) {
            return $title;
        }
        
        // Return title with business name
        return $title . ' - ' . $businessName;
    }

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $request->user()?->load('roles'),
            ],
            'flash' => fn (): array => array_filter([
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'info' => $request->session()->get('info'),
                'warning' => $request->session()->get('warning'),
            ]),
            'ziggy' => fn (): array => [
                ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'locale' => app()->getLocale(),
            'availableLocales' => config('app.available_locales', ['en', 'km']),
            'businessSettings' => fn (): array => BusinessSetting::allCached(),
            'uploadsUrl' => ImageManager::baseUrl(),
            // Alerts: bell badge + Web Push public key (safe to expose).
            'unreadNotifications' => fn (): int => $request->user()?->unreadNotifications()->count() ?? 0,
            'vapidPublicKey' => config('services.webpush.public_key'),
        ];
    }
}
