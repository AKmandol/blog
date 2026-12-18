<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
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
    public function boot(): void
    {
        Gate::define('access-admin-workspace', fn (User $user): bool => $user->hasVerifiedEmail());

        $this->configureLogin();
        $this->configureRateLimiting();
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

            if (! $user instanceof User || ! $user->hasVerifiedEmail() || $user->two_factor_confirmed_at !== null) {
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
