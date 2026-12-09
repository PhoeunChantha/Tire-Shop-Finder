<?php

namespace Tests\Feature;

use App\Models\BusinessSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DefaultLanguageTest extends TestCase
{
    use RefreshDatabase;

    public function test_new_visitor_gets_admin_default_language(): void
    {
        $this->get('/about')->assertInertia(fn ($p) => $p->where('locale', 'en'));

        BusinessSetting::create(['type' => 'default_language', 'value' => 'km']);
        $this->get('/about')->assertInertia(fn ($p) => $p->where('locale', 'km'));
    }

    public function test_visitor_choice_beats_default_and_is_remembered(): void
    {
        BusinessSetting::create(['type' => 'default_language', 'value' => 'km']);

        $this->get('/language/en')->assertCookie('locale', 'en');
        $this->get('/about')->assertInertia(fn ($p) => $p->where('locale', 'en'));

        // Session gone, cookie still there.
        $this->flushSession();
        $this->withCookie('locale', 'en')->get('/about')->assertInertia(fn ($p) => $p->where('locale', 'en'));
    }

    public function test_bad_default_falls_back_to_english(): void
    {
        BusinessSetting::create(['type' => 'default_language', 'value' => 'fr']);
        $this->get('/about')->assertInertia(fn ($p) => $p->where('locale', 'en'));
    }
}
