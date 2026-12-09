<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\District;
use App\Models\Province;
use App\Models\PushSubscription;
use App\Models\Review;
use App\Models\User;
use App\Notifications\Channels\WebPushChannel;
use App\Notifications\NewShopSubmitted;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

/** Bell (database), push devices and who gets which alert. */
class AlertsTest extends TestCase
{
    use RefreshDatabase;

    private Province $province;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        config(['services.webpush.public_key' => null, 'services.webpush.private_key' => null]); // never call real push services
        $this->province = Province::create(['name' => 'Kep']);
    }

    private function user(string $role): User
    {
        $u = User::factory()->create();
        $u->assignRole(Role::findOrCreate($role, 'web'));

        return $u;
    }

    private function shop(User $owner): Business
    {
        $d = District::create(['name' => 'Kep', 'province_id' => $this->province->id]);

        return Business::create(['name' => 'Kep Tires', 'created_by' => $owner->id, 'province_id' => $this->province->id, 'district_id' => $d->id, 'is_vierify' => false, 'status' => true]);
    }

    public function test_owner_listing_shop_rings_every_admin_bell(): void
    {
        $admins = [$this->user('admin'), $this->user('admin')];
        $owner = $this->user('business');

        $this->actingAs($owner);
        $shop = $this->shop($owner);

        foreach ($admins as $a) {
            $n = $a->notifications()->sole();
            $this->assertSame('shop_submitted', $n->data['kind']);
            $this->assertSame('/admin/businesses/'.$shop->id, $n->data['url']);
            $this->assertStringContainsString('Kep Tires', $n->data['body']['km']);
        }
        $this->assertSame(0, $owner->notifications()->count());
    }

    public function test_owner_bell_on_verify_and_reject(): void
    {
        $admin = $this->user('admin');
        $owner = $this->user('business');
        $shop = $this->shop($owner);

        $this->actingAs($admin)->patch(route('businesses.verify', $shop->id));
        $this->actingAs($admin)->patch(route('businesses.reject', $shop->id));

        $this->assertEqualsCanonicalizing(['shop_verified', 'shop_rejected'], $owner->notifications()->get()->pluck('data.kind')->all());
    }

    public function test_new_review_rings_owner_but_not_for_own_review(): void
    {
        $owner = $this->user('business');
        $shop = $this->shop($owner);
        $customer = $this->user('user');

        Review::create(['business_id' => $shop->id, 'user_id' => $customer->id, 'rate' => 5, 'comment' => 'Fast and friendly']);
        Review::create(['business_id' => $shop->id, 'user_id' => $owner->id, 'rate' => 5]);

        $n = $owner->notifications()->sole();
        $this->assertSame('review_posted', $n->data['kind']);
        $this->assertStringContainsString('Fast and friendly', $n->data['body']['en']);
    }

    public function test_bell_endpoints_list_and_mark_read(): void
    {
        $admin = $this->user('admin');
        $owner = $this->user('business');
        $this->actingAs($owner);
        $this->shop($owner);

        $this->actingAs($admin)->get('/about')->assertInertia(fn ($p) => $p->where('unreadNotifications', 1));
        $list = $this->getJson('/notifications')->assertOk()->assertJsonPath('unread', 1)->json('items');
        $this->postJson('/notifications/'.$list[0]['id'].'/read')->assertJsonPath('unread', 0);
        $this->getJson('/notifications')->assertJsonPath('items.0.read', true);

        // Someone else's alert cannot be touched.
        $this->actingAs($owner)->postJson('/notifications/'.$list[0]['id'].'/read')->assertNotFound();
        $this->getJson('/notifications')->assertJsonPath('unread', 0);
        auth()->logout();
        $this->getJson('/notifications')->assertUnauthorized();
    }

    public function test_device_subscribe_unsubscribe_and_language(): void
    {
        $u = $this->user('business');
        $endpoint = 'https://fcm.googleapis.com/fcm/send/abc123';
        $body = ['endpoint' => $endpoint, 'keys' => ['p256dh' => 'BPk', 'auth' => 'au'], 'contentEncoding' => 'aes128gcm'];

        $this->actingAs($u)->postJson('/push-subscriptions', $body)->assertJsonPath('devices', 1);
        $this->postJson('/push-subscriptions', $body)->assertJsonPath('devices', 1); // same device, no duplicate
        $this->postJson('/push-subscriptions', ['endpoint' => 'http://insecure.test/x'] + $body)->assertUnprocessable();

        // Device moves to whoever signs in on it last.
        $other = $this->user('admin');
        $this->actingAs($other)->postJson('/push-subscriptions', $body);
        $this->assertSame($other->id, PushSubscription::sole()->user_id);

        $this->deleteJson('/push-subscriptions', ['endpoint' => $endpoint])->assertOk();
        $this->assertSame(0, PushSubscription::count());

        $this->get('/language/km');
        $this->assertSame('km', $other->fresh()->locale);
    }

    public function test_push_payload_uses_recipient_language_and_channel_is_safe_without_keys(): void
    {
        $owner = $this->user('business');
        $shop = $this->shop($owner);
        $admin = $this->user('admin');
        $admin->forceFill(['locale' => 'km'])->save();
        PushSubscription::create(['user_id' => $admin->id, 'endpoint' => 'https://push.test/1', 'endpoint_hash' => PushSubscription::hashEndpoint('https://push.test/1'), 'public_key' => 'x', 'auth_token' => 'y']);

        $alert = new NewShopSubmitted($shop);
        $this->assertSame('មានហាងថ្មីត្រូវពិនិត្យ', $alert->pushPayload($admin)['title']);
        $this->assertContains(WebPushChannel::class, $alert->via($admin));

        (new WebPushChannel)->send($admin, $alert); // no keys configured: silently skipped
        $this->assertSame(1, PushSubscription::count());
    }
}
