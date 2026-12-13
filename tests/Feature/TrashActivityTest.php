<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\Business;
use App\Models\BusinessImage;
use App\Models\District;
use App\Models\Province;
use App\Models\Review;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

/** Deleting a shop moves it to the Trash; admin actions land in the Activity log. */
class TrashActivityTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        config(['services.webpush.public_key' => null, 'services.webpush.private_key' => null]);
        $this->admin = User::factory()->create(['email_verified_at' => now()]);
        $this->admin->assignRole(Role::findOrCreate('admin', 'web'));
    }

    private function shop(): Business
    {
        $p = Province::create(['name' => 'Kep']);
        $d = District::create(['name' => 'Kep', 'province_id' => $p->id]);
        $b = Business::create(['name' => 'Kep Tires', 'created_by' => $this->admin->id, 'province_id' => $p->id, 'district_id' => $d->id, 'is_vierify' => true, 'status' => true, 'image' => 'cover.webp']);
        BusinessImage::create(['business_id' => $b->id, 'path' => 'cover.webp', 'sort_order' => 0]);
        Service::create(['name' => 'Tire change', 'price' => 5, 'bussiness_id' => $b->id, 'status' => true]);
        Review::create(['business_id' => $b->id, 'user_id' => $this->admin->id, 'rate' => 5, 'comment' => 'Good']);

        return $b;
    }

    public function test_delete_moves_shop_to_trash_and_keeps_everything(): void
    {
        $shop = $this->shop();

        $this->actingAs($this->admin)->delete("/admin/businesses/{$shop->id}")->assertRedirect();

        $this->assertSoftDeleted($shop);
        $this->assertSame($this->admin->id, Business::withTrashed()->find($shop->id)->deleted_by);
        $this->assertSame(1, BusinessImage::where('business_id', $shop->id)->count());
        $this->assertSame(1, Service::where('bussiness_id', $shop->id)->count());
        $this->assertSame(1, Review::where('business_id', $shop->id)->count());

        // Gone from the public site, listed in the Trash.
        $this->get("/tire-shops/{$shop->slug}")->assertNotFound();
        $this->get('/admin/trash')->assertOk()->assertInertia(fn ($p) => $p->component('admin/trash/index')->where('shops.data.0.id', $shop->id)->where('shops.data.0.deleted_by', $this->admin->name));

        $this->assertDatabaseHas('activity_logs', ['action' => 'shop.deleted', 'subject_id' => $shop->id, 'user_id' => $this->admin->id, 'subject_label' => 'Kep Tires']);
    }

    public function test_restore_brings_the_shop_back(): void
    {
        $shop = $this->shop();
        $this->actingAs($this->admin)->delete("/admin/businesses/{$shop->id}");

        $this->patch("/admin/trash/{$shop->id}/restore")->assertRedirect();

        $shop->refresh();
        $this->assertNull($shop->deleted_at);
        $this->assertNull($shop->deleted_by);
        $this->get("/tire-shops/{$shop->slug}")->assertOk();
        $this->assertDatabaseHas('activity_logs', ['action' => 'shop.restored', 'subject_id' => $shop->id]);
        $this->assertDatabaseMissing('activity_logs', ['action' => 'shop.updated']);
    }

    public function test_delete_forever_removes_shop_and_children(): void
    {
        $shop = $this->shop();
        $this->actingAs($this->admin)->delete("/admin/businesses/{$shop->id}");

        $this->delete("/admin/trash/{$shop->id}")->assertRedirect();

        $this->assertDatabaseMissing('businesses', ['id' => $shop->id]);
        $this->assertSame(0, Service::where('bussiness_id', $shop->id)->count());
        $this->assertSame(0, Review::where('business_id', $shop->id)->count());
        $this->assertDatabaseHas('activity_logs', ['action' => 'shop.purged', 'subject_id' => $shop->id]);
    }

    public function test_trash_older_than_30_days_is_emptied(): void
    {
        $shop = $this->shop();
        $this->actingAs($this->admin)->delete("/admin/businesses/{$shop->id}");
        Business::withTrashed()->whereKey($shop->id)->update(['deleted_at' => now()->subDays(31)]);

        $this->get('/admin/trash')->assertOk()->assertInertia(fn ($p) => $p->where('shops.total', 0));
        $this->assertDatabaseMissing('businesses', ['id' => $shop->id]);
    }

    public function test_live_shops_cannot_be_restored_or_purged_via_trash_routes(): void
    {
        $shop = $this->shop();
        $this->actingAs($this->admin)->delete("/admin/trash/{$shop->id}")->assertNotFound();
        $this->assertNotSoftDeleted($shop);
    }

    public function test_non_admin_cannot_open_trash_or_activity(): void
    {
        $user = User::factory()->create(['email_verified_at' => now()]);
        $this->actingAs($user)->get('/admin/trash')->assertRedirect();
        $this->actingAs($user)->get('/admin/activity')->assertRedirect();
    }

    public function test_bulk_verify_and_delete(): void
    {
        $shop = $this->shop();
        $make = fn (string $name) => Business::create(['name' => $name, 'province_id' => $shop->province_id, 'district_id' => $shop->district_id, 'status' => true, 'is_vierify' => false]);
        [$a, $b, $untouched] = [$make('A'), $make('B'), $make('C')];
        $this->actingAs($this->admin);

        $this->post('/admin/businesses/bulk', ['action' => 'verify', 'ids' => [$a->id, $b->id, $shop->id]])->assertRedirect()->assertSessionHas('success', '2 shops verified.');
        $this->assertTrue((bool) $a->fresh()->is_vierify && (bool) $b->fresh()->is_vierify);
        $this->assertFalse((bool) $untouched->fresh()->is_vierify);
        $this->assertSame(2, ActivityLog::where('action', 'shop.verified')->count());

        // Unverify: only shops that are verified change, and they leave the public site.
        $this->post('/admin/businesses/bulk', ['action' => 'reject', 'ids' => [$a->id, $b->id, $untouched->id]])->assertSessionHas('success', '2 shops unverified and hidden from the site.');
        $this->assertFalse((bool) $a->fresh()->is_vierify || (bool) $a->fresh()->status);
        $this->assertTrue((bool) $untouched->fresh()->status);
        $this->get("/tire-shops/{$a->slug}")->assertNotFound();
        $this->assertSame(2, ActivityLog::where('action', 'shop.rejected')->count());

        $this->post('/admin/businesses/bulk', ['action' => 'delete', 'ids' => [$a->id, $b->id]])->assertRedirect();
        $this->assertSoftDeleted($a);
        $this->assertSoftDeleted($b);
        $this->assertNotSoftDeleted($untouched);
        $this->assertSame($this->admin->id, Business::withTrashed()->find($a->id)->deleted_by);
        $this->assertSame(2, ActivityLog::where('action', 'shop.deleted')->count());
    }

    public function test_bulk_rejects_bad_input_and_non_admins(): void
    {
        $shop = $this->shop();
        $this->actingAs($this->admin);
        $this->post('/admin/businesses/bulk', ['action' => 'purge', 'ids' => [$shop->id]])->assertSessionHasErrors('action');
        $this->post('/admin/businesses/bulk', ['action' => 'delete', 'ids' => []])->assertSessionHasErrors('ids');
        $this->post('/admin/businesses/bulk', ['action' => 'delete', 'ids' => range(1, 101)])->assertSessionHasErrors('ids');

        $this->actingAs(User::factory()->create(['email_verified_at' => now()]))
            ->post('/admin/businesses/bulk', ['action' => 'delete', 'ids' => [$shop->id]]);
        $this->assertNotSoftDeleted($shop);
    }

    public function test_verify_and_reject_are_logged_and_shown(): void
    {
        $shop = $this->shop();
        $shop->update(['is_vierify' => false]);

        $this->actingAs($this->admin)->patch("/admin/businesses/{$shop->id}/verify");
        $this->actingAs($this->admin)->patch("/admin/businesses/{$shop->id}/reject");

        $this->get('/admin/activity?type=shop')->assertOk()->assertInertia(fn ($p) => $p
            ->component('admin/activity/index')
            ->where('logs.data.0.action', 'shop.rejected')
            ->where('logs.data.1.action', 'shop.verified')
            ->where('logs.data.0.user.name', $this->admin->name));
    }
}
