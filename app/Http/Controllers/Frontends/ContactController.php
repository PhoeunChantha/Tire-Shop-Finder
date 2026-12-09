<?php

namespace App\Http\Controllers\Frontends;

use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\ContactRequest;
use App\Models\BusinessSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class ContactController extends Controller
{
    public function store(ContactRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $recipient = BusinessSetting::valueOf('contact_email', config('mail.from.address'));

        try {
            // Plain-text body: user input is never rendered as HTML.
            Mail::raw(
                "From: {$data['name']} <{$data['email']}>\nSubject: {$data['subject']}\n\n{$data['message']}",
                fn ($mail) => $mail->to($recipient)
                    ->replyTo($data['email'], $data['name'])
                    ->subject('[Contact] ' . $data['subject'])
            );
        } catch (\Throwable $e) {
            Log::error('Contact form mail failed', ['error' => $e->getMessage()]);

            return back()->with('error', __('Message could not be sent. Please try again later.'));
        }

        return back()->with('success', __('Message sent. We will get back to you soon.'));
    }
}
