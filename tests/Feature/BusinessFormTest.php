<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\District;
use App\Models\Province;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class BusinessFormTest extends TestCase
{
    use RefreshDatabase;

    private Province $province;

    private District $district;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('uploads');
        $this->province = Province::create(['name' => 'Phnom Penh']);
        $this->district = District::create(['name' => 'Chamkar Mon', 'province_id' => $this->province->id]);
    }

    private function admin(): User
    {
        $admin = User::factory()->create();
        $admin->assignRole(Role::findOrCreate('admin', 'web'));

        return $admin;
    }

    private function payload(array $extra = []): array
    {
        return array_merge([
            'name_translations' => ['en' => 'Good Tires', 'km' => 'កង់ល្អ'],
            'descriptions_translations' => ['en' => 'Fast repairs and new tires.', 'km' => ''],
            'province_id' => $this->province->id,
            'district_id' => $this->district->id,
            'phone' => '012 345 678',
            'opening_time' => '08:00',
            'closing_time' => '18:00',
        ], $extra);
    }

    public function test_admin_creates_shop_with_gallery_and_derived_seo(): void
    {
        $owner = User::factory()->create();

        $this->actingAs($this->admin())->post('/admin/businesses', $this->payload([
            'created_by' => $owner->id,
            'images' => [
                UploadedFile::fake()->image('a.jpg', 1200, 800),
                UploadedFile::fake()->image('b.jpg', 1200, 800),
            ],
            'image_order' => ['n:1', 'n:0'],
            'has_image_order' => 1,
        ]))->assertSessionHasNoErrors()->assertRedirect();

        $shop = Business::with('images')->firstOrFail();
        $this->assertSame('Good Tires', $shop->name);
        $this->assertSame($owner->id, $shop->created_by);
        $this->assertCount(2, $shop->images);
        $this->assertSame($shop->images[0]->path, $shop->image, 'cover = first image');
        $this->assertSame('Good Tires', $shop->seo_title);
        $this->assertSame('Fast repairs and new tires.', $shop->seo_description);
        $this->assertSame($shop->image, $shop->seo_image);
        Storage::disk('uploads')->assertExists('businesses/'.$shop->image);
    }

    public function test_update_reorders_removes_and_adds_photos(): void
    {
        $admin = $this->admin();
        $this->actingAs($admin)->post('/admin/businesses', $this->payload([
            'created_by' => $admin->id,
            'images' => [UploadedFile::fake()->image('a.jpg', 800, 600), UploadedFile::fake()->image('b.jpg', 800, 600)],
        ]));
        $shop = Business::with('images')->firstOrFail();
        [$first, $second] = $shop->images;

        $this->actingAs($admin)->post("/admin/businesses/{$shop->id}", $this->payload([
            '_method' => 'put',
            'images' => [UploadedFile::fake()->image('c.jpg', 800, 600)],
            'image_order' => ["e:{$second->id}", 'n:0'],
            'has_image_order' => 1,
        ]))->assertSessionHasNoErrors();

        $shop->refresh()->load('images');
        $this->assertCount(2, $shop->images);
        $this->assertSame($second->path, $shop->image);
        $this->assertNotContains($first->path, $shop->images->pluck('path'));
        Storage::disk('uploads')->assertMissing('businesses/'.$first->path);
    }

    public function test_removing_every_photo_clears_cover(): void
    {
        $admin = $this->admin();
        $this->actingAs($admin)->post('/admin/businesses', $this->payload([
            'created_by' => $admin->id,
            'images' => [UploadedFile::fake()->image('a.jpg', 800, 600)],
        ]));
        $shop = Business::firstOrFail();

        $this->actingAs($admin)->post("/admin/businesses/{$shop->id}", $this->payload(['_method' => 'put', 'has_image_order' => 1]))
            ->assertSessionHasNoErrors();

        $this->assertNull($shop->refresh()->image);
        $this->assertSame(0, $shop->images()->count());
    }

    public function test_rejects_oversized_tiny_and_too_many_photos(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/businesses', $this->payload([
            'created_by' => $admin->id,
            'images' => [
                UploadedFile::fake()->image('huge.jpg', 1200, 800)->size(5000),
                UploadedFile::fake()->image('tiny.jpg', 100, 80),
            ],
        ]))->assertSessionHasErrors(['images.0', 'images.1']);

        $this->actingAs($admin)->post('/admin/businesses', $this->payload([
            'created_by' => $admin->id,
            'images' => array_map(fn ($i) => UploadedFile::fake()->image("p{$i}.jpg", 800, 600), range(1, 11)),
        ]))->assertSessionHasErrors('images');

        $this->assertSame(0, Business::count());
    }

    public function test_owner_cannot_set_admin_fields_and_starts_unverified(): void
    {
        $owner = User::factory()->create();
        $owner->assignRole(Role::findOrCreate('business', 'web'));

        $this->actingAs($owner)->post('/create-business', $this->payload([
            'is_vierify' => 1,
            'created_by' => User::factory()->create()->id,
        ]))->assertSessionHasNoErrors()->assertRedirect();

        $shop = Business::firstOrFail();
        $this->assertSame($owner->id, $shop->created_by);
        $this->assertFalse($shop->is_vierify);
    }

    public function test_owner_must_give_valid_phone_and_it_shows_publicly(): void
    {
        $owner = User::factory()->create(['phone' => null]);
        $owner->assignRole(\Spatie\Permission\Models\Role::findOrCreate('business', 'web'));

        $this->actingAs($owner)->from('/create-business')->post('/create-business', $this->payload(['phone' => '']))
            ->assertSessionHasErrors('phone');
        $this->actingAs($owner)->from('/create-business')->post('/create-business', $this->payload(['phone' => 'call me']))
            ->assertSessionHasErrors('phone');

        $this->actingAs($owner)->post('/create-business', $this->payload(['phone' => '+855 12 345 678']))->assertSessionHasNoErrors();
        $shop = \App\Models\Business::where('created_by', $owner->id)->firstOrFail();
        $this->assertSame('+855 12 345 678', $shop->phone);

        $shop->update(['status' => true, 'is_vierify' => true]);
        $this->get('/tire-shops/'.$shop->slug)->assertInertia(fn ($p) => $p->where('business.phone', '+855 12 345 678'));
    }

    public function test_owner_prices_services_in_dollars_or_riel(): void
    {
        $owner = User::factory()->create();
        $owner->assignRole(Role::findOrCreate('business', 'web'));
        $this->actingAs($owner)->post('/create-business', $this->payload())->assertSessionHasNoErrors();
        $shop = \App\Models\Business::where('created_by', $owner->id)->firstOrFail();
        $shop->update(['status' => true, 'is_vierify' => true]);

        $svc = fn (string $name, $price, ?string $currency) => array_filter([
            'name' => $name, 'price' => $price, 'currency' => $currency, 'status' => true,
            'name_translations' => ['en' => $name, 'km' => ''],
        ], fn ($v) => $v !== null);

        $this->actingAs($owner)->post("/businesses/{$shop->slug}/services", ['services' => [$svc('Bad', 5, 'EUR')]])
            ->assertSessionHasErrors('services.0.currency');

        $this->actingAs($owner)->post("/businesses/{$shop->slug}/services", ['services' => [
            $svc('Balance', 4.5, 'USD'),
            $svc('Tire set', 1600000.4, 'KHR'),
            $svc('Old client', 3, null),
        ]])->assertSessionHasNoErrors();

        $rows = \App\Models\Service::where('bussiness_id', $shop->id)->orderBy('id')->get(['price', 'currency']);
        $this->assertSame([['4.50', 'USD'], ['1600000.00', 'KHR'], ['3.00', 'USD']], $rows->map(fn ($r) => [$r->price, $r->currency])->all());

        $this->get('/tire-shops/'.$shop->slug)->assertInertia(fn ($p) => $p->where('business.services.1.currency', 'KHR'));
    }
}
