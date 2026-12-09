<?php

namespace App\Notifications;

use App\Models\Business;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** To the owner: their shop was verified (now public) or taken off the site. */
class ShopStatusChanged extends Notification
{
    public function __construct(public Business $business, public bool $verified) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $b = $this->business;

        if ($this->verified) {
            return (new MailMessage)
                ->subject("Your shop is live: {$b->name}")
                ->greeting('Good news!')
                ->line("**{$b->name}** has been verified and is now visible to customers on ".config('app.name').'.')
                ->line('Keep your opening hours, photos and services up to date so customers can find you.')
                ->action('View your shop', url('/tire-shops/'.$b->slug));
        }

        return (new MailMessage)
            ->subject("Your shop needs changes: {$b->name}")
            ->greeting('Your shop is not public right now')
            ->line("**{$b->name}** was not approved or was taken off the public site.")
            ->line('Please check that the name, location and photos are correct, then contact us if you have questions.')
            ->action('Edit your shop', url('/businesses/'.$b->slug.'/edit'));
    }
}
