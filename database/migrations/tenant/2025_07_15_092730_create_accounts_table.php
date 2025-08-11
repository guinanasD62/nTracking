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
        Schema::create('accounts', function (Blueprint $table) {
            $table->integer('id', true);
            $table->string('employee_id', 45)->nullable();
            $table->longText('user_image')->nullable();
            $table->string('first_name', 45);
            $table->string('last_name', 45);
            $table->integer('position_id')->nullable();
            $table->integer('team_id')->nullable();
            $table->string('position', 45);
            $table->string('username', 45);
            $table->string('email', 45);
            $table->string('password')->nullable();
            $table->rememberToken();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('type', 45);
            $table->string('status', 45);
            $table->string('department', 45);
            $table->string('phone_no', 45)->nullable();
            $table->integer('incremented')->default(0);
            $table->string('active_status', 45)->default('Offline');
            $table->timestamp('created_at')->nullable()->useCurrent();
            $table->timestamp('updated_at')->nullable()->useCurrent();
            $table->enum('site', ['Dumaguete', 'Chennai'])->nullable()->default('Dumaguete');
            $table->longText('user_image64')->nullable();
            $table->string('version', 45)->nullable();
            $table->string('updator_version', 45)->nullable();
            $table->tinyInteger('scbool')->nullable()->default(0);
            $table->integer('scinterval')->nullable()->default(1800);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('accounts');
    }
};
