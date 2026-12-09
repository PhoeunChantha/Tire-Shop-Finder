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

class PublicSiteTest extends TestCase
{
    use RefreshDatabase;

    private function shop(array $attrs = []): Business
    {
        $province = Province::create(['name' => 'Phnom Penh']);
        $district = District::create(['name' => 'Chamkar Mon', 'province_id' => $province->id]);
        $owner = User::factory()->create(['phone' => '012345678']);

        return Business::create(array_merge([
            'name' => 'Good Tires',
            'created_by' => $owner->id,
            'province_id' => $province->id,
            'district_id' => $district->id,
            'status' => true,
            'is_vierify' => true,
        ], $attrs));
    }

    public function test_home_lists_only_published_shops(): void
    {
        $this->shop();
        $this->shop(['name' => 'Hidden', 'is_vierify' => false]);

        $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('frontend/welcome')
            ->has('featuredBusinesses', 1)
            ->where('featuredBusinesses.0.name', 'Good Tires')
            ->where('featuredBusinesses.0.location', 'Chamkar Mon, Phnom Penh'));
    }

    public function test_directory_filters_by_search_and_paginates(): void
    {
        $this->shop();
        $this->shop(['name' => 'Other Garage']);

        $this->get('/tire-shops?search=Good')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('frontend/public/businesses/index')
            ->has('businesses.data', 1)
            ->where('businesses.meta.total', 1)
            ->where('filters.search', 'Good'));
    }

    public function test_directory_rejects_invalid_coordinates(): void
    {
        $this->get('/tire-shops?user_lat=999&user_lng=1')->assertSessionHasErrors('user_lat');
    }

    public function test_detail_page_hides_private_owner_data(): void
    {
        $shop = $this->shop();

        $this->get("/tire-shops/{$shop->slug}")->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('frontend/public/businesses/show')
            ->where('business.phone', '012345678')
            ->missing('business.owner')
            ->missing('business.created_by')
            ->missing('business.is_vierify'));
    }

    public function test_unverified_shop_detail_is_404(): void
    {
        $shop = $this->shop(['is_vierify' => false]);

        $this->get("/tire-shops/{$shop->slug}")->assertNotFound();
    }

    public function test_guests_cannot_post_reviews(): void
    {
        $shop = $this->shop();

        $this->post('/reviews', ['business_id' => $shop->id, 'rate' => 5])->assertRedirect('/login');
        $this->assertDatabaseCount('reviews', 0);
    }

    public function test_review_author_comes_from_session_not_request(): void
    {
        $shop = $this->shop();
        $user = User::factory()->create();
        $victim = User::factory()->create();

        $this->actingAs($user)->post('/reviews', [
            'business_id' => $shop->id,
            'rate' => 4,
            'comment' => 'Fast service',
            'user_id' => $victim->id,
        ])->assertSessionHas('success');

        $this->assertSame((string) $user->id, (string) Review::first()->user_id);

        // A second review from the same user is refused.
        $this->actingAs($user)->post('/reviews', ['business_id' => $shop->id, 'rate' => 1])
            ->assertSessionHas('error');
        $this->assertDatabaseCount('reviews', 1);
    }

    public function test_contact_form_validates_and_sends(): void
    {
        $this->post('/contact', ['name' => '', 'email' => 'bad', 'subject' => 'x', 'message' => 'hi'])
            ->assertSessionHasErrors(['name', 'email', 'subject', 'message']);

        $this->post('/contact', [
            'name' => 'Dara',
            'email' => 'dara@example.com',
            'subject' => 'general',
            'message' => 'Hello, I have a question about listings.',
        ])->assertSessionHas('success');
    }

    public function test_new_owner_can_reach_create_business_and_is_sent_to_services(): void
    {
        $this->post('/register', [
            'name' => 'Owner',
            'email' => 'owner@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $user = User::where('email', 'owner@example.com')->first();
        $this->assertTrue($user->hasRole('business'));

        $this->actingAs($user)->get('/create-business')->assertOk();

        $province = Province::create(['name' => 'Kandal']);
        $district = District::create(['name' => 'Ta Khmau', 'province_id' => $province->id]);

        $response = $this->actingAs($user)->post('/create-business', [
            'name' => 'Owner Tires',
            'name_translations' => ['en' => 'Owner Tires', 'km' => ''],
            'phone' => '012 345 678',
            'province_id' => $province->id,
            'district_id' => $district->id,
            'commune_id' => null,
            'village_id' => null,
            'latitude' => null,
            'longitude' => null,
            'opening_time' => null,
            'closing_time' => null,
        ]);

        $business = Business::where('created_by', $user->id)->firstOrFail();
        $response->assertRedirect("/businesses/{$business->slug}/services/create");

        // Second visit to create-business goes to the dashboard instead.
        $this->actingAs($user)->get('/create-business')->assertRedirect('/user-dashboard');
    }

    protected function setUp(): void
    {
        parent::setUp();
        Role::findOrCreate('business', 'web');
    }
}
