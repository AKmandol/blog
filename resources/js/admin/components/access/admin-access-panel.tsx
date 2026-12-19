import { Link, usePage } from '@inertiajs/react';
import { KeyRound, Plus, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import type { MouseEvent } from 'react';
import AdminPageHeader from '@/admin/components/ui/admin-page-header';
import { Button } from '@/shared/components/ui/button';
import { accounts, permissions } from '@/routes/admin/access';
import { AdminAccountDrawer, AdminAccounts } from './admin-accounts';
import type { Account, Drawer, RoleOption } from './admin-accounts';
import AdminRolePermissions from './admin-role-permissions';
import type { Role, PermissionGroups } from './admin-role-permissions';

export type AdminAccessView = 'accounts' | 'permissions';

export type AdminAccessProps = {
    accounts?: Account[];
    roleOptions?: RoleOption[];
    roles?: Role[];
    permissionGroups?: PermissionGroups;
};

export default function AdminAccessPanel({
    view,
    accounts: rows = [],
    roleOptions = [],
    roles = [],
    permissionGroups = {},
}: AdminAccessProps & { view: AdminAccessView }) {
    const { auth, adminStatus } = usePage().props;
    const abilities = auth.admin?.permissions ?? [];
    const [drawer, setDrawer] = useState<Drawer | null>(null);

    function openDrawer(
        event: MouseEvent<HTMLButtonElement>,
        nextDrawer: Drawer,
    ) {
        setDrawer({ ...nextDrawer, trigger: event.currentTarget });
    }

    return (
        <div className="space-y-4">
            <AdminPageHeader
                title="Admin access"
                icon={KeyRound}
                preview={false}
                actions={
                    view === 'accounts' &&
                    abilities.includes('admins.create') &&
                    roleOptions.some((role) => role.assignable) && (
                        <>
                            <Button
                                variant="outline"
                                onClick={(event) =>
                                    openDrawer(event, { mode: 'assign' })
                                }
                            >
                                Grant existing account
                            </Button>
                            <Button
                                onClick={(event) =>
                                    openDrawer(event, { mode: 'create' })
                                }
                            >
                                <Plus /> Add administrator
                            </Button>
                        </>
                    )
                }
            />
            <nav aria-label="Admin access" className="flex flex-wrap gap-2">
                {abilities.includes('admins.view') && (
                    <Button
                        asChild
                        variant={view === 'accounts' ? 'default' : 'outline'}
                    >
                        <Link
                            href={accounts()}
                            aria-current={
                                view === 'accounts' ? 'page' : undefined
                            }
                        >
                            <Users /> Accounts
                        </Link>
                    </Button>
                )}
                {abilities.includes('roles.view') && (
                    <Button
                        asChild
                        variant={view === 'permissions' ? 'default' : 'outline'}
                    >
                        <Link
                            href={permissions()}
                            aria-current={
                                view === 'permissions' ? 'page' : undefined
                            }
                        >
                            <ShieldCheck /> Roles &amp; permissions
                        </Link>
                    </Button>
                )}
            </nav>
            {adminStatus && (
                <p
                    role="status"
                    className="rounded-lg border bg-accent px-4 py-3 text-sm text-accent-foreground"
                >
                    {adminStatus}
                </p>
            )}
            {view === 'accounts' ? (
                <AdminAccounts
                    accounts={rows}
                    roles={roleOptions}
                    onOpen={openDrawer}
                />
            ) : (
                <AdminRolePermissions roles={roles} groups={permissionGroups} />
            )}
            {view === 'accounts' && (
                <AdminAccountDrawer
                    drawer={drawer}
                    roles={roleOptions}
                    onClose={() => setDrawer(null)}
                />
            )}
        </div>
    );
}
