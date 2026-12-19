<?php

use App\Models\AdminRole;
use App\Models\User;
use App\Services\AdminSession;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

test('guests and lower roles cannot open protected admin routes', function () {
    $this->get(route('admin.access.accounts'))->assertRedirect(route('login'));
    $manager = User::factory()->administrator()->create();
    $this->actingAs($manager)->withSession([AdminSession::VERSION => 0])
        ->get(route('admin.access.accounts'))->assertForbidden();
    $this->get(route('admin.workspace', 'settings'))->assertForbidden();
    $this->get(route('admin.workspace', 'blog'))->assertOk();
    $this->post(route('admin.access.store'), [])->assertForbidden();
});

test('sign in denies accounts with no active administrator assignment', function (?string $status) {
    $user = $status === null
        ? User::factory()->create()
        : User::factory()->administrator(status: $status)->create();

    $this->from(route('login'))->post(route('login.store'), [
        'email' => $user->email, 'password' => 'password',
    ])->assertRedirect(route('login'))->assertSessionHasErrors('email');
    $this->assertGuest();
})->with(['reader' => [null], 'pending' => ['pending'], 'suspended' => ['suspended']]);

test('super admins can create edit and revoke an administrator without deleting the user', function () {
    $owner = User::factory()->administrator(AdminRole::SUPER_ADMIN)->create();
    $role = AdminRole::query()->where('key', 'admin')->firstOrFail();
    $this->actingAs($owner)->withSession([AdminSession::VERSION => 0]);
    $this->post(route('admin.access.store'), [
        'name' => 'First Editor', 'email' => 'new-admin@example.test', 'role_id' => $role->id,
        'status' => 'active', 'timezone' => 'Asia/Dhaka', 'locale' => 'bn',
        'password' => 'initial-password', 'password_confirmation' => 'initial-password',
    ])->assertRedirect(route('admin.access.accounts'))->assertSessionHasNoErrors();

    $account = User::query()->where('email', 'new-admin@example.test')->firstOrFail();
    expect(Hash::check('initial-password', $account->password))->toBeTrue();
    $this->get(route('admin.access.accounts'))->assertInertia(fn (Assert $page) => $page
        ->where('accounts.0.email', 'new-admin@example.test')
        ->where('accounts.0.role', 'Admin')
        ->missing('accounts.0.password'));

    $this->patch(route('admin.access.update', $account), [
        'name' => 'Edited Administrator', 'email' => $account->email, 'role_id' => $role->id,
        'status' => 'suspended', 'timezone' => 'Asia/Dhaka', 'locale' => 'en',
    ])->assertRedirect(route('admin.access.accounts'))->assertSessionHasNoErrors();
    expect($account->refresh()->admin_session_version)->toBe(1);
    expect($account->admin_status)->toBe('suspended');

    $this->delete(route('admin.access.destroy', $account))->assertRedirect(route('admin.access.accounts'));
    $this->assertDatabaseHas('users', ['id' => $account->id, 'admin_role_id' => null]);
    $this->assertDatabaseHas('admin_activities', ['event' => 'admin-revoked', 'actor_id' => $owner->id, 'target' => $account->email]);

    $this->post(route('admin.access.assign'), ['email' => $account->email, 'role_id' => $role->id])
        ->assertRedirect(route('admin.access.accounts'))->assertSessionHasNoErrors();
    expect($account->refresh()->canSignInToAdmin())->toBeTrue();
    expect(Hash::check('initial-password', $account->password))->toBeTrue();
});

test('admin account edits cannot target peers or assign a protected role', function () {
    $admin = User::factory()->administrator('admin')->create();
    $peer = User::factory()->administrator('admin')->create();
    $manager = User::factory()->administrator()->create();
    $superRole = AdminRole::query()->where('key', AdminRole::SUPER_ADMIN)->firstOrFail();
    $this->actingAs($admin)->withSession([AdminSession::VERSION => 0]);
    $this->delete(route('admin.access.destroy', $peer))->assertForbidden();
    $this->patch(route('admin.access.update', $manager), [
        'name' => $manager->name, 'email' => $manager->email, 'role_id' => $superRole->id,
        'status' => 'active', 'timezone' => 'Asia/Dhaka', 'locale' => 'en',
    ])->assertForbidden();
    expect($manager->refresh()->adminRole->key)->toBe('manager');
});

test('the protected super admin and its role cannot be removed or changed in the UI', function () {
    $owner = User::factory()->administrator(AdminRole::SUPER_ADMIN)->create();
    $this->actingAs($owner)->withSession([AdminSession::VERSION => 0]);
    $this->delete(route('admin.access.destroy', $owner))->assertForbidden();
    $this->patch(route('admin.access.update-permissions', $owner->adminRole), ['permissions' => []])->assertForbidden();
    expect($owner->refresh()->canSignInToAdmin())->toBeTrue();
});

test('permission changes apply to existing admin sessions and reject unknown permissions', function () {
    $owner = User::factory()->administrator(AdminRole::SUPER_ADMIN)->create();
    $manager = User::factory()->administrator()->create();
    $role = $manager->adminRole;
    $this->actingAs($owner)->withSession([AdminSession::VERSION => 0]);
    $this->from(route('admin.access.permissions'))
        ->patch(route('admin.access.update-permissions', $role), ['permissions' => ['unknown']])
        ->assertSessionHasErrors('permissions.0');
    $this->from(route('admin.access.permissions'))
        ->patch(route('admin.access.update-permissions', $role), ['permissions' => ['blog.publish']])
        ->assertSessionHasErrors(['permissions' => 'Grant View blog management before enabling its actions.']);
    $this->patch(route('admin.access.update-permissions', $role), ['permissions' => ['settings.view']])
        ->assertRedirect(route('admin.access.permissions'));
    expect($role->refresh()->permissions)->toBe(['settings.view']);

    $this->actingAs($manager)->get(route('admin.workspace', 'blog'))->assertForbidden();
    $this->get(route('admin.workspace', 'settings'))->assertOk();
});

test('an old session cannot regain access when an account is reactivated', function () {
    $manager = User::factory()->administrator()->create();
    $this->actingAs($manager)->withSession([AdminSession::VERSION => 0]);
    $manager->forceFill(['admin_session_version' => 2])->save();

    $this->get(route('admin.dashboard'))->assertRedirect(route('login'));
    $this->assertGuest();
});

test('an existing verified user can explicitly be provisioned as super admin', function () {
    $user = User::factory()->create();
    $this->artisan('admin:provision', ['email' => $user->email, '--existing' => true])->assertSuccessful();
    expect($user->refresh()->adminRole->key)->toBe(AdminRole::SUPER_ADMIN);
});

test('an administrator can change their password and invalidate prior sessions', function () {
    $admin = User::factory()->administrator()->create();
    $this->actingAs($admin)->withSession([AdminSession::VERSION => 0])
        ->patch(route('admin.security.password'), [
            'current_password' => 'password',
            'password' => 'another-password',
            'password_confirmation' => 'another-password',
        ])->assertRedirect(route('admin.security.show'))->assertSessionHas(AdminSession::VERSION, 1);

    expect(Hash::check('another-password', $admin->refresh()->password))->toBeTrue();
    $this->assertDatabaseHas('admin_activities', ['event' => 'password-changed', 'actor_id' => $admin->id]);
});
