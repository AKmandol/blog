import {
    BookOpen,
    Check,
    KeyRound,
    LayoutGrid,
    LockKeyhole,
    Minus,
    Plus,
    Settings,
    ShieldCheck,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Label } from '@/shared/components/ui/label';
import { cn } from '@/shared/lib/utils';
import { adminRoles } from './admin-accounts';
import type { AdminRole } from './admin-accounts';
import { primaryButton } from '@/admin/components/users/user-drawer';

const permissionGroups = [
    {
        title: 'Dashboard',
        description: 'Workspace overview and activity.',
        icon: LayoutGrid,
        permissions: ['View dashboard'],
    },
    {
        title: 'User management',
        description: 'Reader accounts and account status.',
        icon: Users,
        permissions: [
            'View users',
            'Create users',
            'Edit users',
            'Change user status',
            'Remove users',
        ],
    },
    {
        title: 'Admin access',
        description: 'Administrator accounts and role policy.',
        icon: KeyRound,
        permissions: [
            'View administrators',
            'Invite administrators',
            'Edit administrators',
            'Remove administrators',
            'View role permissions',
            'Edit role permissions',
        ],
    },
    {
        title: 'Blog',
        description: 'Articles, categories, and discussion.',
        icon: BookOpen,
        permissions: [
            'View articles',
            'Create articles',
            'Edit articles',
            'Publish articles',
            'Manage categories',
            'Moderate comments',
        ],
    },
    {
        title: 'Settings',
        description: 'Site configuration and metadata.',
        icon: Settings,
        permissions: [
            'View site settings',
            'Update site settings',
            'Edit site metadata',
        ],
    },
];

const allPermissions = permissionGroups.flatMap((group) => group.permissions);
const defaultPermissions: Record<AdminRole, string[]> = {
    'Super Admin': allPermissions,
    Admin: allPermissions.filter(
        (permission) => permission !== 'Edit role permissions',
    ),
    Manager: [
        'View dashboard',
        'View users',
        'View articles',
        'Create articles',
        'Edit articles',
        'Moderate comments',
    ],
};

export default function AdminRolePermissions() {
    const [role, setRole] = useState<AdminRole>('Admin');
    const [permissionsByRole, setPermissionsByRole] =
        useState(defaultPermissions);
    const selectedPermissions = permissionsByRole[role];
    const hasFullAccess = selectedPermissions.length === allPermissions.length;
    const isProtected = role === 'Super Admin';

    function updatePermissions(permissions: string[], checked: boolean) {
        setPermissionsByRole((previous) => ({
            ...previous,
            [role]: checked
                ? [...new Set([...previous[role], ...permissions])]
                : previous[role].filter(
                      (permission) => !permissions.includes(permission),
                  ),
        }));
    }

    return (
        <div className="space-y-4">
            <section
                aria-labelledby="role-policy-heading"
                className="admin-panel space-y-4 p-4 sm:p-5"
            >
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="space-y-1">
                        <h2
                            id="role-policy-heading"
                            className="text-lg font-semibold tracking-tight"
                        >
                            Configure access by role
                        </h2>
                        <p className="max-w-xl text-sm text-muted-foreground">
                            Each administrator inherits the permissions assigned
                            to their role.
                        </p>
                    </div>
                    <div className="w-full space-y-2 sm:w-52">
                        <Label htmlFor="admin-policy-role">Select role</Label>
                        <select
                            id="admin-policy-role"
                            className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                            value={role}
                            onChange={(event) =>
                                setRole(event.target.value as AdminRole)
                            }
                        >
                            {adminRoles.map((option) => (
                                <option key={option}>{option}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-teal-200/70 bg-teal-50/70 p-3 dark:border-teal-900 dark:bg-teal-950/30">
                    <div className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                            {isProtected ? (
                                <LockKeyhole className="size-4" />
                            ) : (
                                <ShieldCheck className="size-4" />
                            )}
                        </span>
                        <div>
                            <h3 className="text-sm font-semibold">
                                {isProtected
                                    ? 'Protected role'
                                    : `${role} access`}
                            </h3>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                                {isProtected
                                    ? 'Super Admin has all permissions.'
                                    : 'Toggle all permissions or select them individually.'}
                            </p>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={isProtected}
                        aria-pressed={hasFullAccess}
                        onClick={() =>
                            updatePermissions(allPermissions, !hasFullAccess)
                        }
                        className={cn(
                            hasFullAccess &&
                                'border-teal-200 bg-teal-100 text-teal-950 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-100',
                        )}
                    >
                        {hasFullAccess && <Check />}
                        {isProtected
                            ? 'Full access'
                            : hasFullAccess
                              ? 'Full access on'
                              : 'Enable full access'}
                    </Button>
                </div>
            </section>

            <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
                {permissionGroups.map(
                    ({ title, description, icon: Icon, permissions }) => {
                        const selectionCount = permissions.filter(
                            (permission) =>
                                selectedPermissions.includes(permission),
                        ).length;
                        const allSelected =
                            selectionCount === permissions.length;
                        const SelectionIcon = allSelected
                            ? Check
                            : selectionCount > 0
                              ? Minus
                              : Plus;

                        return (
                            <section
                                key={title}
                                aria-label={`${title} permissions`}
                                className="admin-panel flex min-w-0 flex-col overflow-hidden"
                            >
                                <div className="flex items-start gap-3 border-b bg-muted/30 p-4">
                                    <Icon className="mt-0.5 size-4 shrink-0 text-teal-700 dark:text-teal-300" />
                                    <div className="min-w-0 flex-1">
                                        <h3 className="text-sm font-semibold">
                                            {title}
                                        </h3>
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                            {description}
                                        </p>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className={cn(
                                            'size-7 rounded-full',
                                            allSelected &&
                                                'border-teal-200 bg-teal-100 text-teal-900 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-100',
                                        )}
                                        aria-label={`Toggle all ${title.toLowerCase()} permissions`}
                                        aria-pressed={
                                            allSelected
                                                ? true
                                                : selectionCount > 0
                                                  ? 'mixed'
                                                  : false
                                        }
                                        disabled={isProtected}
                                        onClick={() =>
                                            updatePermissions(
                                                permissions,
                                                !allSelected,
                                            )
                                        }
                                    >
                                        <SelectionIcon className="size-3.5" />
                                    </Button>
                                </div>
                                <ul className="flex-1 divide-y divide-border/65">
                                    {permissions.map((permission) => (
                                        <li key={permission}>
                                            <label className="flex min-h-10 items-center justify-between gap-4 px-4 py-2 text-sm hover:bg-muted/35">
                                                {permission}
                                                <Checkbox
                                                    aria-label={permission}
                                                    checked={selectedPermissions.includes(
                                                        permission,
                                                    )}
                                                    disabled={isProtected}
                                                    onCheckedChange={(
                                                        checked,
                                                    ) =>
                                                        updatePermissions(
                                                            [permission],
                                                            checked === true,
                                                        )
                                                    }
                                                    className="data-[state=checked]:border-teal-700 data-[state=checked]:bg-teal-700 data-[state=checked]:text-white dark:data-[state=checked]:border-teal-400 dark:data-[state=checked]:bg-teal-400 dark:data-[state=checked]:text-teal-950"
                                                />
                                            </label>
                                        </li>
                                    ))}
                                </ul>
                                <p className="border-t px-4 py-2.5 text-xs text-muted-foreground">
                                    {selectionCount} of {permissions.length}{' '}
                                    enabled
                                </p>
                            </section>
                        );
                    },
                )}
            </div>

            <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3 shadow-lg sm:px-4">
                <p className="text-sm text-muted-foreground" role="status">
                    <strong className="font-semibold text-foreground">
                        {selectedPermissions.length} of {allPermissions.length}
                    </strong>{' '}
                    permissions selected for{' '}
                    <strong className="font-semibold text-teal-800 dark:text-teal-300">
                        {role}
                    </strong>
                    .
                </p>
                <Button className={primaryButton} disabled>
                    Save permissions
                </Button>
            </div>
        </div>
    );
}
