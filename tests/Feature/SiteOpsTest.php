<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\District;
use App\Models\Province;
use App\Models\Review;
use App\Models\User;
use App\Notifications\NewShopSubmitted;
use App\Notifications\ShopStatusChanged;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

/** Sitemap, shop emails, review moderation. */
class SiteOpsTest extends TestCase
{
    use RefreshDatabase;

    private Province $province;

    private District $district;

    protected function setUp(): void
    {
        parent::setUp();
        $this->province = Province::create(['name' => 'Kep']);
        $this->district = District::create(['name' => 'Kep', 'province_id' => $this->province->id]);
    }

    private function user(string $role): User
    {
        $u = User::factory()->create();
        $u->assignRole(Role::findOrCreate($role, 'web'));

        return $u;
    }

    private function shop(User $owner, array $attrs = []): Business
    {
        return Business::create($attrs + ['name' => 'Kep Tires', 'created_by' => $owner->id, 'province_id' => $this->province->id, 'district_id' => $this->district->id]);
    }

    public function test_sitemap_lists_only_published_shops(): void
    {
        $owner = $this->user('business');
        $live = $this->shop($owner, ['status' => true, 'is_vierify' => true]);
        $pending = $this->shop($owner, ['name' => 'Hidden Garage', 'status' => true, 'is_vierify' => false]);

        $this->get('/sitemap.xml')->assertOk()
            ->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
            ->assertSee('/tire-shops/'.$live->slug, false)
            ->assertDontSee('/tire-shops/'.$pending->slug, false);
    }

    public function test_robots_is_dynamic_and_points_to_sitemap(): void
    {
        // A static public/robots.txt would be served by Vercel before Laravel and hide this.
        $this->assertFileDoesNotExist(public_path('robots.txt'));
        $this->get('/robots.txt')->assertOk()->assertSee('Sitemap: '.url('/sitemap.xml'), false);
    }

    public function test_admins_get_mail_when_owner_lists_shop(): void
    {
        Notification::fake();
        $admin = $this->user('admin');
        $owner = $this->user('business');

        $this->actingAs($owner);
        $shop = $this->shop($owner, ['is_vierify' => false]);

        Notification::assertSentTo($admin, NewShopSubmitted::class, fn ($n) => $n->business->is($shop));
    }

    public function test_owner_gets_mail_when_verified_or_revoked(): void
    {
        Notification::fake();
        $admin = $this->user('admin');
        $owner = $this->user('business');
        $shop = $this->shop($owner, ['is_vierify' => false]);

        $this->actingAs($admin)->patch(route('businesses.verify', $shop->id));
        Notification::assertSentTo($owner, ShopStatusChanged::class, fn ($n) => $n->verified === true);

        $this->actingAs($admin)->patch(route('businesses.reject', $shop->id));
        Notification::assertSentTo($owner, ShopStatusChanged::class, fn ($n) => $n->verified === false);
    }

    public function test_hidden_reviews_leave_public_rating(): void
    {
        $admin = $this->user('admin');
        $owner = $this->user('business');
        $shop = $this->shop($owner, ['status' => true, 'is_vierify' => true]);
        Review::create(['business_id' => $shop->id, 'rate' => 5, 'comment' => 'Great']);
        $spam = Review::create(['business_id' => $shop->id, 'rate' => 1, 'comment' => 'spam spam']);

        $this->actingAs($admin)->get('/admin/reviews')->assertOk()
            ->assertInertia(fn ($p) => $p->component('admin/review/index')->has('reviews.data', 2));

        $this->actingAs($admin)->patch(route('admin.reviews.toggle', $spam))->assertRedirect();
        $this->assertTrue($spam->fresh()->is_hidden);

        $fresh = Business::withRatingStats()->find($shop->id);
        $this->assertSame(1, (int) $fresh->reviews_count);
        $this->assertEquals(5, (float) $fresh->reviews_avg_rate);
        $this->getJson("/api/businesses/{$shop->id}/reviews")->assertJsonCount(1, 'data');

        $this->actingAs($admin)->delete(route('admin.reviews.destroy', $spam))->assertRedirect();
        $this->assertModelMissing($spam);
    }

    public function test_delete_forever_removes_shop_children_and_photos(): void
    {
        \Illuminate\Support\Facades\Storage::fake('uploads');
        \Illuminate\Support\Facades\Storage::disk('uploads')->put('businesses/a.webp', 'x');
        $admin = $this->user('admin');
        $shop = $this->shop($this->user('business'), ['image' => 'a.webp']);
        $shop->images()->create(['path' => 'a.webp', 'sort_order' => 0]);
        \App\Models\Service::create(['name' => 'Fix', 'price' => 5, 'bussiness_id' => $shop->id]);
        Review::create(['business_id' => $shop->id, 'rate' => 4, 'is_hidden' => true]);

        $this->actingAs($admin)->delete("/admin/businesses/{$shop->id}")->assertRedirect('/admin/businesses');

        // First delete only moves it to the Trash: photo kept so Restore works.
        $this->assertSoftDeleted($shop);
        \Illuminate\Support\Facades\Storage::disk('uploads')->assertExists('businesses/a.webp');

        $this->delete("/admin/trash/{$shop->id}")->assertRedirect();

        $this->assertDatabaseMissing('businesses', ['id' => $shop->id]);
        $this->assertSame(0, \App\Models\Service::where('bussiness_id', $shop->id)->count());
        $this->assertSame(0, Review::where('business_id', $shop->id)->count());
        \Illuminate\Support\Facades\Storage::disk('uploads')->assertMissing('businesses/a.webp');
    }

    public function test_non_admin_cannot_moderate(): void
    {
        $owner = $this->user('business');
        $this->actingAs($owner)->get('/admin/reviews')->assertRedirect();
    }
}
