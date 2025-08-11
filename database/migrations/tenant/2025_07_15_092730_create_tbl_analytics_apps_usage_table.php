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
        Schema::create('tbl_analytics_apps_usage', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->date('date');
            $table->integer('teamid');
            $table->integer('userid')->nullable();
            $table->integer('appid1');
            $table->integer('hrs1');
            $table->float('percent1');
            $table->integer('appid2');
            $table->integer('hrs2');
            $table->float('percent2');
            $table->integer('appid3');
            $table->integer('hrs3');
            $table->float('percent3');
            $table->integer('appid4');
            $table->integer('hrs4');
            $table->float('percent4');
            $table->integer('appid5');
            $table->integer('hrs5');
            $table->float('percent5');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_analytics_apps_usage');
    }
};
