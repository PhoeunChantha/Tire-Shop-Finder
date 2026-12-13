<?php

namespace App\Console\Commands;

use App\Models\ActivityLog;
use App\Models\Business;
use App\Models\Service;
use App\Services\ReverseGeocoder;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/**
 * Adds researched shops from a JSON file as PENDING: no owner, not public until an admin verifies them.
 * Re-running skips shops already imported (matched on source_url, Trash included).
 */
class ImportShops extends Command
{
    protected $signature = 'shops:import {file=database/data/cambodia-tire-shops.json} {--dry-run : Show what would be added}';

    protected $description = 'Import researched tire shops as pending listings';

    public function handle(ReverseGeocoder $geocoder): int
    {
        $shops = json_decode((string) file_get_contents(base_path($this->argument('file'))), true, flags: JSON_THROW_ON_ERROR);
        $known = Business::withTrashed()->whereNotNull('source_url')->pluck('source_url')->flip();
        $added = 0;

        DB::transaction(function () use ($shops, $known, $geocoder, &$added) {
            foreach ($shops as $s) {
                if ($known->has($s['source_url'])) {
                    $this->line("skip  {$s['name']['en']}");

                    continue;
                }
                $place = $geocoder->match($s['address']);
                $this->line("add   {$s['name']['en']} | ".($place['location_name'] ?? 'NO LOCATION'));
                $added++;
                if ($this->option('dry-run')) {
                    continue;
                }

                // No model events: admins must not get one "new shop" alert per row.
                Business::withoutEvents(function () use ($s, $place) {
                    $business = new Business([
                        'name' => json_encode($s['name'], JSON_UNESCAPED_UNICODE),
                        'descriptions' => json_encode($s['descriptions'], JSON_UNESCAPED_UNICODE),
                        'slug' => $s['slug'],
                        'phone' => $s['phone'],
                        'latitude' => $s['latitude'],
                        'longitude' => $s['longitude'],
                        'opening_time' => $s['hours'][0] ?? null,
                        'closing_time' => $s['hours'][1] ?? null,
                        'status' => true,
                        'is_vierify' => false,
                        ...collect($place)->except('location_name')->all(),
                    ]);
                    $business->forceFill(['source_url' => $s['source_url']])->save();

                    foreach ($s['services'] as $name) {
                        Service::create([
                            'bussiness_id' => $business->id,
                            'name' => json_encode($name, JSON_UNESCAPED_UNICODE),
                            'status' => true,
                        ]);
                    }
                });
            }
        });

        if ($added && ! $this->option('dry-run')) {
            ActivityLog::record('shop.created', null, "Imported {$added} shops (pending)");
        }
        $this->info(($this->option('dry-run') ? 'Would add ' : 'Added ').$added);

        return self::SUCCESS;
    }
}
