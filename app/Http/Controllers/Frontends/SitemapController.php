<?php

namespace App\Http\Controllers\Frontends;

use App\Http\Controllers\Controller;
use App\Models\Business;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;

/** /sitemap.xml: static pages + every published shop. Cached 1 hour. */
class SitemapController extends Controller
{
    public function __invoke(): Response
    {
        $xml = Cache::remember('sitemap.xml', now()->addHour(), function () {
            $urls = collect([
                ['loc' => url('/'), 'priority' => '1.0', 'changefreq' => 'daily'],
                ['loc' => url('/tire-shops'), 'priority' => '0.9', 'changefreq' => 'daily'],
                ['loc' => url('/about'), 'priority' => '0.4', 'changefreq' => 'monthly'],
                ['loc' => url('/contact'), 'priority' => '0.4', 'changefreq' => 'monthly'],
            ]);

            Business::published()->whereNotNull('slug')->orderBy('id')->get(['slug', 'updated_at'])
                ->each(fn (Business $b) => $urls->push([
                    'loc' => url('/tire-shops/'.$b->slug),
                    'lastmod' => $b->updated_at?->toAtomString(),
                    'priority' => '0.8',
                    'changefreq' => 'weekly',
                ]));

            $body = $urls->map(function (array $u) {
                $tags = '<loc>'.e($u['loc']).'</loc>';
                $tags .= isset($u['lastmod']) ? '<lastmod>'.$u['lastmod'].'</lastmod>' : '';

                return "<url>{$tags}<changefreq>{$u['changefreq']}</changefreq><priority>{$u['priority']}</priority></url>";
            })->implode("\n");

            return '<?xml version="1.0" encoding="UTF-8"?>'."\n"
                .'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n{$body}\n</urlset>";
        });

        return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }
}
