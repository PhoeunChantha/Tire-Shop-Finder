<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\District;
use App\Models\Province;
use App\Models\User;
use App\Services\ReverseGeocoder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ImportShopsTest extends TestCase
{
    use RefreshDatabase;

    public function test_import_adds_pending_ownerless_shops_once_without_alerts(): void
    {
        Notification::fake();
        User::factory()->create()->assignRole(Role::findOrCreate('admin', 'web'));
        Province::forceCreate(['name' => 'Phnom Penh', 'code' => '12']);

        $this->artisan('shops:import --dry-run')->assertSuccessful();
        $this->assertSame(0, Business::count());

        $this->artisan('shops:import')->assertSuccessful();
        $total = Business::count();
        $this->assertGreaterThan(15, $total);
        $this->assertSame(0, Business::where('is_vierify', true)->orWhereNotNull('created_by')->count());
        Notification::assertNothingSent();

        $shop = Business::where('slug', 'g1-garage')->sole();
        $this->get('/tire-shops/g1-garage')->assertNotFound();
        $shop->update(['is_vierify' => true]);
        $this->get('/tire-shops/g1-garage')->assertOk()->assertInertia(fn ($p) => $p
            ->where('business.owner_name', null)
            ->where('business.phone', '069 561 414')
            ->where('business.source_url', $shop->source_url));

        $shop->delete(); // a trashed import must not come back
        $this->artisan('shops:import')->assertSuccessful();
        $this->assertSame($total, Business::withTrashed()->count());
    }

    public function test_province_name_does_not_pick_the_district_of_the_same_name(): void
    {
        $province = Province::forceCreate(['name' => 'Kampong Cham', 'code' => '3']);
        District::create(['name' => 'Kampong Cham', 'province_id' => $province->id]);
        $kangMeas = District::create(['name' => 'Kang Meas', 'province_id' => $province->id]);

        $place = app(ReverseGeocoder::class)->match(['county' => 'Kang Meas', 'state' => 'Kampong Cham', 'ISO3166-2-lvl4' => 'KH-3']);

        $this->assertSame($kangMeas->id, $place['district_id']);
    }
}
