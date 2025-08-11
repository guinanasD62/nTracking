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
        Schema::create('app_category_team', function (Blueprint $table) {
            $table->id(); // Primary key
            $table->integer('app_category_id'); // Match tblapp_categories.id (signed INT)
            $table->unsignedInteger('team_id'); // Match teams.id (unsigned INT)
            $table->tinyInteger('is_productive')->default(0); // Productivity status
            $table->timestamps();
    
            // Foreign key constraints
            $table->foreign('app_category_id')->references('id')->on('ntdbtracking.tblapp_categories')->onDelete('cascade');
            $table->foreign('team_id')->references('id')->on('ntdbtracking.teams')->onDelete('cascade');
        });
    }
    

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('app_category_team');
    }
};
