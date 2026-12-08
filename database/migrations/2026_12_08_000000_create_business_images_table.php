<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('business_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('business_id')->constrained('businesses')->cascadeOnDelete();
            $table->string('path');
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['business_id', 'sort_order']);
        });

        // Existing single photo becomes the first gallery image (the cover).
        $now = now();
        DB::table('businesses')->whereNotNull('image')->where('image', '<>', '')
            ->orderBy('id')
            ->get(['id', 'image'])
            ->each(fn ($b) => DB::table('business_images')->insert([
                'business_id' => $b->id,
                'path' => $b->image,
                'sort_order' => 0,
                'created_at' => $now,
                'updated_at' => $now,
            ]));
    }

    public function down(): void
    {
        Schema::dropIfExists('business_images');
    }
};
