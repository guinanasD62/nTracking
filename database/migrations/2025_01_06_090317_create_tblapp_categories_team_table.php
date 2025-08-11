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
        Schema::create('tblapp_categories_team', function (Blueprint $table) {
            $table->id(); // Primary key
            $table->string('name')->nullable();
            $table->string('description')->nullable();
            $table->boolean('is_productive')->default(0);
            $table->string('header_name')->nullable();
            $table->string('icon')->nullable();
            $table->string('abbreviation')->nullable();
            $table->unsignedInteger('priority_id');
            $table->string('update_status')->nullable();
            $table->string('reason')->nullable();
            $table->unsignedInteger('edited_by')->nullable();
            $table->unsignedInteger('team_id'); // team 
            $table->timestamps();

            // Foreign key constraint for team_id
            $table->foreign('team_id')->references('id')->on('teams')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tblapp_categories_team');
    }
};