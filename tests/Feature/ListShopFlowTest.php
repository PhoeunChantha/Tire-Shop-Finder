<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\District;
use App\Models\Province;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ListShopFlowTest extends TestCase
{
    use RefreshDatabase;

    private function customer(): User
    {
        $user = User::factory()->create();
        $user->assignRole(Role::findOrCreate('customer', 'web'));

        return $user;
    }

    public function test_customer_dashboard_click_goes_to_create_shop(): void
    {
        $this->actingAs($this->customer())->get('/user-dashboard')->assertRedirect('/create-business');
    }

    public function test_customer_can_open_create_shop_form(): void
    {
        $this->actingAs($this->customer())->get('/create-business')->assertOk()
            ->assertInertia(fn ($page) => $page->component('frontend/business/create'));
    }

    public function test_user_with_shop_cannot_create_second(): void
    {
        $user = $this->customer();
        $province = Province::create(['name' => 'Kep']);
        $district = District::create(['name' => 'Kep', 'province_id' => $province->id]);
        Business::create(['name' => 'Kep Tires', 'created_by' => $user->id, 'province_id' => $province->id, 'district_id' => $district->id]);
        Role::findOrCreate('business', 'web');
        $this->actingAs($user)->get('/create-business')->assertRedirect('/user-dashboard');
        // owner of an admin-made shop gets the dashboard, not a redirect loop
        $this->actingAs($user)->get('/user-dashboard')->assertOk();
        $this->assertTrue($user->fresh()->hasRole('business'));
    }

    public function test_guest_must_log_in(): void
    {
        $this->get('/create-business')->assertRedirect('/login');
    }
}
