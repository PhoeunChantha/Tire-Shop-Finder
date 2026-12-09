<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Service prices in US dollars or Cambodian riel; riel amounts need more digits. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->decimal('price', 14, 2)->nullable()->change();
            $table->string('currency', 3)->default('USD')->after('price');
        });
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->dropColumn('currency');
            $table->decimal('price', 8, 2)->nullable()->change();
        });
    }
};
