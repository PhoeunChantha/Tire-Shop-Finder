<?php

namespace App\Notifications;

use App\Models\Business;
use Illuminate\Notifications\Messages\MailMessage;

/** To the owner: their shop was verified (now public) or taken off the site. */
class ShopStatusChanged extends AppAlert
{
    public function __construct(public Business $business, public bool $verified) {}

    public function alert(): array
    {
        $b = $this->business;

        return $this->verified ? [
            'kind' => 'shop_verified',
            'title' => ['en' => 'Your shop is live ✓', 'km' => 'ហាងរបស់អ្នកបានផ្ទៀងផ្ទាត់ ✓'],
            'body' => [
                'en' => "{$b->name} was verified and customers can now find it.",
                'km' => "{$b->name} ត្រូវបានផ្ទៀងផ្ទាត់ ហើយអតិថិជនអាចស្វែងរកឃើញហើយ។",
            ],
            'url' => '/user-dashboard',
        ] : [
            'kind' => 'shop_rejected',
            'title' => ['en' => 'Your shop needs changes', 'km' => 'ហាងរបស់អ្នកត្រូវការកែប្រែ'],
            'body' => [
                'en' => "{$b->name} is not public right now. Please check its details.",
                'km' => "{$b->name} មិនទាន់បង្ហាញជាសាធារណៈទេ។ សូមពិនិត្យព័ត៌មានឡើងវិញ។",
            ],
            'url' => '/businesses/'.$b->slug.'/edit',
        ];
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
