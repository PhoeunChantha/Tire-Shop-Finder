<?php

namespace App\Notifications;

use App\Models\Business;
use Illuminate\Notifications\Messages\MailMessage;

/** To admins: an owner listed a shop that needs review. */
class NewShopSubmitted extends AppAlert
{
    public function __construct(public Business $business) {}

    public function alert(): array
    {
        $b = $this->business;
        $en = collect([$b->district?->name, $b->province?->name])->filter()->implode(', ');
        $km = collect([$b->district?->khmer_name ?: $b->district?->name, $b->province?->khmer_name ?: $b->province?->name])->filter()->implode(', ');

        return [
            'kind' => 'shop_submitted',
            'title' => ['en' => 'New shop to review', 'km' => 'មានហាងថ្មីត្រូវពិនិត្យ'],
            'body' => [
                'en' => $b->name.($en ? " · {$en}" : '').' is waiting for your approval.',
                'km' => $b->name.($km ? " · {$km}" : '').' កំពុងរង់ចាំការអនុម័តរបស់អ្នក។',
            ],
            'url' => '/admin/businesses/'.$b->id,
        ];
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
