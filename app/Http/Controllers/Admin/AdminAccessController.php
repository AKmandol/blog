<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveAdministratorRequest;
use App\Models\AdminRole;
use App\Models\User;
use App\Services\AdminAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AdminAccessController extends Controller
{
    public function __construct(private AdminAccess $access) {}

    public function accounts(Request $request): Response
    {
        /** @var User $actor */
        $actor = $request->user();
        $roles = AdminRole::query()->orderBy('id')->get();

        return Inertia::render('admin/pages/dashboard', [
            'workspaceView' => 'Admin access',
            'workspaceSection' => 'accounts',
            'accounts' => User::query()
                ->whereNotNull('admin_role_id')
                ->with('adminRole')
                ->orderBy('name')
                ->get()
                ->map(fn (User $account): array => [
                    'id' => $account->id,
                    'name' => $account->name,
                    'email' => $account->email,
                    'role' => $account->adminRole?->name,
                    'roleId' => $account->admin_role_id,
                    'status' => $account->admin_status,
                    'phone' => $account->admin_phone,
                    'timezone' => $account->admin_timezone,
                    'locale' => $account->admin_locale,
                    'lastLogin' => $account->admin_last_login_at?->toIso8601String(),
                    'verified' => $account->hasVerifiedEmail(),
                    'canEdit' => $actor->can('admins.update') && $this->access->canManageAccount($actor, $account),
                    'canRemove' => $actor->can('admins.remove') && $this->access->canManageAccount($actor, $account),
                ]),
            'roleOptions' => $roles->map(fn (AdminRole $role): array => [
                'id' => $role->id,
                'name' => $role->name,
                'assignable' => $this->access->canManageRole($actor, $role),
            ]),
        ]);
    }

    public function permissions(Request $request): Response
    {
        return Inertia::render('admin/pages/dashboard', [
            'workspaceView' => 'Admin access',
            'workspaceSection' => 'permissions',
            'permissionGroups' => AdminAccess::PERMISSION_GROUPS,
            'roles' => AdminRole::query()->orderBy('id')->get()->map(fn (AdminRole $role): array => [
                'id' => $role->id,
                'name' => $role->name,
                'permissions' => $role->isProtected() ? array_keys(AdminAccess::permissions()) : $role->permissions,
                'editable' => $request->user()?->can('roles.manage') && ! $role->isProtected(),
            ]),
        ]);
    }

    public function store(SaveAdministratorRequest $request): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        $this->access->save($request, $actor, null, $request->accountData());

        return to_route('admin.access.accounts')->with('admin_status', 'Administrator created.');
    }

    public function update(SaveAdministratorRequest $request, User $account): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        $this->access->save($request, $actor, $account, $request->accountData());

        return to_route('admin.access.accounts')->with('admin_status', 'Administrator updated.');
    }

    public function assign(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'role_id' => ['required', 'integer', 'exists:admin_roles,id'],
        ]);
        /** @var User $actor */
        $actor = $request->user();
        $this->access->assign($request, $actor, Str::lower($data['email']), (int) $data['role_id']);

        return to_route('admin.access.accounts')->with('admin_status', 'Administrator access granted.');
    }

    public function destroy(Request $request, User $account): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        $this->access->revoke($request, $actor, $account);

        return to_route('admin.access.accounts')->with('admin_status', 'Administrator access revoked.');
    }

    public function updatePermissions(Request $request, AdminRole $role): RedirectResponse
    {
        abort_if($role->isProtected(), 403);
        $validated = $request->validate([
            'permissions' => ['present', 'array', 'list'],
            'permissions.*' => ['required', 'string', 'distinct', Rule::in(array_keys(AdminAccess::permissions()))],
        ]);
        /** @var User $actor */
        $actor = $request->user();
        $this->access->updateRole($request, $actor, $role, $validated['permissions']);

        return to_route('admin.access.permissions')->with('admin_status', 'Role permissions saved.');
    }
}
