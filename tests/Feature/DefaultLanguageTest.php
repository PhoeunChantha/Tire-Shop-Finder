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

    public function test_place_names_follow_language(): void
    {
        $p = \App\Models\Province::forceCreate(['name' => 'Siem Reap', 'khmer_name' => "សៀមរាប\u{200B}", 'code' => '17', 'type' => 'Province']);
        \App\Models\District::forceCreate(['name' => 'Angkor Chum', 'khmer_name' => 'អង្គរជុំ', 'code' => '1701', 'type' => 'District', 'province_id' => $p->id]);

        $this->getJson('/api/public/districts/'.$p->id)->assertExactJson([['id' => 1, 'name' => 'Angkor Chum']]);
        $this->withSession(['locale' => 'km'])->getJson('/api/public/districts/'.$p->id)->assertExactJson([['id' => 1, 'name' => 'អង្គរជុំ']]);
        $this->withSession(['locale' => 'km'])->get('/tire-shops')->assertInertia(fn ($pg) => $pg->where('provinces.0.name', 'សៀមរាប'));
        // Every Khmer place name must stay valid UTF-8 (byte-wise trim broke the shop page).
        foreach (['សៀមរាប', 'បាត់ដំបង', 'ព្រះសីហនុ', 'តាកែវ'] as $name) {
            $this->assertTrue(mb_check_encoding((new \App\Models\Province(['name' => 'x']))->forceFill(['khmer_name' => $name])->local_name ?? '', 'UTF-8'));
        }
    }

    public function test_admin_sets_exchange_rate_and_pages_receive_it(): void
    {
        $admin = \App\Models\User::factory()->create();
        $admin->assignRole(\Spatie\Permission\Models\Role::findOrCreate('admin', 'web'));

        $this->actingAs($admin)->post('/admin/business-settings', ['type' => ['name' => 'Tire Shop Finder', 'name_translations' => ['en' => 'Tire Shop Finder', 'km' => ''], 'exchange_rate_khr' => 50]])
            ->assertSessionHasErrors('type.exchange_rate_khr');
        $this->actingAs($admin)->post('/admin/business-settings', ['type' => ['name' => 'Tire Shop Finder', 'name_translations' => ['en' => 'Tire Shop Finder', 'km' => ''], 'exchange_rate_khr' => 4050]])
            ->assertSessionHasNoErrors();

        $this->assertSame('4050', BusinessSetting::valueOf('exchange_rate_khr'));
        $this->get('/about')->assertInertia(fn ($p) => $p->where('businessSettings.exchange_rate_khr', '4050'));
    }
}
