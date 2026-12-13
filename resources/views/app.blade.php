@php
    // Dark mode only for the admin panel and account settings; public + auth pages are light-only.
    $component = $page['component'] ?? '';
    $lightOnly = ! str_starts_with($component, 'admin/') && ! str_starts_with($component, 'frontend/settings/');
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ! $lightOnly && ($appearance ?? 'system') == 'dark']) @if($lightOnly) data-light-only @endif>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Inline script to detect system dark mode preference and apply it immediately --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "system" }}';

                if (appearance === 'system' && !document.documentElement.hasAttribute('data-light-only')) {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: oklch(0.985 0.004 85);
            }

            html.dark {
                background-color: oklch(0.145 0 0);
            }
        </style>

        @php
            $businessSettings = \App\Models\BusinessSetting::allCached();
            $metaTitle = ($businessSettings['meta_title'] ?? null) ?: config('app.name', 'Laravel');
            $metaDescription = $businessSettings['meta_description'] ?? null;
            $metaKeywords = $businessSettings['meta_keywords'] ?? null;
            // Share picture: the admin upload (SEO settings), else the built-in 1200x630 card.
            $seoImage = $businessSettings['seo_image'] ?? null;
            $shareImageUrl = $seoImage ? \App\Helpers\ImageManager::url($seoImage, 'seo') : asset('images/share-card.jpg');
            // Admin-uploaded favicon (Business settings → Branding); static icons are the fallback.
            $favIcon = $businessSettings['system_fav_icon'] ?? null;
            $favIconUrl = $favIcon ? \App\Helpers\ImageManager::url($favIcon, 'business-settings') : null;
            $favIconType = match (strtolower(pathinfo((string) $favIcon, PATHINFO_EXTENSION))) {
                'svg' => 'image/svg+xml', 'ico' => 'image/x-icon', 'webp' => 'image/webp', 'jpg', 'jpeg' => 'image/jpeg', default => 'image/png',
            };
            $googleAnalyticsId = $businessSettings['google_analytics_id'] ?? null;
            $facebookPixelId = $businessSettings['facebook_pixel_id'] ?? null;
            $googleSiteVerification = $businessSettings['google_site_verification'] ?? null;
        @endphp

        <title inertia></title>

        {{-- SEO Meta Tags --}}
        @if($metaDescription)
            <meta name="description" content="{{ $metaDescription }}">
        @endif
        
        @if($metaKeywords)
            <meta name="keywords" content="{{ $metaKeywords }}">
        @endif

        @if($googleSiteVerification)
            <meta name="google-site-verification" content="{{ $googleSiteVerification }}">
        @endif

        {{-- Open Graph Meta Tags --}}
        <meta property="og:title" content="{{ $metaTitle }}">
        @if($metaDescription)
            <meta property="og:description" content="{{ $metaDescription }}">
        @endif
        <meta property="og:type" content="website">
        <meta property="og:url" content="{{ request()->url() }}">
        <meta property="og:site_name" content="{{ config('app.name', 'Laravel') }}">
        <meta property="og:image" content="{{ $shareImageUrl }}">
        <meta property="og:image:alt" content="{{ config('app.name', 'Laravel') }}">
        @unless($seoImage)
            {{-- Only the built-in card has a known size; a wrong size can make apps drop the picture. --}}
            <meta property="og:image:type" content="image/jpeg">
            <meta property="og:image:width" content="1200">
            <meta property="og:image:height" content="630">
        @endunless
        
        {{-- Twitter Card Meta Tags --}}
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="{{ $metaTitle }}">
        @if($metaDescription)
            <meta name="twitter:description" content="{{ $metaDescription }}">
        @endif
        <meta name="twitter:image" content="{{ $shareImageUrl }}">

        @if($favIconUrl)
            {{-- Uploaded favicon wins; a single icon link so Chrome cannot pick the static one. --}}
            <link rel="icon" href="{{ $favIconUrl }}" type="{{ $favIconType }}">
            <link rel="apple-touch-icon" href="{{ $favIconUrl }}">
        @else
            {{-- Static brand icons (public/). --}}
            <link rel="icon" href="/favicon.ico" sizes="48x48">
            <link rel="icon" href="/favicon.svg" type="image/svg+xml">
            <link rel="apple-touch-icon" href="/apple-touch-icon.png">
        @endif

        {{-- Installable app (needed for push alerts on iPhone: Add to Home Screen). --}}
        <link rel="manifest" href="/manifest.webmanifest">
        <meta name="theme-color" content="#16181d">

        <link rel="preconnect" href="https://fonts.bunny.net" crossorigin>
        <link href="https://fonts.bunny.net/css?family=barlow:400,500,600,700|barlow-condensed:600,700|kantumruy-pro:400,500,600,700&display=swap" rel="stylesheet" />

        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @inertiaHead
        {{-- Google Analytics --}}
        @if($googleAnalyticsId)
            <!-- Google Analytics -->
            <script async src="https://www.googletagmanager.com/gtag/js?id={{ $googleAnalyticsId }}"></script>
            <script>
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '{{ $googleAnalyticsId }}');
            </script>
        @endif

        {{-- Facebook Pixel --}}
        @if($facebookPixelId)
            <!-- Facebook Pixel Code -->
            <script>
                !function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '{{ $facebookPixelId }}');
                fbq('track', 'PageView');
            </script>
            <noscript>
                <img height="1" width="1" style="display:none"
                     src="https://www.facebook.com/tr?id={{ $facebookPixelId }}&ev=PageView&noscript=1"/>
            </noscript>
        @endif
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
