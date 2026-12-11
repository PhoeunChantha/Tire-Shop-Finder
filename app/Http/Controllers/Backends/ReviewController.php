<?php

namespace App\Http\Controllers\Backends;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Admin review moderation: reviews go live at once; admins hide, restore or delete them. */
class ReviewController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->string('search')->toString(),
            'status' => $request->string('status')->toString(),
            'rate' => $request->string('rate')->toString(),
            'per_page' => $request->integer('per_page', 10) ?: 10,
        ];

        $reviews = Review::query()
            ->whereHas('business')
            ->with(['user:id,name,email', 'business:id,name,slug'])
            ->when($filters['search'] !== '', fn ($q) => $q->where(fn ($q) => $q
                ->whereLike('comment', "%{$filters['search']}%")
                ->orWhereHas('user', fn ($u) => $u->whereLike('name', "%{$filters['search']}%"))
                ->orWhereHas('business', fn ($b) => $b->whereLike('name', "%{$filters['search']}%"))))
            ->when($filters['status'] === 'visible', fn ($q) => $q->where('is_hidden', false))
            ->when($filters['status'] === 'hidden', fn ($q) => $q->where('is_hidden', true))
            ->when(in_array($filters['rate'], ['1', '2', '3', '4', '5'], true), fn ($q) => $q->where('rate', (int) $filters['rate']))
            ->latest()
            ->paginate(min($filters['per_page'], 100))
            ->withQueryString()
            ->through(fn (Review $r) => [
                'id' => $r->id,
                'rate' => (int) $r->rate,
                'comment' => $r->comment,
                'is_hidden' => (bool) $r->is_hidden,
                'created_at' => $r->created_at?->toIso8601String(),
                'user' => $r->user ? ['id' => $r->user->id, 'name' => $r->user->name, 'email' => $r->user->email] : null,
                'business' => $r->business ? ['id' => $r->business->id, 'name' => $r->business->name, 'slug' => $r->business->slug] : null,
            ]);

        return Inertia::render('admin/review/index', [
            'reviews' => $reviews,
            'filters' => $filters,
            'counts' => [
                'all' => Review::count(),
                'hidden' => Review::where('is_hidden', true)->count(),
                'low' => Review::where('rate', '<=', 2)->where('is_hidden', false)->count(),
            ],
        ]);
    }

    public function toggle(Review $review): RedirectResponse
    {
        $review->update(['is_hidden' => ! $review->is_hidden]);
        \App\Models\ActivityLog::record($review->is_hidden ? 'review.hidden' : 'review.shown', $review, $review->business?->name, ['rating' => $review->rate]);

        return back()->with('success', $review->is_hidden ? 'Review hidden from the site.' : 'Review is visible again.');
    }

    public function destroy(Review $review): RedirectResponse
    {
        $review->delete();
        \App\Models\ActivityLog::record('review.deleted', $review, $review->business?->name, ['rating' => $review->rate, 'comment' => mb_substr((string) $review->comment, 0, 140)]);

        return back()->with('success', __('Review deleted.'));
    }
}
