<?php

namespace App\Providers;

use App\Models\User;
use App\Services\AdminAccess;
use App\Services\AdminSession;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Laravel\Fortify\Fortify;

class FortifyServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        Fortify::ignoreRoutes();
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(AdminSession $sessions): void
    {
        Gate::define('access-admin-workspace', fn (User $user): bool => $user->canSignInToAdmin());
        Gate::define('roles.manage', fn (User $user): bool => $user->canSignInToAdmin() && $user->adminRole?->isProtected());
        foreach (array_keys(AdminAccess::permissions()) as $permission) {
            Gate::define($permission, fn (User $user): bool => $user->canSignInToAdmin() && (
                $user->adminRole->isProtected() || in_array($permission, $user->adminRole->permissions, true)
            ));
        }

        $this->configureLogin();
        $this->configureRateLimiting();

        Event::listen(function (Login $event) use ($sessions): void {
            $request = request();
            if ($event->guard !== 'web' || ! $request->hasSession() || ! $event->user instanceof User || ! $event->user->canSignInToAdmin()) {
                return;
            }
            if (! $request->routeIs('login.store') && ! Auth::guard('web')->viaRemember()) {
                return;
            }

            $user = $event->user;
            $request->session()->put(AdminSession::VERSION, $user->admin_session_version);
            $user->admin_last_login_at = now();
            $user->save();
            $sessions->record($request, 'signed-in', $user);
        });

        Event::listen(function (Logout $event) use ($sessions): void {
            if ($event->guard === 'web' && $event->user instanceof User && $event->user->admin_role_id !== null) {
                $sessions->record(request(), 'signed-out', $event->user);
            }
        });
    }

    /**
     * Allow password sign-in for verified accounts eligible for the admin form.
     */
    private function configureLogin(): void
    {
        Fortify::authenticateUsing(function (Request $request): ?User {
            $provider = Auth::guard('web')->getProvider();
            $credentials = $request->only(Fortify::username(), 'password');
            $user = $provider->retrieveByCredentials($credentials);

            if (! $user instanceof User || ! $user->canSignInToAdmin()) {
                return null;
            }

            if (! $provider->validateCredentials($user, $credentials)) {
                return null;
            }

            if (config('hashing.rehash_on_login', true)) {
                $provider->rehashPasswordIfRequired($user, $credentials);
            }

            return $user;
        });
    }

    /**
     * Configure rate limiting.
     */
    private function configureRateLimiting(): void
    {
        RateLimiter::for('login', function (Request $request): Limit {
            $email = $request->input(Fortify::username());
            $username = is_string($email) ? Str::lower($email) : '';

            return Limit::perMinute(5)->by(Str::transliterate($username.'|'.$request->ip()));
        });
    }
}
