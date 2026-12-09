<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Compact, public-safe shape for shop cards (home, directory, nearby).
 *
 * @mixin \App\Models\Business
 */
class BusinessCardResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'descriptions' => $this->descriptions,
            'image' => $this->image,
            'location' => collect([$this->district?->local_name, $this->province?->local_name])->filter()->implode(', '),
            'formatted_hours' => $this->formatted_hours,
            'services' => $this->whenLoaded(
                'services',
                fn () => $this->services->where('status', true)->take(4)->pluck('name')->values()
            ),
            'rating' => round((float) ($this->reviews_avg_rate ?? 0), 1),
            'reviews_count' => (int) ($this->reviews_count ?? 0),
            'distance' => isset($this->distance) ? round((float) $this->distance, 2) : null,
        ];
    }
}
