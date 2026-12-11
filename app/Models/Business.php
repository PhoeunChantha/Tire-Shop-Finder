<?php

namespace App\Models;

use Illuminate\Support\Str;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;

class Business extends Model
{
    use HasFactory, SoftDeletes;

    /** Deleted shops stay in the admin Trash this long, then are removed for good. */
    public const TRASH_DAYS = 30;

    /** Remove shops that have been in the Trash longer than TRASH_DAYS (photos, services, reviews too). */
    public static function emptyOldTrash(): int
    {
        $old = static::onlyTrashed()->where('deleted_at', '<', now()->subDays(self::TRASH_DAYS))->get();
        $old->each->forceDelete();

        return $old->count();
    }

    protected $fillable = [
        'name',
        'descriptions',
        'phone',
        'image',
        'created_by',
        'latitude',
        'longitude',
        'province_id',
        'district_id',
        'commune_id',
        'village_id',
        'status',
        'is_vierify',
        'opening_time',
        'closing_time',
        'slug',
        'seo_title',
        'seo_description',
        'seo_image',
        'seo_keywords',
    ];

    /** Gallery photos, cover first. `image` always mirrors the first one. */
    public function images(): HasMany
    {
        return $this->hasMany(BusinessImage::class)->orderBy('sort_order');
    }

    protected $casts = [
        'status' => 'boolean',
        'is_vierify' => 'boolean',
        'opening_time' => 'datetime:H:i',
        'closing_time' => 'datetime:H:i',
        'seo_keywords' => 'array',
    ];

    /**
     * Get formatted business hours for display
     */
    public function getFormattedHoursAttribute(): ?string
    {
        if (!$this->opening_time || !$this->closing_time) {
            return null;
        }

        $openingTime = $this->opening_time->format('g:i A');
        $closingTime = $this->closing_time->format('g:i A');

        return "{$openingTime} - {$closingTime}";
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function province(): BelongsTo
    {
        return $this->belongsTo(Province::class);
    }

    public function district(): BelongsTo
    {
        return $this->belongsTo(District::class);
    }

    public function commune(): BelongsTo
    {
        return $this->belongsTo(Commune::class);
    }

    public function village(): BelongsTo
    {
        return $this->belongsTo(Village::class);
    }

    public function services(): HasMany
    {
        return $this->hasMany(Service::class, 'bussiness_id');
    }

    /** Public reviews only (admin-hidden ones excluded from lists, counts and ratings). */
    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class)->where('reviews.is_hidden', false);
    }

    /** Every review, including hidden: for admin moderation. */
    public function allReviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    /**
     * Only businesses visible on the public site.
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', true)->where('is_vierify', true);
    }

    /**
     * Adds reviews_count and reviews_avg_rate in one query (avoids N+1).
     */
    public function scopeWithRatingStats(Builder $query): Builder
    {
        return $query->withCount('reviews')->withAvg('reviews', 'rate');
    }

    /**
     * Adds a `distance` column (km, Haversine) from the given point.
     */
    public function scopeWithDistanceFrom(Builder $query, float $lat, float $lng): Builder
    {
        // Empty strings would break the numeric CAST on Postgres.
        return $query->whereNotNull('latitude')->where('latitude', '<>', '')
            ->whereNotNull('longitude')->where('longitude', '<>', '')
            ->select('businesses.*')
            ->selectRaw(
                '(6371 * acos(least(1, greatest(-1,
                    cos(radians(?)) * cos(radians(CAST(latitude AS DECIMAL(10,8))))
                    * cos(radians(CAST(longitude AS DECIMAL(11,8))) - radians(?))
                    + sin(radians(?)) * sin(radians(CAST(latitude AS DECIMAL(10,8))))
                )))) AS distance',
                [$lat, $lng, $lat]
            );
    }

    public function getAverageRatingAttribute(): float
    {
        return $this->reviews()->avg('rate') ?? 0;
    }

    public function getReviewCountAttribute(): int
    {
        return $this->reviews()->count();
    }


    /**
     * Get SEO image with fallback to business image
     */
    public function getSeoImageAttribute($value): ?string
    {
        return $this->image;
    }

    public static function boot(): void
    {
        parent::boot();

        static::creating(function (Business $business) {
            if (empty($business->slug)) {
                $business->slug = Str::slug($business->name) . '-' . Str::random(4);
            }
        });
    }

    /**
     * Define translatable attributes for Spatie Laravel Translatable
     */
    public $translatable = [
        'name',
        'descriptions', 
        'seo_title',
        'seo_description'
    ];

    /**
     * Accessor for name - handles JSON translations until Spatie is fully installed
     */
    public function getNameAttribute($value)
    {
        if (is_string($value) && $this->isJson($value)) {
            $translations = json_decode($value, true);
            $locale = app()->getLocale();
            return $translations[$locale] ?? $translations['en'] ?? '';
        }
        return $value;
    }

    /**
     * Accessor for descriptions - handles JSON translations 
     */
    public function getDescriptionsAttribute($value)
    {
        if (is_string($value) && $this->isJson($value)) {
            $translations = json_decode($value, true);
            $locale = app()->getLocale();
            return $translations[$locale] ?? $translations['en'] ?? '';
        }
        return $value;
    }

    /**
     * Accessor for seo_title - handles JSON translations 
     */
    /** SEO title is always the shop name (current locale). */
    public function getSeoTitleAttribute($value): string
    {
        return (string) $this->name;
    }

    /** SEO description is the shop description, cut to ~160 chars for search snippets. */
    public function getSeoDescriptionAttribute($value): string
    {
        $text = trim(preg_replace('/\s+/', ' ', strip_tags((string) $this->descriptions)));

        return $text !== ''
            ? Str::limit($text, 157)
            : "Professional tire services at {$this->name}. Find tire installation, repair, and replacement services.";
    }

    /**
     * Check if a string is valid JSON
     */
    private function isJson($string)
    {
        json_decode($string);
        return (json_last_error() == JSON_ERROR_NONE);
    }

    /**
     * Get translations for form editing
     * Returns array with individual translations for each locale
     */
    public function getTranslationsForForm(): array
    {
        $translations = [];
        $translatableFields = ['name', 'descriptions'];
        
        foreach ($translatableFields as $field) {
            $rawValue = $this->getAttributes()[$field] ?? null;
            
            if ($rawValue && $this->isJson($rawValue)) {
                $fieldTranslations = json_decode($rawValue, true);
                $translations[$field . '_translations'] = $fieldTranslations;
            } else {
                // Fallback for non-JSON data
                $translations[$field . '_translations'] = [
                    'en' => $rawValue ?? '',
                    'km' => ''
                ];
            }
        }
        
        return $translations;
    }

}
