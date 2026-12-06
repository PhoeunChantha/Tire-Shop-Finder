<?php

namespace App\Helpers;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

/**
 * Stores user uploads on the `uploads` disk (local in dev, Neon Object Storage in production).
 * The database keeps only the filename; the folder is passed by the caller.
 */
class ImageManager
{
    private const DISK = 'uploads';

    private const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'ico'];

    public static function uploadImage(UploadedFile $image, string $folder): string
    {
        $extension = strtolower($image->guessExtension() ?: $image->getClientOriginalExtension() ?: 'png');
        if (! in_array($extension, self::ALLOWED_EXTENSIONS, true)) {
            $extension = 'png';
        }

        $name = Carbon::now()->toDateString() . '-' . uniqid() . '.' . $extension;

        Storage::disk(self::DISK)->putFileAs(self::folder($folder), $image, $name, [
            // New name per upload, so the file can be cached forever.
            'CacheControl' => 'public, max-age=31536000, immutable',
        ]);

        return $name;
    }

    public static function deleteImage(?string $imagePath, ?string $folder = null): bool
    {
        if (! $imagePath) {
            return true;
        }

        $path = self::path($imagePath, $folder);

        try {
            $disk = Storage::disk(self::DISK);

            return ! $disk->exists($path) || $disk->delete($path);
        } catch (\Throwable $e) {
            report($e);

            return false;
        }
    }

    public static function updateImage(?UploadedFile $newImage, ?string $oldImagePath, string $folder): ?string
    {
        if (! $newImage) {
            return $oldImagePath;
        }

        self::deleteImage($oldImagePath, $folder);

        return self::uploadImage($newImage, $folder);
    }

    /** Public URL for a stored file, or null when empty. */
    public static function url(?string $file, string $folder): ?string
    {
        return $file ? Storage::disk(self::DISK)->url(self::path($file, $folder)) : null;
    }

    /** Base URL the frontend prefixes to "<folder>/<file>". */
    public static function baseUrl(): string
    {
        return rtrim(Storage::disk(self::DISK)->url(''), '/');
    }

    /** Accepts legacy values like "uploads/banners/x.jpg" as well as plain filenames. */
    private static function path(string $file, ?string $folder): string
    {
        $file = ltrim(preg_replace('#^/?uploads/#', '', $file), '/');

        return $folder && ! str_contains($file, '/') ? self::folder($folder) . '/' . $file : $file;
    }

    private static function folder(string $folder): string
    {
        return trim($folder, '/');
    }
}
