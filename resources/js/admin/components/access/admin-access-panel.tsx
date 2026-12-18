import { KeyRound, Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import AdminPageHeader from '@/admin/components/ui/admin-page-header';
import { Button } from '@/shared/components/ui/button';
import { AdminAccountDrawer, AdminAccounts } from './admin-accounts';
import type { AdminAccountDrawerState } from './admin-accounts';
import AdminRolePermissions from './admin-role-permissions';
import { primaryButton } from '@/admin/components/users/user-drawer';

export type AdminAccessView = 'accounts' | 'permissions';

export default function AdminAccessPanel({ view }: { view: AdminAccessView }) {
    const [drawer, setDrawer] = useState<AdminAccountDrawerState | null>(null);
    const drawerTrigger = useRef<HTMLButtonElement>(null);

    function openDrawer(
        event: MouseEvent<HTMLButtonElement>,
        nextDrawer: AdminAccountDrawerState,
    ) {
        drawerTrigger.current = event.currentTarget;
        setDrawer(nextDrawer);
    }

    return (
        <div className="space-y-5 sm:space-y-6">
            <AdminPageHeader
                title={
                    view === 'accounts'
                        ? 'Administrator accounts'
                        : 'Roles & permissions'
                }
                icon={KeyRound}
                actions={
                    view === 'accounts' && (
                        <Button
                            className={primaryButton}
                            onClick={(event) =>
                                openDrawer(event, { mode: 'add' })
                            }
                        >
                            <Plus /> Add admin
                        </Button>
                    )
                }
            />

            <div hidden={view !== 'accounts'}>
                <AdminAccounts onOpenDrawer={openDrawer} />
            </div>
            <div hidden={view !== 'permissions'}>
                <AdminRolePermissions />
            </div>
            <AdminAccountDrawer
                drawer={drawer}
                onClose={() => setDrawer(null)}
                onRestoreFocus={(event) => {
                    event.preventDefault();
                    drawerTrigger.current?.focus();
                }}
            />
        </div>
    );
}
