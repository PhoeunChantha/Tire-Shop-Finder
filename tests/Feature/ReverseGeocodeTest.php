<?php

namespace Tests\Feature;

use App\Models\Commune;
use App\Models\District;
use App\Models\Province;
use App\Models\Village;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ReverseGeocodeTest extends TestCase
{
    use RefreshDatabase;

    public function test_osm_address_is_matched_to_our_locations(): void
    {
        $pp = Province::create(['name' => 'Phnom Penh', 'code' => '12']);
        Province::create(['name' => 'Kandal', 'code' => '8']);
        $bkk = District::create(['name' => 'Boeng Keng Kang', 'province_id' => $pp->id]);
        District::create(['name' => 'Chamkar Mon', 'province_id' => $pp->id]);
        $c1 = Commune::create(['name' => 'Boeng Keng Kang Ti Muoy', 'province_id' => $pp->id, 'district_id' => $bkk->id]);
        Commune::create(['name' => 'Boeng Keng Kang Ti Pir', 'province_id' => $pp->id, 'district_id' => $bkk->id]);
        $v = Village::create(['name' => 'Phum 3', 'province_id' => $pp->id, 'district_id' => $bkk->id, 'commune_id' => $c1->id]);

        Http::fake(['nominatim.openstreetmap.org/*' => Http::response(['address' => [
            'hamlet' => 'Phum 3',
            'village' => 'Sangkat Boeng Keng Kang Ti Muoy',
            'town' => 'Khan Boeng Keng Kang',
            'state' => 'Phnom Penh',
            'ISO3166-2-lvl4' => 'KH-12',
            'country_code' => 'kh',
        ]])]);

        $this->getJson('/api/public/reverse-geocode?latitude=11.5564&longitude=104.9282')
            ->assertOk()
            ->assertJson(['province_id' => $pp->id, 'district_id' => $bkk->id, 'commune_id' => $c1->id, 'village_id' => $v->id]);
    }

    public function test_outside_cambodia_or_osm_down_returns_nulls(): void
    {
        Http::fake(['nominatim.openstreetmap.org/*' => Http::response([], 500)]);

        $this->getJson('/api/public/reverse-geocode?latitude=1.3&longitude=103.8')
            ->assertOk()->assertJson(['province_id' => null, 'district_id' => null]);
    }

    public function test_validates_coordinates(): void
    {
        $this->getJson('/api/public/reverse-geocode?latitude=200&longitude=x')->assertStatus(422);
    }
}
