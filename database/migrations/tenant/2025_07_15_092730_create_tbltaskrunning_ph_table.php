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
        Schema::create('tbltaskrunning_ph', function (Blueprint $table) {
            $table->integer('id', true);
            $table->integer('userid')->index('userid');
            $table->string('taskid', 1000);
            $table->string('description', 1000);
            $table->date('date');
            $table->time('time');
            $table->string('status', 1000);
            $table->integer('category_id')->nullable();
            $table->time('end_time')->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->timestamp('created_at')->nullable();
            $table->enum('platform', ['desktop', 'vdi'])->nullable()->default('desktop');
            $table->enum('type', ['actual', 'offline'])->nullable()->default('actual');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbltaskrunning_ph');
    }
};
