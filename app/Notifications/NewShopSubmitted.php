<?php

namespace App\Notifications;

use App\Models\Business;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** To admins: an owner listed a shop that needs review. */
class NewShopSubmitted extends Notification
{
    public function __construct(public Business $business) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $b = $this->business;
        $place = collect([$b->district?->name, $b->province?->name])->filter()->implode(', ');

        return (new MailMessage)
            ->subject("New shop to review: {$b->name}")
            ->greeting('New shop waiting for review')
            ->line("**{$b->name}**".($place ? " in {$place}" : '').' was listed by '.($b->owner?->name ?? 'a user').'.')
            ->line('It stays hidden from the public site until you verify it.')
            ->action('Review shop', url('/admin/businesses/'.$b->id));
    }
}
