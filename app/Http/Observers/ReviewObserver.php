<?php

namespace App\Http\Observers;

use App\Models\Business;
use App\Models\Review;
use App\Notifications\NewReviewPosted;
use Illuminate\Support\Facades\Log;

/** Tells the shop owner about a new review (not their own). Errors are logged, never thrown. */
class ReviewObserver
{
    public function created(Review $review): void
    {
        try {
            $business = Business::find($review->business_id);
            $owner = $business?->owner;
            if (! $owner || $owner->id === $review->user_id || $review->is_hidden) {
                return;
            }
            $owner->notify(new NewReviewPosted($business, $review));
        } catch (\Throwable $e) {
            Log::warning('Review notification failed: '.$e->getMessage());
        }
    }
}
