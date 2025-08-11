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
        Schema::create('export_history', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->string('type');
            $table->integer('userid');
            $table->integer('employee_id')->nullable();
            $table->string('filename', 45)->nullable();
            $table->date('start_date');
            $table->date('end_date');
            $table->enum('status', ['pending', 'started', 'completed', 'failed', 'cancelled'])->default('pending');
            $table->timestamps();
            $table->string('employees')->nullable();
            $table->integer('item_count')->default(0);
            $table->string('team_name')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('export_history');
    }
};
