<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('tblbreak_logs', function (Blueprint $table) {
            $table->foreign(['track_id'], 'track_id')->references(['id'])->on('tbltrackrecords')->onUpdate('no action')->onDelete('no action');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tblbreak_logs', function (Blueprint $table) {
            $table->dropForeign('track_id');
        });
    }
};
