<?php

namespace App\Http\Controllers\Backends;

use App\Http\Controllers\Controller;
use App\Models\Business;
use App\Models\Review;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    private const QUEUE_LIMIT = 6;
    private const RECENT_REVIEWS = 5;
    private const TOP_PROVINCES = 6;

    public function __invoke(): Response
    {
        $monthStart = now()->startOfMonth();

        $shops = Business::query()
            ->selectRaw('count(*) as total')
            ->selectRaw('sum(case when is_vierify = ? then 1 else 0 end) as pending', [false])
            ->selectRaw('sum(case when is_vierify = ? and status = ? then 1 else 0 end) as live', [true, true])
            ->first();

        return Inertia::render('admin/dashboard', [
            'stats' => [
                'shops' => (int) $shops->total,
                'live' => (int) $shops->live,
                'pending' => (int) $shops->pending,
                'users' => User::count(),
                'newUsers' => User::where('created_at', '>=', $monthStart)->count(),
                'reviews' => Review::count(),
                'avgRating' => round((float) Review::avg('rate'), 1),
            ],

            'pendingShops' => Business::query()
                ->where('is_vierify', false)
                ->with(['owner:id,name,email', 'province:id,name,khmer_name', 'district:id,name,khmer_name'])
                ->latest()
                ->limit(self::QUEUE_LIMIT)
                ->get(['id', 'slug', 'name', 'image', 'created_by', 'province_id', 'district_id', 'created_at'])
                ->map(fn (Business $b) => [
                    'id' => $b->id,
                    'name' => $b->name,
                    'image' => $b->image,
                    'owner' => $b->owner?->name,
                    'location' => collect([$b->district?->local_name, $b->province?->local_name])->filter()->implode(', '),
                    'created_at' => $b->created_at?->toIso8601String(),
                ]),

            'recentReviews' => Review::query()
                ->with(['user:id,name', 'business:id,slug,name'])
                ->latest()
                ->limit(self::RECENT_REVIEWS)
                ->get()
                ->map(fn (Review $r) => [
                    'id' => $r->id,
                    'rate' => (int) $r->rate,
                    'comment' => $r->comment,
                    'author' => $r->user?->name ?? 'Guest',
                    'shop' => $r->business?->name,
                    'shop_slug' => $r->business?->slug,
                    'created_at' => $r->created_at?->toIso8601String(),
                ]),

            'byProvince' => Business::published()
                ->join('provinces', 'provinces.id', '=', 'businesses.province_id')
                ->groupBy('provinces.id', 'provinces.name')
                ->orderByDesc(DB::raw('count(*)'))
                ->limit(self::TOP_PROVINCES)
                ->get([DB::raw('provinces.name as name'), DB::raw('count(*) as total')])
                ->map(fn ($row) => ['name' => $row->name, 'total' => (int) $row->total]),
        ]);
    }
}
