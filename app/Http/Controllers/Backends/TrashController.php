<?php

namespace App\Http\Controllers\Backends;

use App\Http\Controllers\Controller;
use App\Models\Business;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Deleted shops: restore them, or delete them for good. Kept Business::TRASH_DAYS days. */
class TrashController extends Controller
{
    public function index(Request $request): Response
    {
        Business::emptyOldTrash();

        $shops = Business::onlyTrashed()
            ->with(['owner:id,name,email', 'province:id,name,khmer_name'])
            ->when($request->filled('search'), fn ($q) => $q->whereLike('name', '%'.$request->get('search').'%'))
            ->latest('deleted_at')
            ->paginate((int) $request->get('per_page', 10))
            ->withQueryString();

        $deleters = User::whereIn('id', $shops->pluck('deleted_by')->filter()->unique())->pluck('name', 'id');

        $shops->through(fn (Business $b) => [
            'id' => $b->id,
            'name' => $b->name,
            'slug' => $b->slug,
            'image' => $b->image,
            'is_vierify' => (bool) $b->is_vierify,
            'province' => $b->province?->local_name,
            'owner' => $b->owner ? ['id' => $b->owner->id, 'name' => $b->owner->name, 'email' => $b->owner->email] : null,
            'deleted_at' => $b->deleted_at?->toIso8601String(),
            'deleted_by' => $deleters[$b->deleted_by] ?? null,
            'purge_at' => $b->deleted_at?->copy()->addDays(Business::TRASH_DAYS)->toIso8601String(),
        ]);

        return Inertia::render('admin/trash/index', [
            'shops' => $shops,
            'filters' => $request->only(['search', 'per_page']),
            'trashDays' => Business::TRASH_DAYS,
        ]);
    }

    public function restore(int $id): RedirectResponse
    {
        $business = Business::onlyTrashed()->findOrFail($id);
        $this->authorize('delete', $business);
        $business->restore();

        return back()->with('success', __('Shop restored.'));
    }

    public function destroy(int $id): RedirectResponse
    {
        $business = Business::onlyTrashed()->findOrFail($id);
        $this->authorize('delete', $business);
        $business->forceDelete();

        return back()->with('success', __('Shop deleted forever.'));
    }
}
