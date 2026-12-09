<?php

namespace App\Http\Controllers\Backends;

use Inertia\Inertia;
use Illuminate\Http\Request;
use App\Helpers\ImageManager;
use App\Models\BusinessSetting;
use App\Http\Controllers\Controller;

class SeoController extends Controller
{
    /**
     * Display the SEO settings form.
     */
    private const KEYS = [
        'meta_title',
        'meta_description',
        'meta_keywords',
        'google_analytics_id',
        'facebook_pixel_id',
        'google_site_verification',
        'robots_txt',
    ];

    public function index()
    {
        $settings = BusinessSetting::whereIn('type', [...self::KEYS, 'seo_image', 'name', 'name_translations'])
            ->pluck('value', 'type');

        $siteName = json_decode((string) ($settings['name_translations'] ?? ''), true)['en'] ?? $settings['name'] ?? config('app.name');

        return Inertia::render('admin/seo/Index', [
            'settings' => collect(self::KEYS)->mapWithKeys(fn ($k) => [$k => (string) ($settings[$k] ?? '')]),
            'seoImage' => $settings['seo_image'] ?? null,
            'siteName' => $siteName,
            'defaultRobots' => self::defaultRobots(),
        ]);
    }

    /** Default robots.txt served when the setting is empty (see routes/web.php). */
    public static function defaultRobots(): string
    {
        return "User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ".url('/sitemap.xml');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'type' => ['required', 'array'],
            'type.meta_title' => ['nullable', 'string', 'max:120'],
            'type.meta_description' => ['nullable', 'string', 'max:500'],
            'type.meta_keywords' => ['nullable', 'string', 'max:500'],
            'type.google_analytics_id' => ['nullable', 'string', 'max:50', 'regex:/^(G|UA|GT|AW)-[A-Z0-9-]+$/i'],
            'type.facebook_pixel_id' => ['nullable', 'string', 'max:50', 'regex:/^\d+$/'],
            'type.google_site_verification' => ['nullable', 'string', 'max:100'],
            'type.robots_txt' => ['nullable', 'string', 'max:5000'],
            'seo_image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:4096'],
            'remove_seo_image' => ['nullable', 'boolean'],
        ], [
            'type.google_analytics_id.regex' => 'Use a measurement ID like G-XXXXXXXXXX.',
            'type.facebook_pixel_id.regex' => 'The Pixel ID is numbers only.',
            'seo_image.max' => 'The share image must be under 4 MB.',
        ]);

        foreach (self::KEYS as $key) {
            // Empty input clears the setting (ConvertEmptyStringsToNull turns "" into null).
            BusinessSetting::updateOrCreate(['type' => $key], ['value' => trim((string) ($validated['type'][$key] ?? ''))]);
        }

        $current = BusinessSetting::where('type', 'seo_image')->first();
        if ($request->hasFile('seo_image') || $request->boolean('remove_seo_image')) {
            $newPath = $request->hasFile('seo_image') ? ImageManager::uploadImage($request->file('seo_image'), 'seo') : null;
            if ($current?->value) {
                ImageManager::deleteImage($current->value, 'seo');
            }
            BusinessSetting::updateOrCreate(['type' => 'seo_image'], ['value' => $newPath]);
        }

        return to_route('seo.index')->with('success', __('SEO settings saved.'));
    }

    /**
     * Update the SEO settings (alias for store).
     */
    public function update(Request $request, $id = null)
    {
        return $this->store($request);
    }
}
