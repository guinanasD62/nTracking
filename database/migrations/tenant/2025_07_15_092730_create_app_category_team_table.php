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
            $table->bigIncrements('id');
            $table->integer('app_category_id')->index('app_category_team_app_category_id_foreign');
            $table->unsignedInteger('team_id')->index('app_category_team_team_id_foreign');
            $table->tinyInteger('is_productive')->default(0);
            $table->timestamps();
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
