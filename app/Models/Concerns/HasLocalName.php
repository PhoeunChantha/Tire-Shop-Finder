<?php

namespace App\Models\Concerns;

use Illuminate\Support\Collection;

/** Province/district/commune/village: `khmer_name` when the site is in Khmer, else `name`. */
trait HasLocalName
{
    public function getLocalNameAttribute(): ?string
    {
        // Unicode-aware trim (byte-wise trim() would cut Khmer characters in half).
        $km = (string) preg_replace('/^[\s\x{200B}]+|[\s\x{200B}]+$/u', '', (string) $this->khmer_name);

        return app()->getLocale() === 'km' && $km !== '' ? $km : $this->name;
    }

    /** Dropdown options for the current language: [{id, name}]. */
    public static function options(iterable $rows): Collection
    {
        return collect($rows)->map(fn ($r) => ['id' => $r->id, 'name' => $r->local_name])->values();
    }
}
