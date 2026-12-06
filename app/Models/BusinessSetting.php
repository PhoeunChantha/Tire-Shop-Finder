<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class BusinessSetting extends Model
{
    use HasFactory;

    public const CACHE_KEY = 'business_settings.all';

    protected $fillable = [
        'type',
        'value',
    ];

    protected static function booted(): void
    {
        // Any write invalidates the cached settings map.
        static::saved(fn () => Cache::forget(self::CACHE_KEY));
        static::deleted(fn () => Cache::forget(self::CACHE_KEY));
    }

    /**
     * All settings as a [type => value] map, cached until a setting changes.
     *
     * @return array<string, string|null>
     */
    public static function allCached(): array
    {
        try {
            return Cache::rememberForever(
                self::CACHE_KEY,
                fn () => static::query()->pluck('value', 'type')->toArray()
            );
        } catch (\Throwable) {
            // DB not ready (fresh install / migrations): fail soft.
            return [];
        }
    }

    public static function valueOf(string $type, ?string $default = null): ?string
    {
        return static::allCached()[$type] ?? $default;
    }
}
