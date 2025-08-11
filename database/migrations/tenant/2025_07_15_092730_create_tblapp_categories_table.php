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
        Schema::create('tblapp_categories', function (Blueprint $table) {
            $table->integer('id', true);
            $table->string('name', 1000);
            $table->string('description', 1000);
            $table->string('is_productive', 1000);
            $table->string('header_name', 1000)->nullable();
            $table->string('icon')->nullable();
            $table->string('abbreviation')->nullable();
            $table->integer('priority_id')->default(2);
            $table->string('update_status', 45)->nullable();
            $table->string('reason', 45)->nullable();
            $table->integer('edited_by')->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->timestamp('created_at')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tblapp_categories');
    }
};
