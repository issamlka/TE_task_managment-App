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
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('ticket_id');
            $table->enum('shift', ['morning', 'afternoon', 'night']);
            $table->date('debut_date');
            $table->date('end_date')->nullable();
            $table->date('due_date');
            $table->enum('priority', ['high', 'medium', 'low'])->default('medium');
            $table->enum('status', ['ongoing', 'closed', 'on hold'])->default('ongoing');
            $table->text('resolution')->nullable();
            $table->text('comment')->nullable();
            $table->foreignId('created_by')->constrained('users')->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
