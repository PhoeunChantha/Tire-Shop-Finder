<?php

namespace App\Http\Controllers\Backends;

use App\Http\Controllers\Controller;
use App\Models\Business;
use App\Models\Province;
use App\Models\District;
use App\Models\Commune;
use App\Models\Village;
use App\Models\User;
use App\Services\BusinessService;
use App\Http\Requests\BulkBusinessRequest;
use App\Http\Requests\BusinessFormRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use App\Http\Traits\HasDataTableFilters;

class BusinessController extends Controller
{
    use HasDataTableFilters;

    public function __construct(
        private BusinessService $businessService
    ) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Business::class);
        $query = Business::with(['owner', 'province', 'district', 'commune', 'village'])
            ->orderBy('created_at', 'desc');

        // Apply filters
        if ($request->filled('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->whereLike('name', "%{$search}%")
                    ->orWhereLike('descriptions', "%{$search}%")
                    ->orWhereHas('owner', function ($q) use ($search) {
                        $q->whereLike('name', "%{$search}%");
                    });
            });
        }

        if ($request->filled('status')) {
            $status = $request->get('status');
            if ($status === 'verified') {
                $query->where('is_vierify', true);
            } elseif ($status === 'pending') {
                $query->where('is_vierify', false);
            }
        }

        if ($request->filled('province_id')) {
            $query->where('province_id', $request->get('province_id'));
        }

        $businesses = $query->paginate($request->get('per_page', 10));
        $filters = $this->getFilters($request);

        return Inertia::render('admin/business/index', [
            'businesses' => $businesses,
            'filters' => $filters,
            'provinces' => Province::all(),
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Business::class);

        return Inertia::render('admin/business/create', [
            'provinces' => Province::options(Province::orderBy('name')->get(['id', 'name', 'khmer_name'])),
            'users' => User::orderBy('name')->get(['id', 'name', 'email']),
        ]);
    }

    public function store(BusinessFormRequest $request): RedirectResponse
    {
        $this->authorize('create', Business::class);

        $business = $this->businessService->save(
            null,
            $request->businessData(),
            $request->newImages(),
            $request->imageOrder(),
            ['status' => true, 'is_vierify' => true],
        );

        return to_route('admin.services.create', $business->id)
            ->with('success', __('Business created successfully! Now add services for this business.'));
    }

    // API endpoints for location dropdowns
    public function getDistricts(Province $province)
    {
        return response()->json(District::options($province->districts));
    }

    public function getCommunes(District $district)
    {
        return response()->json(Commune::options($district->communes));
    }

    public function getVillages(Commune $commune)
    {
        return response()->json(Village::options($commune->villages));
    }

    public function show(Business $business): Response
    {
        $this->authorize('view', $business);

        $business->load([
            'owner:id,name,email,phone,profile',
            'province:id,name,khmer_name',
            'district:id,name,khmer_name',
            'commune:id,name,khmer_name',
            'village:id,name,khmer_name',
            'images',
            'services',
            'reviews' => fn ($q) => $q->with('user:id,name')->latest()->limit(10),
        ])->loadCount('reviews')->loadAvg('reviews', 'rate');

        return Inertia::render('admin/business/show', [
            'business' => [
                'id' => $business->id,
                'slug' => $business->slug,
                'name' => $business->name,
                'descriptions' => $business->descriptions,
                'phone' => $business->phone ?: $business->owner?->phone,
                'images' => $business->images->pluck('path')->values(),
                'is_vierify' => (bool) $business->is_vierify,
                'status' => (bool) $business->status,
                'address' => collect([
                    $business->village?->local_name,
                    $business->commune?->local_name,
                    $business->district?->local_name,
                    $business->province?->local_name,
                ])->filter()->implode(', '),
                'latitude' => $business->latitude,
                'longitude' => $business->longitude,
                'formatted_hours' => $business->formatted_hours,
                'source_url' => $business->source_url,
                'seo_title' => $business->seo_title,
                'seo_description' => $business->seo_description,
                'rating' => round((float) ($business->reviews_avg_rate ?? 0), 1),
                'reviews_count' => (int) $business->reviews_count,
                'created_at' => $business->created_at?->toIso8601String(),
                'updated_at' => $business->updated_at?->toIso8601String(),
                'owner' => $business->owner?->only(['id', 'name', 'email', 'phone', 'profile']),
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
            ],
        ]);
    }

    public function edit(Business $business): Response
    {
        $this->authorize('update', $business);

        return Inertia::render('admin/business/edit', [
            'business' => self::formPayload($business),
            'provinces' => Province::options(Province::orderBy('name')->get(['id', 'name', 'khmer_name'])),
            'users' => User::orderBy('name')->get(['id', 'name', 'email']),
        ]);
    }

    public function update(BusinessFormRequest $request, Business $business): RedirectResponse
    {
        $this->authorize('update', $business);

        $this->businessService->save($business, $request->businessData(), $request->newImages(), $request->imageOrder());

        return to_route('businesses.index')->with('success', __('Business updated successfully!'));
    }

    /** Shape the shared BusinessForm expects (also used by the owner's edit page). */
    public static function formPayload(Business $business): array
    {
        $business->load('images');
        $translations = $business->getTranslationsForForm();

        return [
            'id' => $business->id,
            'slug' => $business->slug,
            'name' => $business->name,
            'name_translations' => $translations['name_translations'],
            'descriptions_translations' => $translations['descriptions_translations'],
            'phone' => $business->phone,
            'province_id' => $business->province_id,
            'district_id' => $business->district_id,
            'commune_id' => $business->commune_id,
            'village_id' => $business->village_id,
            'latitude' => $business->latitude,
            'longitude' => $business->longitude,
            'opening_time' => $business->opening_time?->format('H:i'),
            'closing_time' => $business->closing_time?->format('H:i'),
            'status' => (bool) $business->status,
            'is_vierify' => (bool) $business->is_vierify,
            'created_by' => $business->created_by,
            'images' => $business->images->map(fn ($img) => ['id' => $img->id, 'path' => $img->path])->values(),
        ];
    }

    public function destroy(Business $business): RedirectResponse
    {
        $this->authorize('delete', $business);

        $business->delete();

        return to_route('businesses.index')
            ->with('success', __('Shop moved to Trash. You can restore it for 30 days.'));
    }

    public function verify(Business $business): RedirectResponse
    {
        $this->authorize('verify', $business);
        $this->businessService->verifyBusiness($business);

        return back()->with('success', __('Business verified successfully!'));
    }

    public function reject(Business $business): RedirectResponse
    {
        $this->authorize('reject', $business);
        $this->businessService->rejectBusiness($business);

        return back()->with('success', __('Business rejected successfully!'));
    }

    public function bulk(BulkBusinessRequest $request): RedirectResponse
    {
        $shops = $request->shops();

        $message = match ($request->validated('action')) {
            'verify' => __(':count shops verified.', ['count' => $this->businessService->verifyMany($shops)]),
            'reject' => __(':count shops unverified and hidden from the site.', ['count' => $this->businessService->rejectMany($shops)]),
            'delete' => __(':count shops moved to Trash. You can restore them for 30 days.', ['count' => $this->businessService->deleteMany($shops)]),
        };

        return back()->with('success', $message);
    }

    private function getFilters(Request $request): array
    {
        return [
            'search' => $request->get('search'),
            'status' => $request->get('status'),
            'province_id' => $request->get('province_id'),
            'per_page' => $request->get('per_page', 10),
            'page' => $request->get('page', 1),
        ];
    }
}
