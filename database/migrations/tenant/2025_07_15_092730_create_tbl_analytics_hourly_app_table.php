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
            $table->bigIncrements('id');
            $table->date('date');
            $table->integer('teamid');
            $table->integer('userid')->nullable();
            $table->integer('numhour');
            $table->integer('appid1')->nullable();
            $table->integer('hrs1')->nullable();
            $table->float('percent1')->nullable();
            $table->integer('appid2')->nullable();
            $table->integer('hrs2')->nullable();
            $table->float('percent2')->nullable();
            $table->integer('appid3')->nullable();
            $table->integer('hrs3')->nullable();
            $table->float('percent3')->nullable();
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
