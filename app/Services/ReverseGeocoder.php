<?php

namespace App\Services;

use App\Models\Business;
use App\Models\Commune;
use App\Models\District;
use App\Models\Province;
use App\Models\Village;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

/**
 * GPS point → our Province / District / Commune / Village ids.
 *
 * Location tables have names but no coordinates, so we ask OpenStreetMap Nominatim for the
 * address at the point and match its names (minus Khan/Sangkat/Srok/Khum/Phum prefixes)
 * against our tables. Province comes from the ISO code (KH-12 → provinces.code 12).
 * If OSM is unreachable we fall back to a verified shop within 3 km.
 */
class ReverseGeocoder
{
    private const PREFIXES = '/^(khan|sangkat|srok|khum|krong|phum|district|commune|village|city|municipality|province)\s+/i';

    private const SKIP_KEYS = ['country', 'country_code', 'postcode', 'road', 'house_number', 'amenity', 'shop', 'building'];

    /** @return array{province_id:?int,district_id:?int,commune_id:?int,village_id:?int,location_name:?string} */
    public function locate(float $lat, float $lng): array
    {
        $address = $this->nominatim($lat, $lng);

        return $address !== null ? $this->match($address) : $this->nearestShop($lat, $lng);
    }

    /** @param array<string,string> $address */
    public function match(array $address): array
    {
        $names = collect($address)
            ->except(self::SKIP_KEYS)
            ->filter(fn ($v, $k) => is_string($v) && ! str_starts_with($k, 'ISO'))
            ->map(fn ($v) => self::normalize($v))
            ->filter();
        // Several provinces share their name with a district and commune inside them (Kampong Cham),
        // so the province's own name must not be used to pick those.
        $candidates = $names->except('state')->unique()->values();

        $province = null;
        if (preg_match('/^KH-(\d+)$/', $address['ISO3166-2-lvl4'] ?? '', $m)) {
            $province = Province::where('code', $m[1])->first();
        }
        $province ??= $this->best(Province::all(['id', 'name']), $names->unique()->values());

        $district = $commune = $village = null;
        if ($province) {
            $district = $this->best(District::where('province_id', $province->id)->get(['id', 'name']), $candidates);

            $commune = $this->best(
                Commune::where($district ? 'district_id' : 'province_id', $district->id ?? $province->id)->get(['id', 'name', 'district_id']),
                $candidates,
            );
            // Commune found without a district (OSM often skips the Khan/Srok level): take its district.
            if ($commune && ! $district) {
                $district = District::find($commune->district_id);
            }

            if ($commune) {
                $village = $this->best(Village::where('commune_id', $commune->id)->get(['id', 'name']), $candidates);
            }
        }

        return [
            'province_id' => $province?->id,
            'district_id' => $district?->id,
            'commune_id' => $commune?->id,
            'village_id' => $village?->id,
            'location_name' => collect([$commune?->name, $district?->name, $province?->name])->filter()->implode(', ') ?: null,
        ];
    }

    /** @return array<string,string>|null */
    private function nominatim(float $lat, float $lng): ?array
    {
        // ~11 m grid: neighbours share the cache, and Nominatim's 1 req/s policy stays safe.
        $key = sprintf('revgeo:%.4f:%.4f', $lat, $lng);

        return Cache::remember($key, now()->addDays(30), function () use ($lat, $lng) {
            try {
                $res = Http::timeout(6)
                    ->withHeaders(['User-Agent' => config('app.name').' location lookup ('.config('app.url').')'])
                    ->get('https://nominatim.openstreetmap.org/reverse', [
                        'format' => 'jsonv2', 'lat' => $lat, 'lon' => $lng, 'zoom' => 18, 'addressdetails' => 1, 'accept-language' => 'en',
                    ]);
                $address = $res->ok() ? $res->json('address') : null;

                return is_array($address) && ($address['country_code'] ?? null) === 'kh' ? $address : null;
            } catch (\Throwable) {
                return null;
            }
        }) ?: null;
    }

    private function nearestShop(float $lat, float $lng): array
    {
        try {
            $shop = Business::withDistanceFrom($lat, $lng)
                ->orderBy('distance')
                ->with(['province:id,name', 'district:id,name'])
                ->first();
        } catch (\Throwable) {
            $shop = null; // fallback only; never fail the request
        }
        if ($shop && (float) $shop->distance > 3) {
            $shop = null; // too far to say anything about this point
        }

        return [
            'province_id' => $shop?->province_id,
            'district_id' => $shop?->district_id,
            'commune_id' => $shop?->commune_id,
            'village_id' => $shop?->village_id,
            'location_name' => $shop ? collect([$shop->district?->name, $shop->province?->name])->filter()->implode(', ') : null,
        ];
    }

    /** Best name match: exact after normalizing, else ≥ 88% similar (romanization differs: Boeng/Boeung). */
    private function best(Collection $rows, Collection $candidates): mixed
    {
        $best = null;
        $bestScore = 0.0;
        foreach ($rows as $row) {
            $name = self::normalize($row->name);
            if ($name === '') {
                continue;
            }
            foreach ($candidates as $c) {
                if ($c === $name) {
                    return $row;
                }
                similar_text($c, $name, $pct);
                if ($pct >= 88 && $pct > $bestScore && min(strlen($c), strlen($name)) >= 4) {
                    [$best, $bestScore] = [$row, $pct];
                }
            }
        }

        return $best;
    }

    private static function normalize(string $value): string
    {
        $value = preg_replace(self::PREFIXES, '', trim($value));
        $value = preg_replace('/\s+(district|commune|village|province|municipality)$/i', '', $value);

        return preg_replace('/[^a-z0-9]/', '', Str::lower(Str::ascii($value)));
    }
}
