<?php

use App\Http\Controllers\Admin\AdminAccessController;
use App\Http\Controllers\Admin\AdminSecurityController;
use App\Http\Controllers\Admin\AdminSessionController;
use App\Http\Controllers\Admin\AdminWorkspaceController;
use App\Http\Controllers\BlogCommentController;
use App\Http\Controllers\BlogController;
use App\Http\Middleware\EnsureAdminSession;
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

Route::post('/admin-logout', [AdminSessionController::class, 'destroy'])
    ->middleware('auth')
    ->name('logout');

Route::middleware(['auth', EnsureAdminSession::class])->name('admin.')->group(function (): void {
    Route::inertia('/dashbord', 'admin/pages/dashboard')->name('dashboard');
    Route::get('/admin/workspace/{section}', [AdminWorkspaceController::class, 'show'])->name('workspace');

    Route::prefix('/admin/access')->name('access.')->controller(AdminAccessController::class)->group(function (): void {
        Route::get('/', 'accounts')->middleware('can:admins.view')->name('accounts');
        Route::post('/accounts', 'store')->middleware('can:admins.create')->name('store');
        Route::post('/assign', 'assign')->middleware('can:admins.create')->name('assign');
        Route::patch('/accounts/{account}', 'update')->middleware('can:admins.update')->name('update');
        Route::delete('/accounts/{account}', 'destroy')->middleware('can:admins.remove')->name('destroy');
        Route::get('/permissions', 'permissions')->middleware('can:roles.view')->name('permissions');
        Route::patch('/permissions/{role}', 'updatePermissions')->middleware('can:roles.manage')->name('update-permissions');
    });

    Route::prefix('/admin/security')->name('security.')->controller(AdminSecurityController::class)->group(function (): void {
        Route::get('/', 'show')->name('show');
        Route::patch('/password', 'password')->middleware('throttle:6,1')->name('password');
    });
});
