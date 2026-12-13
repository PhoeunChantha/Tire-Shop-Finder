<?php

namespace Tests\Feature;

use App\Models\BusinessSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class SeoSettingsTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        $user = User::factory()->create();
        $user->assignRole(Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']));

        return $user;
    }

    private function payload(array $overrides = []): array
    {
        return ['type' => array_merge([
            'meta_title' => 'Tire Shop Finder',
            'meta_description' => 'Find tire shops.',
            'meta_keywords' => '',
            'google_analytics_id' => 'G-ABC123',
            'facebook_pixel_id' => '',
            'google_site_verification' => '',
            'robots_txt' => '',
        ], $overrides)];
    }

    public function test_admin_sees_seo_page(): void
    {
        $this->actingAs($this->admin())->get('/admin/seo')->assertOk()
            ->assertInertia(fn ($page) => $page->component('admin/seo/Index')->has('settings.meta_title')->has('defaultRobots'));
    }

    public function test_saves_and_clears_values(): void
    {
        $admin = $this->admin();
        $this->actingAs($admin)->post('/admin/seo', $this->payload(['robots_txt' => "User-agent: *\nDisallow: /x"]))->assertRedirect('/admin/seo');
        $this->assertSame('G-ABC123', BusinessSetting::valueOf('google_analytics_id'));
        $this->get('/robots.txt')->assertSee('Disallow: /x');

        // empty field clears the setting; robots falls back to default
        $this->actingAs($admin)->post('/admin/seo', $this->payload(['google_analytics_id' => '']))->assertRedirect('/admin/seo');
        $this->assertEmpty(BusinessSetting::valueOf('google_analytics_id'));
        $this->get('/robots.txt')->assertSee('Disallow: /admin/');
    }

    public function test_rejects_bad_tracking_ids(): void
    {
        $this->actingAs($this->admin())->from('/admin/seo')
            ->post('/admin/seo', $this->payload(['google_analytics_id' => 'bad id', 'facebook_pixel_id' => 'abc']))
            ->assertSessionHasErrors(['type.google_analytics_id', 'type.facebook_pixel_id']);
    }

    public function test_shared_links_always_carry_a_picture(): void
    {
        $this->assertSame([1200, 630], array_slice(getimagesize(public_path('images/share-card.jpg')), 0, 2));
        $this->get('/')->assertSee('<meta property="og:image" content="'.asset('images/share-card.jpg').'">', false);

        \App\Models\BusinessSetting::updateOrCreate(['type' => 'seo_image'], ['value' => 'mine.png']);
        $this->get('/')->assertSee('seo/mine.png', false)->assertDontSee('og:image:width', false);
    }
}
