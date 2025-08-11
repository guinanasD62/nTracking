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
        Schema::create('tblbreak_logs', function (Blueprint $table) {
            $table->integer('id', true)->unique('id_unique');
            $table->integer('track_id')->index('track_id_idx');
            $table->time('break_in')->nullable();
            $table->time('break_out')->nullable();
            $table->text('notes')->nullable();

            $table->primary(['id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tblbreak_logs');
    }
};
