<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Public detail page shape. Never exposes owner email, user emails or admin fields.
 *
 * @mixin \App\Models\Business
 */
class BusinessDetailResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $owner = $this->owner;

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'descriptions' => $this->descriptions,
            'image' => $this->image,
            'images' => $this->relationLoaded('images') && $this->images->isNotEmpty()
                ? $this->images->pluck('path')->values()
                : array_values(array_filter([$this->image])),
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'formatted_hours' => $this->formatted_hours,
            'opening_time' => $this->opening_time?->format('H:i'),
            'closing_time' => $this->closing_time?->format('H:i'),
            'address' => collect([
                $this->village?->local_name,
                $this->commune?->local_name,
                $this->district?->local_name,
                $this->province?->local_name,
            ])->filter()->implode(', '),
            'district' => $this->district?->local_name,
            'phone' => $this->phone ?: $owner?->phone,
            'owner_name' => $owner ? (trim("{$owner->first_name} {$owner->last_name}") ?: $owner->name) : null,
            'source_url' => $this->source_url,
            'rating' => round((float) ($this->reviews_avg_rate ?? 0), 1),
            'reviews_count' => (int) ($this->reviews_count ?? 0),
            'services' => $this->services->map(fn ($service) => [
                'id' => $service->id,
                'name' => $service->name,
                'price' => $service->price,
                'currency' => $service->currency ?? 'USD',
                'descriptions' => $service->descriptions,
            ])->values(),
            'reviews' => $this->reviews->map(fn ($review) => [
                'id' => $review->id,
                'rate' => $review->rate,
                'comment' => $review->comment,
                'created_at' => $review->created_at?->toIso8601String(),
                'author' => $review->user?->name,
            ])->values(),
            'seo' => [
                'title' => $this->seo_title,
                'description' => $this->seo_description,
                'image' => $this->seo_image,
                'keywords' => $this->seo_keywords,
            ],
        ];
    }
}
