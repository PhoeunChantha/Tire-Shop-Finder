<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

/**
 * One request for creating and updating a shop, from the admin panel or the owner's account.
 * SEO fields are not accepted: they are derived from the name, description and cover photo.
 */
class BusinessFormRequest extends FormRequest
{
    public const MAX_IMAGES = 10;

    /** Per-file limit (KB). Browser already shrinks photos to ~1920px WebP before upload. */
    public const MAX_IMAGE_KB = 4096;

    /** Whole request must stay under Vercel's 4.5 MB body limit. */
    public const MAX_TOTAL_KB = 4300;

    public function authorize(): bool
    {
        return true; // controllers call $this->authorize()
    }

    public function rules(): array
    {
        $isAdmin = (bool) $this->user()?->hasRole('admin');

        return [
            'name_translations' => ['required', 'array'],
            'name_translations.en' => ['required', 'string', 'max:255'],
            'name_translations.km' => ['nullable', 'string', 'max:255'],
            'descriptions_translations' => ['nullable', 'array'],
            'descriptions_translations.en' => ['nullable', 'string', 'max:5000'],
            'descriptions_translations.km' => ['nullable', 'string', 'max:5000'],

            'province_id' => ['required', 'exists:provinces,id'],
            'district_id' => ['required', 'exists:districts,id'],
            'commune_id' => ['nullable', 'exists:communes,id'],
            'village_id' => ['nullable', 'exists:villages,id'],
            // Owners must give customers a number to call; admins may leave it for later.
            'phone' => [$isAdmin ? 'nullable' : 'required', 'string', 'max:30', 'regex:/^\+?[0-9][0-9\s\-().]{7,28}$/'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'opening_time' => ['nullable', 'date_format:H:i'],
            'closing_time' => ['nullable', 'date_format:H:i'],

            'images' => ['nullable', 'array', 'max:'.self::MAX_IMAGES],
            'images.*' => [
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:'.self::MAX_IMAGE_KB,
                'dimensions:min_width=400,min_height=300,max_width=8000,max_height=8000',
            ],
            'image_order' => ['nullable', 'array', 'max:'.self::MAX_IMAGES],
            'image_order.*' => ['string', 'regex:/^(e|n):\d+$/'],
            'has_image_order' => ['nullable', 'boolean'],

            'created_by' => [$isAdmin && $this->isMethod('post') && ! $this->route('business') ? 'required' : 'nullable', 'exists:users,id'],
            'status' => ['nullable', 'boolean'],
            'is_vierify' => ['nullable', 'boolean'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                $totalKb = collect($this->file('images', []))->sum(fn ($f) => $f->getSize()) / 1024;
                if ($totalKb > self::MAX_TOTAL_KB) {
                    $validator->errors()->add('images', 'Photos are too large together ('.round($totalKb / 1024, 1).' MB). Upload fewer at once, max 4 MB in total.');
                }
            },
        ];
    }

    public function messages(): array
    {
        return [
            'images.max' => 'You can add up to '.self::MAX_IMAGES.' photos.',
            'images.*.max' => 'Each photo must be under 4 MB.',
            'images.*.dimensions' => 'Each photo must be at least 400×300 px and at most 8000 px wide or tall.',
            'images.*.mimes' => 'Photos must be JPG, PNG or WebP.',
            'images.*.image' => 'Only image files can be uploaded.',
            'name_translations.en.required' => __('The shop name (English) is required.'),
            'phone.required' => __('Add a phone number so customers can call the shop.'),
            'phone.regex' => __('Use a phone number like 012 345 678 or +855 12 345 678.'),
        ];
    }

    public function attributes(): array
    {
        return [
            'province_id' => 'province',
            'district_id' => 'district',
            'commune_id' => 'commune',
            'village_id' => 'village',
            'created_by' => 'owner',
        ];
    }

    /** Admin-only fields are dropped for everyone else. */
    public function businessData(): array
    {
        $data = $this->safe()->except(['images', 'image_order', 'has_image_order']);

        if (! $this->user()?->hasRole('admin')) {
            unset($data['created_by'], $data['status'], $data['is_vierify']);
        }

        // Unset admin fields keep their current/default value instead of being nulled.
        foreach (['created_by', 'status', 'is_vierify'] as $key) {
            if (array_key_exists($key, $data) && $data[$key] === null) {
                unset($data[$key]);
            }
        }

        return $data;
    }

    /** @return array<int, \Illuminate\Http\UploadedFile> */
    public function newImages(): array
    {
        return $this->file('images', []);
    }

    /** @return array<int, string>|null */
    public function imageOrder(): ?array
    {
        // FormData drops empty arrays, so the form sends has_image_order to say "this is the full list" (even when empty).
        if (! $this->boolean('has_image_order') && ! $this->has('image_order')) {
            return null;
        }

        return array_values((array) $this->input('image_order', []));
    }
}
