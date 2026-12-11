<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

/**
 * Who did what in the admin: shop deleted/restored/verified, user removed, settings saved…
 * Write with ActivityLog::record(); it never throws, so logging can't break the action itself.
 */
class ActivityLog extends Model
{
    public const UPDATED_AT = null;

    /** Entries older than this are removed (lazily, when the Activity page opens). */
    public const KEEP_DAYS = 180;

    protected $fillable = ['user_id', 'action', 'subject_type', 'subject_id', 'subject_label', 'properties', 'ip'];

    protected $casts = ['properties' => 'array'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public static function record(string $action, ?Model $subject = null, ?string $label = null, array $properties = []): void
    {
        try {
            static::create([
                'user_id' => Auth::id(),
                'action' => $action,
                'subject_type' => $subject ? class_basename($subject) : null,
                'subject_id' => $subject?->getKey(),
                'subject_label' => $label !== null ? mb_substr($label, 0, 255) : null,
                'properties' => $properties ?: null,
                'ip' => request()?->ip(),
            ]);
        } catch (\Throwable $e) {
            Log::warning('Activity log failed: '.$e->getMessage());
        }
    }

    public static function prune(): void
    {
        static::where('created_at', '<', now()->subDays(self::KEEP_DAYS))->delete();
    }
}
