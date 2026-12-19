<?php

namespace App\Console\Commands;

use App\Models\AdminRole;
use App\Models\User;
use App\Services\AdminAccess;
use App\Services\AdminSession;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class ProvisionSuperAdmin extends Command
{
    protected $signature = 'admin:provision {email? : Administrator email} {--existing : Grant access to an existing verified user}';

    protected $description = 'Provision a protected Super Admin account';

    public function handle(AdminSession $sessions): int
    {
        $email = Str::lower(trim((string) ($this->argument('email') ?? $this->ask('Administrator email'))));
        $validator = Validator::make(['email' => $email], ['email' => ['required', 'email', 'max:255']]);
        if ($validator->fails()) {
            $this->error($validator->errors()->first());

            return self::FAILURE;
        }

        $existing = User::query()->where('email', $email)->first();
        if ($this->option('existing')) {
            if ($existing === null || ! $existing->hasVerifiedEmail()) {
                $this->error('Enter the email of an existing verified account.');

                return self::FAILURE;
            }
            $user = $existing;
        } else {
            if ($existing !== null || ! $this->input->isInteractive()) {
                $this->error('Use an interactive terminal for a new account, or explicitly select a verified account with --existing.');

                return self::FAILURE;
            }

            $data = [
                'name' => $this->ask('Administrator name'),
                'password' => $this->secret('Password (at least 12 characters)'),
                'password_confirmation' => $this->secret('Confirm password'),
            ];
            $validator = Validator::make($data, [
                'name' => ['required', 'string', 'max:255'],
                'password' => AdminAccess::passwordRules(),
            ]);
            if ($validator->fails()) {
                $this->error($validator->errors()->first());

                return self::FAILURE;
            }

            $user = new User([
                'name' => $data['name'], 'email' => $email, 'password' => $data['password'],
            ]);
            $user->email_verified_at = now();
        }

        DB::transaction(function () use ($user, $sessions): void {
            $role = AdminRole::query()->where('key', AdminRole::SUPER_ADMIN)->lockForUpdate()->firstOrFail();
            $account = $user->exists ? User::query()->findOrFail($user->id) : $user;
            abort_unless($account->hasVerifiedEmail(), 403);
            $account->adminRole()->associate($role);
            $account->admin_status = 'active';
            if ($account->exists && $account->isDirty(['admin_role_id', 'admin_status'])) {
                $sessions->rotate($account);
            }
            $account->save();
        }, attempts: 3);

        $this->info('Super Admin ready. Sign in through the admin login page.');

        return self::SUCCESS;
    }
}
