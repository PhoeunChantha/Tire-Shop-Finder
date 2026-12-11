<?php

namespace App\Http\Controllers\Backends;

use App\Helpers\ImageManager;
use App\Models\Business;
use App\Models\Review;
use App\Models\User;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Spatie\Permission\Models\Role;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Hash;
use App\Http\Requests\UserStoreRequest;
use App\Http\Traits\HasDataTableFilters;
use App\Http\Requests\UserUpdateRequest;
class UserController extends Controller
{
    use HasDataTableFilters;
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $this->authorize('viewAny', User::class);
        $filterConfig = [
            'search' => [
                'type' => 'search',
                'fields' => ['name', 'email']
            ],
            'email_verified' => [
                'type' => 'boolean',
                'field' => 'email_verified_at'
            ],
            'created_date' => [
                'type' => 'date_range',
                'field' => 'created_at',
                'key' => 'created_date'
            ],
            '_default_sort' => [
                'field' => 'created_at',
                'direction' => 'desc'
            ]
        ];

        // Get paginated users with filters
        $users = $this->getPaginatedWithFilters(
            User::query()->with(['roles']),
            $request,
            $filterConfig,
            10 // default per page
        );

        // Extract current filter values
        $filters = $request->only([
            'search', 'email_verified', 'created_date_start', 'created_date_end', 'per_page'
        ]);

        return Inertia::render('admin/user/index', [
            'users' => $users,
            'filters' => $filters,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $this->authorize('create', User::class);
        return Inertia::render('admin/user/create', [
            'roles' => Role::all(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(UserStoreRequest $request)
    {
        $this->authorize('create', User::class);
        $validated = $request->validated();
        
        try {
            $profilePath = null;
            if ($request->hasFile('profile')) {
                $profilePath = ImageManager::uploadImage($request->file('profile'),'users');
            }

            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'password' => Hash::make($validated['password']),
                'first_name' => $validated['first_name'] ?? null,
                'last_name' => $validated['last_name'] ?? null,
                'dob' => $validated['dob'] ?? null,
                'address' => $validated['address'] ?? null,
                'profile' => $profilePath,
                'status' => $validated['status'] ?? false,
            ]);

            if ($request->has('role')) {
                $user->assignRole($request->role);
            }
            \App\Models\ActivityLog::record('user.created', $user, $user->name, array_filter(['email' => $user->email, 'role' => $request->role]));

            return to_route('users.index')
                ->with('success', __('User created successfully.'));
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', $e->getMessage());
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $user = User::with('roles:id,name')->findOrFail($id);
        $this->authorize('view', $user);

        return Inertia::render('admin/user/show', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'full_name' => trim("{$user->first_name} {$user->last_name}") ?: null,
                'email' => $user->email,
                'phone' => $user->phone,
                'address' => $user->address,
                'dob' => $user->dob?->toDateString(),
                'profile' => $user->profile,
                'status' => (bool) $user->status,
                'provider' => $user->provider,
                'email_verified_at' => $user->email_verified_at?->toIso8601String(),
                'created_at' => $user->created_at?->toIso8601String(),
                'roles' => $user->roles->pluck('name'),
            ],
            'businesses' => Business::where('created_by', $user->id)
                ->latest()
                ->get(['id', 'name', 'image', 'is_vierify', 'created_at'])
                ->map(fn (Business $b) => [
                    'id' => $b->id,
                    'name' => $b->name,
                    'image' => $b->image,
                    'is_vierify' => (bool) $b->is_vierify,
                    'created_at' => $b->created_at?->toIso8601String(),
                ]),
            'reviews' => Review::with('business:id,name,slug')
                ->where('user_id', $user->id)
                ->latest()
                ->limit(10)
                ->get()
                ->map(fn (Review $r) => [
                    'id' => $r->id,
                    'rate' => (int) $r->rate,
                    'comment' => $r->comment,
                    'shop' => $r->business?->name,
                    'shop_slug' => $r->business?->slug,
                    'created_at' => $r->created_at?->toIso8601String(),
                ]),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        $user = User::with(['roles'])->findOrFail($id);
        $this->authorize('update', $user);
        
        return Inertia::render('admin/user/edit', [
            'user'  => $user,
            'roles' => Role::all(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UserUpdateRequest $request, $id)
    {
        $user = User::findOrFail($id);
        $this->authorize('update', $user);
        $validated = $request->validated();

        try {
            $updateData = [
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'first_name' => $validated['first_name'] ?? null,
                'last_name' => $validated['last_name'] ?? null,
                'dob' => $validated['dob'] ?? null,
                'address' => $validated['address'] ?? null,
                'status' => $validated['status'] ?? false,
            ];
            if ($request->hasFile('profile')) {
                $profilePath = ImageManager::updateImage($request->file('profile'), $user->profile,'users');
                $updateData['profile'] = $profilePath;
            }

            $user->update($updateData);
            \App\Models\ActivityLog::record('user.updated', $user, $user->name, ['email' => $user->email]);

            // Update role if provided
            if ($request->has('role')) {
                $user->syncRoles([$request->role]);
            }

            cache()->forget('users');

            return to_route('users.index')
                ->with('success', __('User updated successfully.'));
        } catch (\Exception $e) {
            return to_route('users.index')
                ->with('error', __('Failed to update user.'));
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $user = User::findOrFail($id);
        $this->authorize('delete', $user);
        try {
            $user->delete();
            \App\Models\ActivityLog::record('user.deleted', $user, $user->name, ['email' => $user->email]);
            return to_route('users.index')
                ->with('success', __('User deleted successfully.'));
        } catch (\Exception $e) {
            return to_route('users.index')
                ->with('error', __('Failed to delete user.'));
        }
    }
}
