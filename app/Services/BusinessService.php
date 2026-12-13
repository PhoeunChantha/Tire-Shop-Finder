<?php

namespace App\Services;

use App\Helpers\ImageManager;
use App\Models\Business;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class BusinessService
{
    public const FOLDER = 'businesses';

    /**
     * Create or update a shop from BusinessFormRequest::businessData().
     *
     * @param  array<int, UploadedFile>  $newImages
     * @param  array<int, string>|null  $order  tokens "e:{imageId}" (keep existing) / "n:{index}" (new upload), cover first
     */
    public function save(?Business $business, array $data, array $newImages = [], ?array $order = null, array $defaults = []): Business
    {
        $attributes = $this->attributes($data);

        // Upload before the transaction so a slow S3 call doesn't hold a DB lock.
        $uploaded = [];
        foreach ($newImages as $i => $file) {
            $uploaded[$i] = ImageManager::uploadImage($file, self::FOLDER);
        }

        try {
            return DB::transaction(function () use ($business, $attributes, $defaults, $uploaded, $order) {
                $business ??= new Business($defaults);
                $business->fill($attributes)->save();

                $removed = $this->syncImages($business, $uploaded, $order);
                DB::afterCommit(fn () => array_map(fn ($p) => ImageManager::deleteImage($p, self::FOLDER), $removed));

                return $business;
            });
        } catch (\Throwable $e) {
            array_map(fn ($p) => ImageManager::deleteImage($p, self::FOLDER), $uploaded);
            throw $e;
        }
    }

    public function verifyBusiness(Business $business): Business
    {
        $business->update(['is_vierify' => true, 'status' => true]);

        return $business;
    }

    /**
     * One model at a time on purpose: the observer logs each shop and tells its owner.
     * Already verified shops are skipped, so a repeated request sends nothing twice.
     *
     * @param  iterable<Business>  $businesses
     */
    public function verifyMany(iterable $businesses): int
    {
        return collect($businesses)->reject->is_vierify->each(fn (Business $b) => $this->verifyBusiness($b))->count();
    }

    /** @param  iterable<Business>  $businesses */
    public function rejectMany(iterable $businesses): int
    {
        return collect($businesses)->filter->is_vierify->each(fn (Business $b) => $this->rejectBusiness($b))->count();
    }

    /** @param  iterable<Business>  $businesses */
    public function deleteMany(iterable $businesses): int
    {
        return collect($businesses)->each(fn (Business $b) => $b->delete())->count();
    }

    public function rejectBusiness(Business $business): Business
    {
        $business->update(['is_vierify' => false, 'status' => false]);

        return $business;
    }

    private function attributes(array $data): array
    {
        $attributes = collect($data)->except(['name_translations', 'descriptions_translations'])->all();

        $attributes['name'] = $this->translations($data['name_translations'] ?? []);
        $attributes['descriptions'] = $this->translations($data['descriptions_translations'] ?? []);

        // SEO is derived from name / description / cover photo (see Business accessors).
        $attributes['seo_title'] = null;
        $attributes['seo_description'] = null;
        $attributes['seo_image'] = null;

        return $attributes;
    }

    private function translations(array $values): string
    {
        return json_encode([
            'en' => trim((string) ($values['en'] ?? '')),
            'km' => trim((string) ($values['km'] ?? '')),
        ], JSON_UNESCAPED_UNICODE);
    }

    /**
     * Apply the requested gallery order. Returns paths of images that were removed.
     *
     * @param  array<int, string>  $uploaded  index => stored path
     * @return array<int, string>
     */
    private function syncImages(Business $business, array $uploaded, ?array $order): array
    {
        $existing = $business->images()->get()->keyBy('id');
        $order ??= [
            ...$existing->keys()->map(fn ($id) => "e:{$id}"),
            ...array_map(fn ($i) => "n:{$i}", array_keys($uploaded)),
        ];

        $final = [];
        $usedNew = [];
        foreach ($order as $token) {
            [$kind, $key] = explode(':', $token, 2);
            if ($kind === 'e' && $existing->has((int) $key)) {
                $final[] = $existing->pull((int) $key);
            } elseif ($kind === 'n' && isset($uploaded[(int) $key]) && ! isset($usedNew[(int) $key])) {
                $usedNew[(int) $key] = true;
                $final[] = $uploaded[(int) $key];
            }
        }
        // Uploaded files the order forgot to mention are still kept, at the end.
        foreach ($uploaded as $i => $path) {
            if (! isset($usedNew[$i])) {
                $final[] = $path;
            }
        }

        $removed = $existing->pluck('path')->all();
        $business->images()->whereIn('id', $existing->keys())->delete();

        foreach ($final as $position => $item) {
            if (is_string($item)) {
                $business->images()->create(['path' => $item, 'sort_order' => $position]);
            } else {
                $item->update(['sort_order' => $position]);
            }
        }

        $cover = $final[0] ?? null;
        $business->forceFill(['image' => is_string($cover) ? $cover : $cover?->path])->save();

        // The cover file may also be referenced by an old row with the same path: never delete a kept path.
        $kept = collect($final)->map(fn ($i) => is_string($i) ? $i : $i->path);

        return array_values(array_diff($removed, $kept->all()));
    }
}
