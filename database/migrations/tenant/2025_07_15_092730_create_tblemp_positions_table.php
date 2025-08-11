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
        Schema::create('tblemp_positions', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->string('position');
            $table->text('description')->nullable();
            $table->string('department')->nullable();
            $table->integer('manager_id')->nullable();
            $table->integer('team_id');
            $table->boolean('active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tblemp_positions');
    }
};
