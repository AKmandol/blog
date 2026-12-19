<?php

use Database\Seeders\AdminRoleSeeder;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('admin_roles', function (Blueprint $table): void {
            $table->id();
            $table->string('key')->unique();
            $table->string('name');
            $table->json('permissions');
            $table->timestamps();
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->foreignId('admin_role_id')->nullable()->constrained()->restrictOnDelete();
            $table->string('admin_status', 16)->default('active');
            $table->string('admin_phone', 32)->nullable();
            $table->string('admin_timezone', 64)->default('Asia/Dhaka');
            $table->string('admin_locale', 5)->default('en');
            $table->unsignedInteger('admin_session_version')->default(0);
            $table->timestamp('admin_last_login_at')->nullable();
        });

        Schema::create('admin_activities', function (Blueprint $table): void {
            $table->id();
            $table->string('event', 32);
            $table->foreignId('actor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('actor_name');
            $table->string('actor_email')->nullable();
            $table->string('actor_role')->nullable();
            $table->string('target')->nullable();
            $table->string('ip', 45)->nullable();
            $table->string('user_agent', 255)->nullable();
            $table->timestamp('created_at');

            $table->index(['event', 'id']);
        });

        (new AdminRoleSeeder)->run();
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_activities');

        Schema::table('users', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('admin_role_id');
            $table->dropColumn([
                'admin_status', 'admin_phone', 'admin_timezone', 'admin_locale',
                'admin_session_version', 'admin_last_login_at',
            ]);
        });

        Schema::dropIfExists('admin_roles');
    }
};
