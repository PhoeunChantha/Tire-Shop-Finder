<?php
if (!function_exists('getImageUrl')) {

    /**
     * Get the image URL for a given image path.
     *
     * @param string $path The path to the image.
     * @return string The URL to the image.
     */
    function getImageUrl($image, $path)
    {
        // $path is legacy "uploads/<folder>"; resolve through the uploads disk.
        $folder = preg_replace('#^/?uploads/?#', '', (string) $path);

        return \App\Helpers\ImageManager::url($image ?: null, $folder)
            ?? \App\Helpers\ImageManager::url('default-image.jpeg', '');
    }

}