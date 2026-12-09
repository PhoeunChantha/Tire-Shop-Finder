<?php

namespace App\Notifications\Channels;

use App\Models\PushSubscription;
use App\Notifications\AppAlert;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Log;
use Minishlink\WebPush\Subscription;
use Minishlink\WebPush\WebPush;

/**
 * Sends an AppAlert to every device the user turned alerts on for (phone, laptop…).
 * Never throws: a dead device must not stop the email or the bell. Expired devices are removed.
 */
class WebPushChannel
{
    public function send(object $notifiable, Notification $notification): void
    {
        if (! $notification instanceof AppAlert || ! method_exists($notifiable, 'pushSubscriptions')) {
            return;
        }

        $devices = $notifiable->pushSubscriptions()->get();
        $public = config('services.webpush.public_key');
        $private = config('services.webpush.private_key');
        if ($devices->isEmpty() || ! $public || ! $private) {
            return;
        }

        try {
            $push = new WebPush(['VAPID' => [
                'subject' => config('services.webpush.subject') ?: config('app.url'),
                'publicKey' => $public,
                'privateKey' => $private,
            ]], ['TTL' => 86400, 'urgency' => 'high']);

            $payload = json_encode($notification->pushPayload($notifiable), JSON_UNESCAPED_UNICODE);

            foreach ($devices as $device) {
                $push->queueNotification(Subscription::create([
                    'endpoint' => $device->endpoint,
                    'publicKey' => $device->public_key,
                    'authToken' => $device->auth_token,
                    'contentEncoding' => $device->content_encoding,
                ]), $payload);
            }

            foreach ($push->flush() as $report) {
                if ($report->isSubscriptionExpired()) {
                    PushSubscription::where('endpoint_hash', PushSubscription::hashEndpoint($report->getEndpoint()))->delete();
                } elseif (! $report->isSuccess()) {
                    Log::warning('Web push failed: '.$report->getReason());
                }
            }
        } catch (\Throwable $e) {
            Log::warning('Web push error: '.$e->getMessage());
        }
    }
}
