<?php

namespace Database\Seeders;

use App\Models\AdminRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class DemoAdminAccountSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local')) {
            throw new RuntimeException('Demo administrator accounts can only be seeded in the local environment.');
        }

        $accounts = [
            AdminRole::SUPER_ADMIN => ['name' => 'Super Admin', 'email' => 'super@gmail.com', 'password' => 'Super1234@'],
            'admin' => ['name' => 'Administrator', 'email' => 'admin@gmail.com', 'password' => 'Admin1234@'],
            'manager' => ['name' => 'Manager', 'email' => 'manager@gmail.com', 'password' => 'Manager1234@'],
        ];

        DB::transaction(function () use ($accounts): void {
            $roles = AdminRole::query()->whereIn('key', array_keys($accounts))
                ->orderBy('id')->lockForUpdate()->get()->keyBy('key');

            foreach ($accounts as $key => $account) {
                $user = User::query()->firstOrNew(['email' => $account['email']]);

                if ($user->exists) {
                    $this->command?->warn('Skipped existing account '.$account['email'].'.');

                    continue;
                }

                $role = $roles->get($key) ?? throw new RuntimeException('Missing administrator role '.$key.'.');

                $user->fill($account);
                $user->email_verified_at = now();
                $user->adminRole()->associate($role);
                $user->save();
            }
        }, attempts: 3);
    }
}
