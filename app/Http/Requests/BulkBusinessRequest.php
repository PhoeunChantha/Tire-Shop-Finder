<?php

namespace App\Http\Requests;

use App\Models\Business;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Verify, unverify or delete the shops ticked in the admin list. */
class BulkBusinessRequest extends FormRequest
{
    /** Also the BusinessPolicy ability each action needs. "reject" is shown as Unverify. */
    private const ACTIONS = ['verify', 'reject', 'delete'];

    /** @var Collection<int, Business>|null */
    private ?Collection $shops = null;

    /** Same permission as the one-by-one buttons, checked for every shop. */
    public function authorize(): bool
    {
        if (! in_array($this->input('action'), self::ACTIONS, true) || ! is_array($this->input('ids'))) {
            return true; // let the rules answer with a validation error
        }

        return $this->shops()->every(fn (Business $shop) => $this->user()->can($this->input('action'), $shop));
    }

    public function rules(): array
    {
        return [
            'action' => ['required', Rule::in(self::ACTIONS)],
            'ids' => ['required', 'array', 'max:100'],
            'ids.*' => ['integer', 'distinct'],
        ];
    }

    /** Shops already deleted by someone else are simply not in here. */
    public function shops(): Collection
    {
        $ids = array_slice(array_filter((array) $this->input('ids'), 'is_numeric'), 0, 100);

        return $this->shops ??= Business::with('owner')->findMany($ids);
    }
}
