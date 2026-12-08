<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\District;
use App\Models\Province;
use App\Models\Review;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_sees_real_stats_queue_and_reviews(): void
    {
        $province = Province::create(['name' => 'Siem Reap']);
        $district = District::create(['name' => 'Siem Reap', 'province_id' => $province->id]);
        $owner = User::factory()->create();
        $base = ['created_by' => $owner->id, 'province_id' => $province->id, 'district_id' => $district->id];

        $live = Business::create($base + ['name' => 'Live Tires', 'status' => true, 'is_vierify' => true]);
        Business::create($base + ['name' => 'New Garage', 'status' => false, 'is_vierify' => false]);
        Review::create(['business_id' => $live->id, 'user_id' => $owner->id, 'rate' => 4, 'comment' => 'Good']);

        $admin = User::factory()->create();
        $admin->assignRole(Role::findOrCreate('admin', 'web'));

        $this->actingAs($admin)->get('/admin/dashboard')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('admin/dashboard')
            ->where('stats.shops', 2)
            ->where('stats.live', 1)
            ->where('stats.pending', 1)
            ->where('stats.reviews', 1)
            ->has('pendingShops', 1)
            ->where('pendingShops.0.name', 'New Garage')
            ->where('pendingShops.0.location', 'Siem Reap, Siem Reap')
            ->has('recentReviews', 1)
            ->where('byProvince.0', ['name' => 'Siem Reap', 'total' => 1]));
    }

    public function test_non_admin_cannot_open_dashboard(): void
    {
        $this->actingAs(User::factory()->create())->get('/admin/dashboard')->assertRedirect();
    }

    public function test_admin_can_view_user_detail(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(Role::findOrCreate('admin', 'web'));
        $member = User::factory()->create(['name' => 'Dara']);
        $province = Province::create(['name' => 'Kampot']);
        $district = District::create(['name' => 'Kampot', 'province_id' => $province->id]);
        $shop = Business::create(['name' => 'Dara Tires', 'created_by' => $member->id, 'province_id' => $province->id, 'district_id' => $district->id]);
        Review::create(['business_id' => $shop->id, 'user_id' => $member->id, 'rate' => 5, 'comment' => 'Great']);

        $this->actingAs($admin)->get("/admin/users/{$member->id}")->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('admin/user/show')
            ->where('user.name', 'Dara')
            ->has('businesses', 1)
            ->where('businesses.0.name', 'Dara Tires')
            ->has('reviews', 1));
    }

    public function test_admin_can_view_shop_detail(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(Role::findOrCreate('admin', 'web'));
        $province = Province::create(['name' => 'Kep']);
        $district = District::create(['name' => 'Kep', 'province_id' => $province->id]);
        $shop = Business::create(['name' => 'Kep Tires', 'descriptions' => 'Sea side tire shop', 'created_by' => $admin->id, 'province_id' => $province->id, 'district_id' => $district->id]);
        Review::create(['business_id' => $shop->id, 'user_id' => $admin->id, 'rate' => 4, 'comment' => 'Ok']);

        $this->actingAs($admin)->get("/admin/businesses/{$shop->id}")->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('admin/business/show')
            ->where('business.name', 'Kep Tires')
            ->where('business.address', 'Kep, Kep')
            ->where('business.seo_title', 'Kep Tires')
            ->where('business.reviews_count', 1)
            ->has('business.reviews', 1));
    }
}
