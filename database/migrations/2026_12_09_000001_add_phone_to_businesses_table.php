<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Shop's own phone (the public Call button used the owner account's phone, usually empty). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('businesses', function (Blueprint $table) {
            $table->string('phone', 30)->nullable()->after('descriptions');
        });

        // Keep today's call buttons: copy the owner's phone where one exists.
        DB::table('businesses')->whereNull('phone')->orderBy('id')->get(['id', 'created_by'])->each(function ($b) {
            $phone = DB::table('users')->where('id', $b->created_by)->value('phone');
            if (filled($phone)) {
                DB::table('businesses')->where('id', $b->id)->update(['phone' => $phone]);
            }
        });
    }

    public function down(): void
    {
        Schema::table('businesses', function (Blueprint $table) {
            $table->dropColumn('phone');
        });
    }
};
