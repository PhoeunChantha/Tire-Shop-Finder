<?php

namespace App\Http\Controllers\Frontends;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Review;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ReviewController extends Controller
{
    /**
     * Store a newly created review in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'comment' => 'nullable|string|max:1000',
            'rate' => 'required|integer|between:1,5',
            'business_id' => 'required|integer|exists:businesses,id',
        ]);

        // Identity always comes from the session, never from the request body.
        $userId = $request->user()->id;

        $alreadyReviewed = Review::where('business_id', $validated['business_id'])
            ->where('user_id', $userId)
            ->exists();

        if ($alreadyReviewed) {
            return back()->with('error', __('You have already reviewed this business.'));
        }

        Review::create([
            'comment' => $validated['comment'] ?? null,
            'rate' => (int) $validated['rate'],
            'business_id' => $validated['business_id'],
            'user_id' => $userId,
        ]);

        return back()->with('success', __('Review submitted successfully! Thank you for your feedback.'));
    }

    /**
     * Get reviews for a specific business
     */
    public function getBusinessReviews(Request $request, $businessId)
    {
        $reviews = DB::table('reviews')
            ->where('business_id', $businessId)
            ->where('reviews.is_hidden', false)
            ->leftJoin('users', 'reviews.user_id', '=', 'users.id')
            ->select([
                'reviews.id',
                'reviews.comment',
                'reviews.rate',
                'reviews.created_at',
                'users.name as user_name'
            ])
            ->orderBy('reviews.created_at', 'desc')
            ->paginate(10);

        return response()->json($reviews);
    }

    /**
     * Get review statistics for a business
     */
    public function getBusinessReviewStats($businessId)
    {
        $stats = DB::table('reviews')
            ->where('business_id', $businessId)
            ->where('is_hidden', false)
            ->select([
                DB::raw('COUNT(*) as total_reviews'),
                DB::raw('AVG(rate) as average_rating'),
                DB::raw('SUM(CASE WHEN rate = 5 THEN 1 ELSE 0 END) as five_star'),
                DB::raw('SUM(CASE WHEN rate = 4 THEN 1 ELSE 0 END) as four_star'),
                DB::raw('SUM(CASE WHEN rate = 3 THEN 1 ELSE 0 END) as three_star'),
                DB::raw('SUM(CASE WHEN rate = 2 THEN 1 ELSE 0 END) as two_star'),
                DB::raw('SUM(CASE WHEN rate = 1 THEN 1 ELSE 0 END) as one_star'),
            ])
            ->first();

        return response()->json($stats);
    }
}
