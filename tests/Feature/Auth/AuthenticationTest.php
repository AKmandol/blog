<?php

use App\Models\User;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Testing\AssertableInertia as Assert;

test('login screen can be rendered', function () {
    $response = $this->get(route('login'));

    $response->assertOk();
});

test('guests can open the dedicated admin sign-in screen', function () {
    $this->withoutVite();

    $response = $this->get('/admin-login');

    $response->assertOk()->assertInertia(fn (Assert $page) => $page->component('admin/pages/auth/login'));
});

test('guests can open the reader account preview', function () {
    $this->withoutVite();

    $this->get('/login')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('frontend/pages/auth/login'));
});

test('reader account preview accepts no login submissions', function () {
    $this->post('/login')->assertMethodNotAllowed();
    $this->assertGuest();
});

test('signed-in users bypass the admin sign-in screen', function () {
    $user = User::factory()->administrator()->create();

    $response = $this->actingAs($user)->get(route('login'));

    $response->assertRedirect(route('admin.dashboard'));
});

test('failed sign-in returns to the admin form with the email error', function () {
    $user = User::factory()->administrator()->create();

    $response = $this->from(route('login'))->post('/admin-login', [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $response->assertRedirect(route('login'))->assertSessionHasErrors('email');
    $this->assertGuest();
});

test('users can authenticate using the login screen', function () {
    $user = User::factory()->administrator()->create();

    $response = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('admin.dashboard'));
});

test('an administrator with a legacy two-factor enrollment can still sign in', function () {
    $user = User::factory()->administrator()->withLegacyTwoFactorEnrollment()->create();

    $this->from(route('login'))->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ])->assertRedirect(route('admin.dashboard'));

    $this->assertAuthenticatedAs($user);
});

test('unverified accounts cannot sign in through the admin form', function () {
    $user = User::factory()->administrator()->unverified()->create();

    $this->from(route('login'))->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ])->assertRedirect(route('login'))->assertSessionHasErrors('email');

    $this->assertGuest();
});

test('users can not authenticate with invalid password', function () {
    $user = User::factory()->administrator()->create();

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
});

test('users can logout', function () {
    $user = User::factory()->administrator()->create();

    $response = $this->actingAs($user)->post(route('logout'));

    $response->assertRedirect(route('home'));

    $this->assertGuest();
});

test('users are rate limited', function () {
    $user = User::factory()->administrator()->create();

    RateLimiter::increment(md5('login'.implode('|', [$user->email, '127.0.0.1'])), amount: 5);

    $response = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $response->assertTooManyRequests();
});

test('starter auth and personal settings endpoints are retired', function (string $method, string $path) {
    $this->call($method, $path)->assertNotFound();
})->with([
    'old logout' => ['POST', '/logout'],
    'registration form' => ['GET', '/register'],
    'registration submission' => ['POST', '/register'],
    'password recovery' => ['GET', '/forgot-password'],
    'password recovery request' => ['POST', '/forgot-password'],
    'password reset' => ['POST', '/reset-password'],
    'email verification screen' => ['GET', '/email/verify'],
    'verification notification' => ['POST', '/email/verification-notification'],
    'password confirmation' => ['POST', '/user/confirm-password'],
    'two-factor challenge' => ['GET', '/two-factor-challenge'],
    'passkey login' => ['POST', '/passkeys/login'],
    'profile page' => ['GET', '/settings/profile'],
    'profile update' => ['PATCH', '/settings/profile'],
    'security page' => ['GET', '/settings/security'],
    'appearance page' => ['GET', '/settings/appearance'],
]);
