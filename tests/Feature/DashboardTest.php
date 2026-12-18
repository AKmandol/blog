<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('admin.dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('admin.dashboard'));
    $response->assertOk()->assertInertia(fn (Assert $page) => $page->component('admin/pages/dashboard'));
});

test('the admin workspace requires sign in and a verified email', function () {
    $this->get('/dashbord')->assertRedirect(route('login'));

    $this->actingAs(User::factory()->unverified()->create())
        ->get('/dashbord')
        ->assertForbidden();
});

test('verified users can visit the admin workspace', function () {
    $this->actingAs(User::factory()->create())
        ->get('/dashbord')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/pages/dashboard'));
});

test('the starter dashboard url is retired', function () {
    $this->actingAs(User::factory()->create())
        ->get('/dashboard')
        ->assertNotFound();
});
