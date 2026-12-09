<?php

namespace App\Http\Controllers\Frontends;

use App\Helpers\ImageManager;
use App\Http\Controllers\Controller;
use App\Http\Resources\BusinessCardResource;
use App\Models\Banner;
use App\Models\Business;
use App\Models\BusinessSetting;
use App\Models\Province;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    private const FEATURED_LIMIT = 6;

    public function index(): Response
    {
        $featured = Business::published()
            ->withRatingStats()
            ->with(['province:id,name,khmer_name', 'district:id,name,khmer_name', 'services:id,name,status,bussiness_id'])
            ->latest()
            ->limit(self::FEATURED_LIMIT)
            ->get();

        return Inertia::render('frontend/welcome', [
            'banners' => $this->activeBanners(),
            'featuredBusinesses' => BusinessCardResource::collection($featured)->resolve(),
            'stats' => [
                'shops' => Business::published()->count(),
                'provinces' => Province::count(),
            ],
        ]);
    }

    public function about(): Response
    {
        return Inertia::render('frontend/about', [
            'aboutBanner' => $this->settingImage('about_banner_image'),
        ]);
    }

    public function contact(): Response
    {
        return Inertia::render('frontend/contact', [
            'contactBanner' => $this->settingImage('contact_banner_image'),
        ]);
    }

    /**
     * @return \Illuminate\Support\Collection<int, array<string, mixed>>
     */
    private function activeBanners()
    {
        return Banner::active()
            ->ordered()
            ->get(['id', 'title', 'descriptions', 'image', 'url', 'sort_order']);
    }

    private function settingImage(string $type): ?string
    {
        return ImageManager::url(BusinessSetting::valueOf($type), 'business-settings');
    }
}
