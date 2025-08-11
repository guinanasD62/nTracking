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
        Schema::create('tbl_analytics_hourly_app', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->integer('teamid');
            $table->integer('userid');
            $table->integer('numhour');
            $table->integer('appid1');
            $table->integer('hrs1');
            $table->float('percent1', 3, 2);
            $table->integer('appid2');
            $table->integer('hrs2');
            $table->float('percent2', 3, 2);
            $table->integer('appid3');
            $table->integer('hrs3');
            $table->float('percent3', 3, 2);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_analytics_hourly_app');
    }
};
