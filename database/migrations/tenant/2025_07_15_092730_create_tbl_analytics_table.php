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
        Schema::create('tbl_analytics', function (Blueprint $table) {
            $table->integer('id', true);
            $table->date('date');
            $table->integer('teamid');
            $table->integer('userid')->nullable();
            $table->integer('total_emp')->nullable();
            $table->integer('present_emp')->nullable();
            $table->integer('absent_emp')->nullable();
            $table->integer('late_emp')->nullable();
            $table->integer('early_leavers_emp')->nullable();
            $table->time('ave_timein')->nullable();
            $table->time('ave_timeout')->nullable();
            $table->integer('ave_work_hrs')->nullable();
            $table->time('early_login')->nullable();
            $table->time('latest_logout')->nullable();
            $table->float('punc_rate')->nullable();
            $table->float('late_arival_rate')->nullable();
            $table->float('early_leavers_rate')->nullable();
            $table->integer('trend_mon_pre_rate')->nullable();
            $table->integer('trend_tue_pre_rate')->nullable();
            $table->integer('trend_wed_pre_rate')->nullable();
            $table->integer('trend_thu_pre_rate')->nullable();
            $table->integer('trend_fri_pre_rate')->nullable();
            $table->integer('trend_sat_pre_rate')->nullable();
            $table->integer('trend_sun_pre_rate')->nullable();
            $table->integer('trend_mon_lat_rate')->nullable();
            $table->integer('trend_tue_lat_rate')->nullable();
            $table->integer('trend_wed_lat_rate')->nullable();
            $table->integer('trend_thu_lat_rate')->nullable();
            $table->integer('trend_fri_late_rate')->nullable();
            $table->integer('trend_sat_late_rate')->nullable();
            $table->integer('trend_sun_late_rate')->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->timestamp('created_at')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_analytics');
    }
};
