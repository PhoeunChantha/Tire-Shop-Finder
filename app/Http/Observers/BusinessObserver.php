<?php

namespace App\Http\Observers;

use App\Helpers\ImageManager;
use App\Models\ActivityLog;
use App\Models\Business;
use App\Services\BusinessService;
use App\Models\User;
use App\Notifications\NewShopSubmitted;
use App\Notifications\ShopStatusChanged;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Notification;

/**
 * Emails on shop lifecycle, whichever screen made the change:
 * owner lists a shop → admins; verified flag flips → owner.
 * Mail errors are logged, never thrown: saving a shop must not fail because SMTP did.
 */
class BusinessObserver
{
    public function created(Business $business): void
    {
        Cache::forget('sitemap.xml');

        ActivityLog::record('shop.created', $business, $business->name);

        // Admin-made shops need no "please review" mail.
        if ($business->is_vierify || Auth::user()?->hasRole('admin')) {
            return;
        }

        $this->send(fn () => Notification::send(User::role('admin')->get(), new NewShopSubmitted($business)));
    }

    public function updated(Business $business): void
    {
        if ($business->wasChanged(['is_vierify', 'status', 'slug'])) {
            Cache::forget('sitemap.xml');
        }

        if ($business->wasChanged('is_vierify')) {
            ActivityLog::record($business->is_vierify ? 'shop.verified' : 'shop.rejected', $business, $business->name);
        } elseif (array_diff(array_keys($business->getChanges()), ['updated_at', 'deleted_at', 'deleted_by', 'image', 'seo_image'])) {
            ActivityLog::record('shop.updated', $business, $business->name);
        }

        // Owner changing their own shop is not news to them.
        if (! $business->wasChanged('is_vierify') || ! $business->owner || Auth::id() === $business->created_by) {
            return;
        }

        $this->send(fn () => $business->owner->notify(new ShopStatusChanged($business, (bool) $business->is_vierify)));
    }

    /** Photo paths of shops being deleted, removed from storage once the row is gone. */
    private static array $pendingFiles = [];

    /**
     * A normal delete only moves the shop to the Trash: photos, services and reviews stay so Restore brings
     * everything back. Only a permanent delete (Trash → Delete forever, or after 30 days) removes them.
     */
    public function deleting(Business $business): void
    {
        if (! $business->isForceDeleting()) {
            $business->forceFill(['deleted_by' => Auth::id()])->saveQuietly();

            return;
        }

        self::$pendingFiles[$business->id] = $business->images()->pluck('path')->push($business->image)->filter()->unique()->all();

        // No FKs on these tables: remove children here so nothing is orphaned.
        $business->services()->delete();
        $business->allReviews()->delete();
    }

    public function deleted(Business $business): void
    {
        Cache::forget('sitemap.xml');

        if (! $business->isForceDeleting()) {
            ActivityLog::record('shop.deleted', $business, $business->name);
        }
    }

    public function restored(Business $business): void
    {
        Cache::forget('sitemap.xml');
        $business->forceFill(['deleted_by' => null])->saveQuietly();
        ActivityLog::record('shop.restored', $business, $business->name);
    }

    public function forceDeleted(Business $business): void
    {
        // Auth::id() is null when old Trash is emptied automatically.
        ActivityLog::record('shop.purged', $business, $business->name, Auth::check() ? [] : ['auto' => true]);

        foreach (self::$pendingFiles[$business->id] ?? [] as $path) {
            $this->send(fn () => ImageManager::deleteImage($path, BusinessService::FOLDER));
        }
        unset(self::$pendingFiles[$business->id]);
    }

    private function send(callable $fn): void
    {
        try {
            $fn();
        } catch (\Throwable $e) {
            Log::warning('Shop notification failed: '.$e->getMessage());
        }
    }
}
