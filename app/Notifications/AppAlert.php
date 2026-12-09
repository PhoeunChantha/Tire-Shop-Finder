<?php

namespace App\Notifications;

use App\Notifications\Channels\WebPushChannel;
use Illuminate\Notifications\Notification;

/**
 * One alert, three deliveries: the bell in the app (database), a push to the user's
 * phone/computer, and email. Text is stored in both languages; push and email use the
 * recipient's last-used language (users.locale).
 */
abstract class AppAlert extends Notification
{
    /** @return array{kind: string, title: array{en: string, km: string}, body: array{en: string, km: string}, url: string} */
    abstract public function alert(): array;

    public function via(object $notifiable): array
    {
        // Mail last: an SMTP error must not cancel the bell or the push.
        return array_merge(['database', WebPushChannel::class], $this->wantsMail() ? ['mail'] : []);
    }

    protected function wantsMail(): bool
    {
        return method_exists($this, 'toMail');
    }

    public function toArray(object $notifiable): array
    {
        return $this->alert();
    }

    public function pushPayload(object $notifiable): array
    {
        $a = $this->alert();
        $lang = ($notifiable->locale ?? null) === 'km' ? 'km' : 'en';

        return [
            'title' => $a['title'][$lang],
            'body' => $a['body'][$lang],
            'url' => $a['url'],
            'tag' => $a['kind'].'-'.($this->id ?? uniqid()),
        ];
    }
}
