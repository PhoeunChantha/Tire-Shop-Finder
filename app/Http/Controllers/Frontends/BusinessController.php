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
    public function create(): Response|RedirectResponse
    {
        if (Business::where('created_by', Auth::id())->exists() && ! Auth::user()->hasRole('admin')) {
            return to_route('user.dashboard')->with('info', 'You already have a business listing.');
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
            ->with('success', 'Business created successfully! Now add your services.');
    }

    public function edit(Business $business): Response
    {
        $this->authorize('update', $business);

        return Inertia::render('frontend/business/edit', [
            'business' => AdminBusinessController::formPayload($business),
            'provinces' => Province::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(BusinessFormRequest $request, Business $business, BusinessService $service): RedirectResponse
    {
        $this->authorize('update', $business);

        $service->save($business, $request->businessData(), $request->newImages(), $request->imageOrder());

        return to_route('user.dashboard')->with('success', 'Business updated successfully!');
    }

    // API endpoints for location dropdowns
    public function getDistricts($province)
    {
        $districts = District::where('province_id', $province)->get();
        return response()->json($districts);
    }

    public function getCommunes($district)
    {
        $communes = Commune::where('district_id', $district)->get();
        return response()->json($communes);
    }

    public function getVillages($commune)
    {
        $villages = Village::where('commune_id', $commune)->get();
        return response()->json($villages);
    }
}