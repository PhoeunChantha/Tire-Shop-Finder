<?php

namespace App\Http\Controllers\Frontends;

use App\Models\Business;
use App\Models\Province;
use App\Models\District;
use App\Models\Commune;
use App\Models\Village;
use App\Http\Controllers\Controller;
use App\Http\Controllers\Backends\BusinessController as AdminBusinessController;
use App\Http\Requests\BusinessFormRequest;
use App\Services\BusinessService;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
class BusinessController extends Controller
{
    /** Owner dashboard: real numbers + a "finish your listing" checklist. */
    public function dashboard(): Response
    {
        $business = Business::where('created_by', Auth::id())
            ->with([
                'province:id,name,khmer_name',
                'district:id,name,khmer_name',
                'images',
                'services',
                'reviews' => fn ($q) => $q->with('user:id,name')->latest()->limit(5),
            ])
            ->withCount('reviews')->withAvg('reviews', 'rate')
            ->first();

        if (! $business) {
            return Inertia::render('frontend/user/dashboard', ['business' => null]);
        }

        $hasHours = filled($business->opening_time) && filled($business->closing_time);

        return Inertia::render('frontend/user/dashboard', [
            'business' => [
                'id' => $business->id,
                'slug' => $business->slug,
                'name' => $business->name,
                'descriptions' => $business->descriptions,
                'cover' => $business->images->first()?->path ?? $business->image,
                'is_vierify' => (bool) $business->is_vierify,
                'status' => (bool) $business->status,
                'address' => collect([$business->district?->local_name, $business->province?->local_name])->filter()->implode(', '),
                'rating' => round((float) ($business->reviews_avg_rate ?? 0), 1),
                'reviews_count' => (int) $business->reviews_count,
                'photos_count' => $business->images->count(),
                'updated_at' => $business->updated_at?->toIso8601String(),
                'services' => $business->services->map(fn ($s) => [
                    'id' => $s->id,
                    'name' => $s->name,
                    'price' => $s->price,
                    'currency' => $s->currency ?? 'USD',
                    'descriptions' => $s->descriptions,
                    'status' => (bool) $s->status,
                ])->values(),
                'reviews' => $business->reviews->map(fn ($r) => [
                    'id' => $r->id,
                    'rate' => (int) $r->rate,
                    'comment' => $r->comment,
                    'author' => $r->user?->name ?? 'Guest',
                    'created_at' => $r->created_at?->toIso8601String(),
                ])->values(),
                'checklist' => [
                    'photos' => $business->images->count() >= 3,
                    'description' => mb_strlen(strip_tags((string) $business->descriptions)) >= 40,
                    'map' => filled($business->latitude) && filled($business->longitude),
                    'hours' => $hasHours,
                    'services' => $business->services->isNotEmpty(),
                ],
            ],
        ]);
    }

    public function create(): Response|RedirectResponse
    {
        if (Business::where('created_by', Auth::id())->exists() && ! Auth::user()->hasRole('admin')) {
            return to_route('user.dashboard')->with('info', __('You already have a business listing.'));
        }

        $this->authorize('create', Business::class);

        $provinces = Province::all();
        
        return Inertia::render('frontend/business/create', [
            'provinces' => $provinces
        ]);
    }

    public function store(BusinessFormRequest $request, BusinessService $service): RedirectResponse
    {
        $this->authorize('create', Business::class);

        $business = $service->save(
            null,
            $request->businessData(),
            $request->newImages(),
            $request->imageOrder(),
            ['created_by' => Auth::id(), 'status' => true, 'is_vierify' => false], // needs admin verification
        );

        $user = Auth::user();
        if (! $user->hasRole('business')) {
            $user->assignRole('business');
        }

        return to_route('services.create', $business->slug)
            ->with('success', __('Business created successfully! Now add your services.'));
    }

    public function edit(Business $business): Response
    {
        $this->authorize('update', $business);

        return Inertia::render('frontend/business/edit', [
            'business' => AdminBusinessController::formPayload($business),
            'provinces' => Province::options(Province::orderBy('name')->get(['id', 'name', 'khmer_name'])),
        ]);
    }

    public function update(BusinessFormRequest $request, Business $business, BusinessService $service): RedirectResponse
    {
        $this->authorize('update', $business);

        $service->save($business, $request->businessData(), $request->newImages(), $request->imageOrder());

        return to_route('user.dashboard')->with('success', __('Business updated successfully!'));
    }

    // API endpoints for location dropdowns
    public function getDistricts($province)
    {
        return response()->json(District::options(District::where('province_id', $province)->orderBy('name')->get()));
    }

    public function getCommunes($district)
    {
        return response()->json(Commune::options(Commune::where('district_id', $district)->orderBy('name')->get()));
    }

    public function getVillages($commune)
    {
        return response()->json(Village::options(Village::where('commune_id', $commune)->orderBy('name')->get()));
    }
}