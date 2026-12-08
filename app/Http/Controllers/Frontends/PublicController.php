<?php

namespace App\Http\Controllers\Frontends;

use App\Http\Controllers\Controller;
use App\Models\Business;
use App\Models\Province;
use App\Models\District;
use App\Models\Commune;
use App\Models\Village;
use App\Models\Service;
use App\Http\Resources\BusinessCardResource;
use App\Http\Resources\BusinessDetailResource;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class PublicController extends Controller
{
    private const PER_PAGE = 12;

    public function businesses(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'service' => ['nullable', 'string', 'max:100'],
            'province_id' => ['nullable', 'integer'],
            'district_id' => ['nullable', 'integer'],
            'commune_id' => ['nullable', 'integer'],
            'village_id' => ['nullable', 'integer'],
            'user_lat' => ['nullable', 'numeric', 'between:-90,90', 'required_with:user_lng'],
            'user_lng' => ['nullable', 'numeric', 'between:-180,180', 'required_with:user_lat'],
        ]);

        $hasLocation = isset($filters['user_lat'], $filters['user_lng']);

        $query = Business::published()
            ->withRatingStats()
            ->with(['province:id,name', 'district:id,name', 'services:id,name,status,bussiness_id'])
            ->when($hasLocation, fn ($q) => $q->withDistanceFrom((float) $filters['user_lat'], (float) $filters['user_lng']))
            ->when($filters['search'] ?? null, fn ($q, $term) => $q->whereLike('name', '%' . $this->escapeLike($term) . '%'))
            ->when($filters['province_id'] ?? null, fn ($q, $id) => $q->where('province_id', $id))
            ->when($filters['district_id'] ?? null, fn ($q, $id) => $q->where('district_id', $id))
            ->when($filters['commune_id'] ?? null, fn ($q, $id) => $q->where('commune_id', $id))
            ->when($filters['village_id'] ?? null, fn ($q, $id) => $q->where('village_id', $id))
            ->when($filters['service'] ?? null, fn ($q, $term) => $q->whereHas(
                'services',
                fn ($s) => $s->where('status', true)->whereLike('name', '%' . $this->escapeLike($term) . '%')
            ));

        $hasLocation ? $query->orderBy('distance') : $query->latest();

        $businesses = $query->paginate(self::PER_PAGE)->withQueryString();

        return Inertia::render('frontend/public/businesses/index', [
            'businesses' => BusinessCardResource::collection($businesses)->response()->getData(true),
            'provinces' => Province::query()->orderBy('name')->get(['id', 'name']),
            'filters' => array_filter(
                $request->only(['search', 'province_id', 'district_id', 'commune_id', 'village_id', 'service']),
                fn ($v) => $v !== null && $v !== ''
            ),
            'userLocation' => $hasLocation
                ? ['lat' => (float) $filters['user_lat'], 'lng' => (float) $filters['user_lng']]
                : null,
        ]);
    }

    public function businessDetail(Business $business): Response
    {
        abort_unless($business->status && $business->is_vierify, 404);

        $business->load([
            'province:id,name',
            'district:id,name',
            'commune:id,name',
            'village:id,name',
            'owner:id,name,phone,first_name,last_name',
            'images:id,business_id,path,sort_order',
            'services' => fn ($q) => $q->where('status', true)->select(['id', 'name', 'price', 'descriptions', 'bussiness_id']),
            'reviews' => fn ($q) => $q->with('user:id,name')->latest()->limit(10),
        ])->loadCount('reviews')->loadAvg('reviews', 'rate');

        $nearby = Business::published()
            ->withRatingStats()
            ->with(['province:id,name', 'district:id,name'])
            ->where('district_id', $business->district_id)
            ->whereKeyNot($business->id)
            ->limit(3)
            ->get();

        return Inertia::render('frontend/public/businesses/show', [
            'business' => BusinessDetailResource::make($business)->resolve(),
            'nearbyBusinesses' => BusinessCardResource::collection($nearby)->resolve(),
        ]);
    }

    private function escapeLike(string $value): string
    {
        return addcslashes($value, '%_\\');
    }

    public function getDistricts($province)
    {
        $districts = District::where('province_id', $province)->get();
        return response()->json($districts);
    }

    public function getCommunes($district)
    {
        $communes = Commune::where('district_id', $district)->get();
        return response()->json($communes);
    }

    public function getVillages($commune)
    {
        $villages = Village::where('commune_id', $commune)->get();
        return response()->json($villages);
    }

    /**
     * Approximate (city-level) location from Vercel's edge geo headers.
     * Fallback for desktops without GPS. Nothing is stored. 204 when unknown (e.g. local dev).
     */
    public function ipLocation(Request $request): \Symfony\Component\HttpFoundation\Response
    {
        $lat = $request->header('x-vercel-ip-latitude');
        $lng = $request->header('x-vercel-ip-longitude');

        if (! is_numeric($lat) || ! is_numeric($lng) || abs((float) $lat) > 90 || abs((float) $lng) > 180) {
            return response()->noContent();
        }

        return response()->json(['lat' => (float) $lat, 'lng' => (float) $lng])
            ->header('Cache-Control', 'private, no-store');
    }

    public function reverseGeocode(Request $request)
    {
        $request->validate([
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
        ]);

        $lat = $request->latitude;
        $lng = $request->longitude;

        // For Cambodia, this is a simplified reverse geocoding
        // In a real application, you would use a proper geocoding service like:
        // - Google Maps Geocoding API
        // - OpenStreetMap Nominatim
        // - Here Geocoding API
        
        // For now, we'll return the closest location based on a simple proximity check
        // This is a basic implementation - you should replace with a proper geocoding service
        
        try {
            // Find the closest province/district/commune/village based on coordinates
            // This is a simplified example - you'd need actual coordinate data for locations
            
            // For demonstration, let's assume we have coordinate data and find closest match
            // In reality, you'd want to store lat/lng for each location in your database
            // or use a proper geocoding service
            
            // Sample logic (replace with actual geocoding):
            $business = Business::withDistanceFrom((float) $lat, (float) $lng)
                ->orderBy('distance')
                ->with(['province', 'district', 'commune', 'village'])
                ->first();

            if ($business) {
                return response()->json([
                    'province_id' => $business->province_id,
                    'district_id' => $business->district_id,
                    'commune_id' => $business->commune_id,
                    'village_id' => $business->village_id,
                    'location_name' => $business->province?->name . ', ' . $business->district?->name
                ]);
            }

            // Fallback: return a default location (e.g., Phnom Penh)
            $defaultProvince = Province::whereLike('name', '%Phnom Penh%')->first();
            if ($defaultProvince) {
                $defaultDistrict = District::where('province_id', $defaultProvince->id)->first();
                
                return response()->json([
                    'province_id' => $defaultProvince->id,
                    'district_id' => $defaultDistrict?->id,
                    'commune_id' => null,
                    'village_id' => null,
                    'location_name' => 'Phnom Penh (estimated)'
                ]);
            }

            return response()->json([
                'province_id' => null,
                'district_id' => null,
                'commune_id' => null,
                'village_id' => null,
                'location_name' => 'Location not found'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Unable to determine location',
            ], 500);
        }
    }

    public function expandMapsUrl(Request $request)
    {
        $request->validate([
            'url' => 'required|string|url',
        ]);

        $url = $request->input('url');
        \Log::info('Processing Google Maps URL: ' . $url);

        try {
            // Check if it's a shortened Google Maps URL that needs expansion
            if (strpos($url, 'maps.app.goo.gl') !== false || strpos($url, 'goo.gl/maps') !== false) {
                // Use cURL to follow redirects and get the final URL
                $ch = curl_init();
                curl_setopt($ch, CURLOPT_URL, $url);
                curl_setopt($ch, CURLOPT_HEADER, true);
                curl_setopt($ch, CURLOPT_NOBODY, true);
                curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
                curl_setopt($ch, CURLOPT_MAXREDIRS, 10);
                curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
                curl_setopt($ch, CURLOPT_TIMEOUT, 15);
                curl_setopt($ch, CURLOPT_USERAGENT, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
                
                $response = curl_exec($ch);
                $finalUrl = curl_getinfo($ch, CURLINFO_EFFECTIVE_URL);
                $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
                curl_close($ch);

                \Log::info('URL expansion result: ' . $finalUrl . ' (HTTP: ' . $httpCode . ')');

                if ($httpCode >= 200 && $httpCode < 400 && $finalUrl) {
                    $expandedUrl = $finalUrl;
                } else {
                    return response()->json([
                        'error' => 'Could not expand the shortened URL. Please try a different link.',
                        'debug_info' => [
                            'http_code' => $httpCode,
                            'final_url' => $finalUrl
                        ]
                    ], 400);
                }
            } else {
                // URL doesn't need expansion
                $expandedUrl = $url;
            }

            \Log::info('Parsing coordinates from: ' . $expandedUrl);

            // Parse coordinates from the expanded URL
            $coordinates = $this->parseGoogleMapsCoordinates($expandedUrl);

            if (!$coordinates) {
                return response()->json([
                    'error' => 'Could not extract coordinates from this Google Maps link.',
                    'debug_info' => [
                        'original_url' => $url,
                        'expanded_url' => $expandedUrl,
                        'patterns_tested' => $this->getPatternTestResults($expandedUrl)
                    ]
                ], 400);
            }

            \Log::info('Extracted coordinates: ' . json_encode($coordinates));

            // Validate coordinates are reasonable for Cambodia
            if (!$this->validateCambodiaCoordinates($coordinates['lat'], $coordinates['lng'])) {
                return response()->json([
                    'error' => 'This location appears to be outside Cambodia. Please share a location within Cambodia.',
                    'coordinates' => $coordinates
                ], 400);
            }

            return response()->json([
                'success' => true,
                'expanded_url' => $expandedUrl,
                'coordinates' => $coordinates
            ]);

        } catch (\Exception $e) {
            \Log::error('Error processing Google Maps URL: ' . $e->getMessage());
            return response()->json([
                'error' => 'Error processing the Google Maps link.'
            ], 500);
        }
    }

    private function parseGoogleMapsCoordinates($url)
    {
        // Pattern 1: @lat,lng,zoom format (most common)
        // Example: /@11.5564,104.9282,17z or /@11.5564,104.9282,17z/data=...
        if (preg_match('/@(-?\d+\.?\d*),(-?\d+\.?\d*)/', $url, $matches)) {
            return [
                'lat' => (float) $matches[1],
                'lng' => (float) $matches[2]
            ];
        }

        // Pattern 2: !3d and !4d format (3D coordinates)
        // Example: /data=!3m1!4b1!4m6!3m5!1s0x0:0x0!2s!3d11.5564!4d104.9282
        if (preg_match('/!3d(-?\d+\.?\d*)!4d(-?\d+\.?\d*)/', $url, $matches)) {
            return [
                'lat' => (float) $matches[1],
                'lng' => (float) $matches[2]
            ];
        }

        // Pattern 3: q=lat,lng format
        if (preg_match('/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/', $url, $matches)) {
            return [
                'lat' => (float) $matches[1],
                'lng' => (float) $matches[2]
            ];
        }

        // Pattern 4: search/lat,lng format
        if (preg_match('/\/search\/(-?\d+\.?\d*),(-?\d+\.?\d*)/', $url, $matches)) {
            return [
                'lat' => (float) $matches[1],
                'lng' => (float) $matches[2]
            ];
        }

        // Pattern 5: ll parameter
        if (preg_match('/[?&]ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/', $url, $matches)) {
            return [
                'lat' => (float) $matches[1],
                'lng' => (float) $matches[2]
            ];
        }

        // Pattern 6: center parameter
        if (preg_match('/[?&]center=(-?\d+\.?\d*),(-?\d+\.?\d*)/', $url, $matches)) {
            return [
                'lat' => (float) $matches[1],
                'lng' => (float) $matches[2]
            ];
        }

        // Pattern 7: coordinates in URL path after place name
        if (preg_match('/\/place\/[^\/]*\/@(-?\d+\.?\d*),(-?\d+\.?\d*),/', $url, $matches)) {
            return [
                'lat' => (float) $matches[1],
                'lng' => (float) $matches[2]
            ];
        }

        // Pattern 8: More flexible @ pattern with optional decimals
        if (preg_match('/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/', $url, $matches)) {
            return [
                'lat' => (float) $matches[1],
                'lng' => (float) $matches[2]
            ];
        }

        // Pattern 9: dir/ coordinates (Google Maps directions)
        if (preg_match('/\/dir\/[^\/]*\/(-?\d+\.?\d*),(-?\d+\.?\d*)/', $url, $matches)) {
            return [
                'lat' => (float) $matches[1],
                'lng' => (float) $matches[2]
            ];
        }

        // Pattern 10: Very loose coordinate pattern - any two numbers separated by comma
        // This should be last as it's very broad
        if (preg_match('/(-?\d{1,2}\.\d+),(-?\d{2,3}\.\d+)/', $url, $matches)) {
            $lat = (float) $matches[1];
            $lng = (float) $matches[2];
            
            // Basic sanity check - lat should be between -90 and 90, lng between -180 and 180
            if ($lat >= -90 && $lat <= 90 && $lng >= -180 && $lng <= 180) {
                return [
                    'lat' => $lat,
                    'lng' => $lng
                ];
            }
        }

        return null;
    }

    private function getPatternTestResults($url)
    {
        $patterns = [
            '@lat,lng format' => '/@(-?\d+\.?\d*),(-?\d+\.?\d*)/',
            '!3d!4d format' => '/!3d(-?\d+\.?\d*)!4d(-?\d+\.?\d*)/',
            'q=lat,lng format' => '/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/',
            'search/lat,lng format' => '/\/search\/(-?\d+\.?\d*),(-?\d+\.?\d*)/',
            'll parameter' => '/[?&]ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/',
            'center parameter' => '/[?&]center=(-?\d+\.?\d*),(-?\d+\.?\d*)/',
            'place/@lat,lng format' => '/\/place\/[^\/]*\/@(-?\d+\.?\d*),(-?\d+\.?\d*),/',
            'flexible @ pattern' => '/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/',
            'dir/ coordinates' => '/\/dir\/[^\/]*\/(-?\d+\.?\d*),(-?\d+\.?\d*)/',
            'loose coordinates' => '/(-?\d{1,2}\.\d+),(-?\d{2,3}\.\d+)/'
        ];

        $results = [];
        foreach ($patterns as $name => $pattern) {
            $matches = [];
            $results[$name] = preg_match($pattern, $url, $matches) ? $matches : 'No match';
        }

        return $results;
    }

    private function validateCambodiaCoordinates($lat, $lng)
    {
        // Cambodia approximate bounds
        $minLat = 10.0;
        $maxLat = 15.0;
        $minLng = 102.0;
        $maxLng = 108.0;
        
        return $lat >= $minLat && $lat <= $maxLat && $lng >= $minLng && $lng <= $maxLng;
    }

    public function getServices()
    {
        $services = Service::select(['id', 'name'])
            ->where('status', true)
            ->whereHas('business', function ($query) {
                $query->where('status', true)->where('is_vierify', true);
            })
            ->distinct()
            ->limit(10)
            ->get()
            ->map(function ($service) {
                return [
                    'id' => $service->id,
                    'name' => $service->name,
                    'slug' => \Str::slug($service->name)
                ];
            })
            ->unique('name')
            ->take(8);

        return response()->json($services->values());
    }
}