<?php

namespace App\Notifications;

use App\Models\Business;
use App\Models\Review;

/** To the owner: a customer reviewed their shop. Bell + push only (no email). */
class NewReviewPosted extends AppAlert
{
    public function __construct(public Business $business, public Review $review) {}

    public function alert(): array
    {
        $stars = str_repeat('★', max(1, min(5, (int) $this->review->rate)));
        $comment = trim((string) $this->review->comment);
        $snippet = $comment !== '' ? ' “'.mb_strimwidth($comment, 0, 80, '…').'”' : '';

        return [
            'kind' => 'review_posted',
            'title' => ['en' => "New review {$stars}", 'km' => "មតិយោបល់ថ្មី {$stars}"],
            'body' => [
                'en' => "Someone reviewed {$this->business->name}.{$snippet}",
                'km' => "មានអ្នកផ្តល់មតិលើ {$this->business->name}។{$snippet}",
            ],
            'url' => '/tire-shops/'.$this->business->slug.'#reviews',
        ];
    }
}
