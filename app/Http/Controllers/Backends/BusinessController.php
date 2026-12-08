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
            'provinces' => Province::orderBy('name')->get(['id', 'name']),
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
            ->with('success', 'Business created successfully! Now add services for this business.');
    }

    // API endpoints for location dropdowns
    public function getDistricts(Province $province)
    {
        return response()->json($province->districts);
    }

    public function getCommunes(District $district)
    {
        return response()->json($district->communes);
    }

    public function getVillages(Commune $commune)
    {
        return response()->json($commune->villages);
    }

    public function show(Business $business): Response
    {
        $business->load(['owner', 'province', 'district', 'commune', 'village', 'services']);

        return Inertia::render('admin/business/show', [
            'business' => $business
        ]);
    }

    public function edit(Business $business): Response
    {
        $this->authorize('update', $business);

        return Inertia::render('admin/business/edit', [
            'business' => self::formPayload($business),
            'provinces' => Province::orderBy('name')->get(['id', 'name']),
            'users' => User::orderBy('name')->get(['id', 'name', 'email']),
        ]);
    }

    public function update(BusinessFormRequest $request, Business $business): RedirectResponse
    {
        $this->authorize('update', $business);

        $this->businessService->save($business, $request->businessData(), $request->newImages(), $request->imageOrder());

        return to_route('businesses.index')->with('success', 'Business updated successfully!');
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
            ->with('success', 'Business deleted successfully!');
    }

    public function verify(Business $business): RedirectResponse
    {
        $this->authorize('verify', $business);
        $this->businessService->verifyBusiness($business);

        return back()->with('success', 'Business verified successfully!');
    }

    public function reject(Business $business): RedirectResponse
    {
        $this->authorize('reject', $business);
        $this->businessService->rejectBusiness($business);

        return back()->with('success', 'Business rejected successfully!');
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
