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
        Schema::create('tmp_taskrunning', function (Blueprint $table) {
            $table->integer('id', true);
            $table->integer('userid');
            $table->string('taskid', 1000);
            $table->string('description', 1000);
            $table->date('date');
            $table->time('time');
            $table->string('status', 1000)->nullable()->default('Closed');
            $table->integer('category_id')->nullable();
            $table->time('end_time')->nullable();
            $table->enum('platform', ['desktop', 'vdi'])->nullable()->default('desktop');
            $table->string('type', 1000)->nullable()->default('actual');
            $table->timestamps();

            $table->index(['userid', 'date', 'time'], 'idx_temp_taskrunning_userid_date_time');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tmp_taskrunning');
    }
};
