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
        Schema::create('tbltrackrecords', function (Blueprint $table) {
            $table->integer('id', true);
            $table->string('userid', 50);
            $table->time('timein');
            $table->date('datein');
            $table->time('timebreakin')->nullable();
            $table->date('datebreakin')->nullable();
            $table->time('timebreakout')->nullable();
            $table->date('datebreakout')->nullable();
            $table->time('timeout')->nullable();
            $table->date('dateout')->nullable();
            $table->timestamp('updated_at')->nullable();
            $table->timestamp('created_at')->nullable();

            $table->index(['userid', 'datein'], 'userid');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbltrackrecords');
    }
};
