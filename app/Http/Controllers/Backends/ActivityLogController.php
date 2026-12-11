<?php

namespace App\Http\Controllers\Backends;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Read-only history of admin actions. */
class ActivityLogController extends Controller
{
    public const GROUPS = ['shop', 'user', 'review', 'settings'];

    public function index(Request $request): Response
    {
        ActivityLog::prune();

        $group = in_array($request->get('type'), self::GROUPS, true) ? $request->get('type') : null;

        $logs = ActivityLog::with('user:id,name,email')
            ->when($group, fn ($q) => $q->whereLike('action', $group.'.%'))
            ->when($request->filled('search'), function ($q) use ($request) {
                $term = '%'.$request->get('search').'%';
                $q->where(fn ($w) => $w->whereLike('subject_label', $term)->orWhereHas('user', fn ($u) => $u->whereLike('name', $term)));
            })
            ->latest('id')
            ->paginate((int) $request->get('per_page', 20))
            ->withQueryString();

        $logs->through(fn (ActivityLog $l) => [
            'id' => $l->id,
            'action' => $l->action,
            'subject_type' => $l->subject_type,
            'subject_id' => $l->subject_id,
            'subject_label' => $l->subject_label,
            'properties' => $l->properties,
            'ip' => $l->ip,
            'user' => $l->user ? ['id' => $l->user->id, 'name' => $l->user->name] : null,
            'created_at' => $l->created_at?->toIso8601String(),
        ]);

        return Inertia::render('admin/activity/index', [
            'logs' => $logs,
            'filters' => $request->only(['search', 'type', 'per_page']),
            'keepDays' => ActivityLog::KEEP_DAYS,
        ]);
    }
}
