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
        Schema::table('app_category_team', function (Blueprint $table) {
            $table->foreign(['app_category_id'])->references(['id'])->on('tblapp_categories')->onUpdate('no action')->onDelete('cascade');
            $table->foreign(['team_id'])->references(['id'])->on('teams')->onUpdate('no action')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('app_category_team', function (Blueprint $table) {
            $table->dropForeign('app_category_team_app_category_id_foreign');
            $table->dropForeign('app_category_team_team_id_foreign');
        });
    }
};
