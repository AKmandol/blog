<?php

use App\Http\Controllers\BlogCommentController;
use App\Http\Controllers\BlogController;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Http\Controllers\AuthenticatedSessionController;

Route::get('/', [BlogController::class, 'index'])->name('home');
Route::inertia('/login', 'frontend/pages/auth/login')->name('reader.login');
Route::get('/blog/{slug}', [BlogController::class, 'show'])->name('blog.show');
Route::post('/blog/{slug}/comments', [BlogCommentController::class, 'store'])
    ->middleware(['auth', 'throttle:10,1'])
    ->name('blog.comments.store');

Route::middleware('guest')->group(function (): void {
    Route::inertia('/admin-login', 'admin/pages/auth/login')->name('login');
    Route::post('/admin-login', [AuthenticatedSessionController::class, 'store'])
        ->middleware('throttle:login')
        ->name('login.store');
});

Route::post('/admin-logout', [AuthenticatedSessionController::class, 'destroy'])
    ->middleware('auth')
    ->name('logout');

Route::inertia('/dashbord', 'admin/pages/dashboard')
    ->middleware(['auth', 'can:access-admin-workspace'])
    ->name('admin.dashboard');
