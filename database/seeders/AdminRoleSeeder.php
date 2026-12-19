<?php

namespace Database\Seeders;

use App\Models\AdminRole;
use Illuminate\Database\Seeder;

class AdminRoleSeeder extends Seeder
{
    public function run(): void
    {
        AdminRole::query()->firstOrCreate(
            ['key' => AdminRole::SUPER_ADMIN],
            ['name' => 'Super Admin', 'permissions' => []],
        );
        AdminRole::query()->firstOrCreate(
            ['key' => 'admin'],
            ['name' => 'Admin', 'permissions' => [
                'users.view', 'admins.view', 'admins.create', 'admins.update', 'admins.remove',
                'roles.view', 'blog.view', 'settings.view', 'logs.login', 'logs.audit',
            ]],
        );
        AdminRole::query()->firstOrCreate(
            ['key' => 'manager'],
            ['name' => 'Manager', 'permissions' => ['blog.view']],
        );
    }
}
