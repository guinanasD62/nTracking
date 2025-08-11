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
        Schema::create('tblappupdatorversion', function (Blueprint $table) {
            $table->integer('id', true);
            $table->string('version_name', 45)->nullable();
            $table->string('description', 1000)->nullable();
            $table->date('date')->nullable();
            $table->string('type', 45)->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tblappupdatorversion');
    }
};
