<?php

use App\Models\AdminRole;
use App\Models\User;
use Database\Seeders\DemoAdminAccountSeeder;
use Illuminate\Support\Facades\Hash;

test('the local seeder provisions three verified administrators with the requested credentials', function () {
    $this->app->instance('env', 'local');
    $this->seed(DemoAdminAccountSeeder::class);

    $accounts = [
        ['super@gmail.com', AdminRole::SUPER_ADMIN, 'Super1234@'],
        ['admin@gmail.com', 'admin', 'Admin1234@'],
        ['manager@gmail.com', 'manager', 'Manager1234@'],
    ];

    foreach ($accounts as [$email, $role, $password]) {
        $user = User::query()->where('email', $email)->firstOrFail();

        expect($user->adminRole?->key)->toBe($role);
        expect($user->canSignInToAdmin())->toBeTrue();
        expect(Hash::check($password, $user->password))->toBeTrue();
    }
});

test('rerunning the seeder preserves existing accounts and credentials', function () {
    $this->app->instance('env', 'local');
    $existing = User::factory()->administrator()->create(['email' => 'admin@gmail.com']);
    $password = $existing->password;

    $this->seed(DemoAdminAccountSeeder::class);
    $this->seed(DemoAdminAccountSeeder::class);

    $this->assertDatabaseCount('users', 3);
    expect($existing->refresh()->adminRole?->key)->toBe('manager');
    expect($existing->password)->toBe($password);
});

test('the demo account seeder refuses to run in production', function () {
    $this->app->instance('env', 'production');

    expect(fn () => app(DemoAdminAccountSeeder::class)->run())
        ->toThrow(RuntimeException::class, 'Demo administrator accounts can only be seeded in the local environment.');

    $this->assertDatabaseEmpty('users');
});
