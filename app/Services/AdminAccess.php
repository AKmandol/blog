<?php

namespace App\Services;

use App\Models\AdminRole;
use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rules\Password as PasswordRule;
use Illuminate\Validation\ValidationException;

class AdminAccess
{
    public const array PERMISSION_GROUPS = [
        'Workspace' => [
            'users.view' => 'View user management',
        ],
        'Administrator accounts' => [
            'admins.view' => 'View administrator accounts',
            'admins.create' => 'Add administrators in lower roles',
            'admins.update' => 'Edit or suspend administrators in lower roles',
            'admins.remove' => 'Revoke access for administrators in lower roles',
            'roles.view' => 'View role permissions',
        ],
        'Website' => [
            'blog.view' => 'View blog management',
            'blog.manage' => 'Manage posts, categories, and tags',
            'blog.publish' => 'Publish posts',
            'settings.view' => 'View website settings',
            'settings.update' => 'Update website settings',
        ],
        'Access and logs' => [
            'logs.login' => 'View login records',
            'logs.audit' => 'View admin audit logs',
        ],
    ];

    public function __construct(private AdminSession $sessions) {}

    /** @return array<string, string> */
    public static function permissions(): array
    {
        return array_merge(...array_values(self::PERMISSION_GROUPS));
    }

    /** @return list<mixed> */
    public static function passwordRules(bool $required = true): array
    {
        return [
            'bail', $required ? 'required' : 'nullable', 'string', 'confirmed', 'min:12', PasswordRule::default(),
            static function (string $attribute, string $value, Closure $fail): void {
                if (strlen($value) > 72) {
                    $fail('The password must contain at most 72 bytes.');
                }
            },
        ];
    }

    public function canManageRole(User $actor, AdminRole $role): bool
    {
        return ! $role->isProtected() && ($actor->adminRole?->rank() ?? 0) > $role->rank();
    }

    public function canManageAccount(User $actor, User $target): bool
    {
        return $actor->id !== $target->id
            && $target->adminRole !== null
            && $this->canManageRole($actor, $target->adminRole);
    }

    /**
     * @param  array{name: string, email: string, role_id: int, status: string, phone?: string|null, timezone: string, locale: string, password?: string|null}  $data
     */
    public function save(Request $request, User $actor, ?User $target, array $data): void
    {
        DB::transaction(function () use ($request, $actor, $target, $data): void {
            $this->lockChanges();
            $actor = $this->requireCurrentSession($request, $actor);
            $role = AdminRole::query()->findOrFail($data['role_id']);

            if ($target !== null) {
                $target = $target->fresh() ?? abort(404);
                abort_unless($actor->can('admins.update') && $this->canManageAccount($actor, $target), 403);
            } else {
                abort_unless($actor->can('admins.create'), 403);
            }

            abort_unless($this->canManageRole($actor, $role), 403);

            $duplicateEmail = User::query()->whereRaw('LOWER(email) = ?', [$data['email']]);
            if ($target !== null) {
                $duplicateEmail->whereKeyNot($target->id);
            }
            if ($duplicateEmail->exists()) {
                throw ValidationException::withMessages(['email' => 'The email has already been taken.']);
            }

            $user = $target ?? new User;
            $user->fill(['name' => $data['name'], 'email' => $data['email']]);
            $user->adminRole()->associate($role);
            $user->admin_status = $data['status'];
            $user->admin_phone = $data['phone'] ?? null;
            $user->admin_timezone = $data['timezone'];
            $user->admin_locale = $data['locale'];

            if ($target === null || $user->isDirty('email')) {
                $user->email_verified_at = now();
            }

            if (filled($data['password'] ?? null)) {
                $user->password = $data['password'];
            }

            if ($target !== null && $user->isDirty(['email', 'password', 'admin_role_id', 'admin_status'])) {
                $this->sessions->rotate($user);
            }

            $user->save();
            $this->sessions->record($request, $target === null ? 'admin-created' : 'admin-updated', $actor, $user->email);
        }, attempts: 3);
    }

    public function revoke(Request $request, User $actor, User $target): void
    {
        DB::transaction(function () use ($request, $actor, $target): void {
            $this->lockChanges();
            $actor = $this->requireCurrentSession($request, $actor);
            $target = $target->fresh() ?? abort(404);
            abort_unless($actor->can('admins.remove') && $this->canManageAccount($actor, $target), 403);

            $target->adminRole()->dissociate();
            $this->sessions->rotate($target);
            $target->save();
            $this->sessions->record($request, 'admin-revoked', $actor, $target->email);
        }, attempts: 3);
    }

    public function assign(Request $request, User $actor, string $email, int $roleId): void
    {
        DB::transaction(function () use ($request, $actor, $email, $roleId): void {
            $this->lockChanges();
            $actor = $this->requireCurrentSession($request, $actor);
            $role = AdminRole::query()->findOrFail($roleId);
            abort_unless($actor->can('admins.create') && $this->canManageRole($actor, $role), 403);

            $account = User::query()->where('email', $email)->first();
            if ($account === null || ! $account->hasVerifiedEmail() || $account->admin_role_id !== null) {
                throw ValidationException::withMessages(['email' => 'Use an existing verified account without an administrator role.']);
            }

            $account->adminRole()->associate($role);
            $account->admin_status = 'active';
            $this->sessions->rotate($account);
            $account->save();
            $this->sessions->record($request, 'admin-assigned', $actor, $account->email);
        }, attempts: 3);
    }

    /** @param list<string> $permissions */
    public function updateRole(Request $request, User $actor, AdminRole $role, array $permissions): void
    {
        DB::transaction(function () use ($request, $actor, $role, $permissions): void {
            $this->lockChanges();
            $actor = $this->requireCurrentSession($request, $actor);
            abort_unless($actor->can('roles.manage') && ! $role->isProtected(), 403);

            $requiredViews = [
                'admins.view' => ['admins.create', 'admins.update', 'admins.remove'],
                'blog.view' => ['blog.manage', 'blog.publish'],
                'settings.view' => ['settings.update'],
            ];
            foreach ($requiredViews as $view => $actions) {
                if (! in_array($view, $permissions, true) && array_intersect($actions, $permissions) !== []) {
                    $label = self::permissions()[$view];
                    throw ValidationException::withMessages(['permissions' => 'Grant '.$label.' before enabling its actions.']);
                }
            }

            $role->update(['permissions' => $permissions]);
            $this->sessions->record($request, 'role-updated', $actor, $role->name);
        }, attempts: 3);
    }

    private function lockChanges(): void
    {
        AdminRole::query()->where('key', AdminRole::SUPER_ADMIN)->lockForUpdate()->firstOrFail();
    }

    private function requireCurrentSession(Request $request, User $actor): User
    {
        $actor = $actor->fresh() ?? abort(403);
        abort_unless($actor->admin_session_version === $request->session()->get(AdminSession::VERSION), 403);

        return $actor;
    }
}
