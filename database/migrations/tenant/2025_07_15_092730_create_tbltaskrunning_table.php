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
        Schema::create('tbltaskrunning', function (Blueprint $table) {
            $table->integer('id', true);
            $table->integer('userid')->index('idxtask');
            $table->string('taskid', 1000);
            $table->string('description', 1000);
            $table->integer('category_id')->nullable();
            $table->date('date')->index('tbltaskrunninguserid');
            $table->integer('duration')->nullable();
            $table->string('status', 1000)->nullable()->default('Closed');
            $table->string('platform', 100)->nullable()->default('desktop');
            $table->string('type', 1000)->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->timestamp('created_at')->nullable();
            $table->integer('tmp_table_id')->nullable();
            $table->time('time')->nullable()->index('idxtask2');
            $table->time('end_time')->nullable();

            $table->index(['userid', 'date', 'time'], 'idx_running_apps_userid_date_time');
            $table->index(['userid'], 'userid');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbltaskrunning');
    }
};
