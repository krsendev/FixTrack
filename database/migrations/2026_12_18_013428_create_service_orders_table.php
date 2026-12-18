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
        Schema::create('service_orders', function (Blueprint $table) {
            $table->id();
            $table->string('ticket_code', 30)->unique();
            $table->foreignId('customer_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('technician_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('device_category_id')->constrained('device_categories')->restrictOnDelete();
            $table->string('device_brand', 100);
            $table->string('device_model', 100);
            $table->string('serial_number', 100)->nullable();
            $table->text('problem_description');
            $table->text('diagnosis_notes')->nullable();
            $table->decimal('estimated_cost', 12, 2)->nullable();
            $table->string('approval_status', 20)->default('pending'); // pending | approved | rejected
            $table->string('status', 30)->default('pending'); // pending | diagnosing | waiting_approval | in_progress | ready_for_pickup | completed | cancelled
            $table->unsignedInteger('warranty_days')->default(30);
            $table->timestamp('estimated_completion_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('service_orders');
    }
};
