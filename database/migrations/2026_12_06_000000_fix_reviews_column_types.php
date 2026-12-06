<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * reviews.rate and reviews.user_id were created as strings. MySQL tolerates that,
 * but Postgres (Neon) cannot AVG() text or compare text to bigint, so convert them.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE reviews ALTER COLUMN rate TYPE smallint USING NULLIF(rate, '')::smallint");
            DB::statement("ALTER TABLE reviews ALTER COLUMN user_id TYPE bigint USING NULLIF(user_id, '')::bigint");
        } else {
            Schema::table('reviews', function (Blueprint $table) {
                $table->unsignedTinyInteger('rate')->nullable()->change();
                $table->unsignedBigInteger('user_id')->nullable()->change();
            });
        }

        Schema::table('reviews', function (Blueprint $table) {
            $table->index(['business_id', 'created_at']);
            $table->index('user_id');
        });

        Schema::table('businesses', function (Blueprint $table) {
            $table->index(['status', 'is_vierify']);
            $table->index('district_id');
        });
    }

    public function down(): void
    {
        Schema::table('businesses', function (Blueprint $table) {
            $table->dropIndex(['status', 'is_vierify']);
            $table->dropIndex(['district_id']);
        });

        Schema::table('reviews', function (Blueprint $table) {
            $table->dropIndex(['business_id', 'created_at']);
            $table->dropIndex(['user_id']);
        });

        Schema::table('reviews', function (Blueprint $table) {
            $table->string('rate')->nullable()->change();
            $table->string('user_id')->nullable()->change();
        });
    }
};
