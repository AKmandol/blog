import {
    ChevronLeft,
    ChevronRight,
    Clock3,
    Download,
    Eye,
    Pencil,
    Search,
    ShieldCheck,
    Trash2,
    UserRoundCheck,
    UserRoundX,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import type { MouseEvent } from 'react';
import AdminMetrics from '@/admin/components/ui/admin-metrics';
import type { AdminMetric } from '@/admin/components/ui/admin-metrics';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/shared/components/ui/sheet';
import { cn } from '@/shared/lib/utils';
import { userStatuses } from '@/admin/data/preview-users';
import type { UserStatus } from '@/admin/data/preview-users';
import {
    PreviewAvatar,
    StatusBadge,
    primaryButton,
} from '@/admin/components/users/user-drawer';

export const adminRoles = ['Super Admin', 'Admin', 'Manager'] as const;
export type AdminRole = (typeof adminRoles)[number];

type PreviewAdmin = {
    id: string;
    name: string;
    email: string;
    role: AdminRole;
    status: UserStatus;
    lastLogin: string;
};

const adminAccounts: PreviewAdmin[] = [
    {
        id: 'ADM-003',
        name: 'Demo Manager',
        email: 'manager@example.test',
        role: 'Manager',
        status: 'Active',
        lastLogin: 'Never',
    },
    {
        id: 'ADM-002',
        name: 'Demo Administrator',
        email: 'admin@example.test',
        role: 'Admin',
        status: 'Active',
        lastLogin: 'Dec 17, 2026, 5:35 PM',
    },
    {
        id: 'ADM-001',
        name: 'Demo Super Admin',
        email: 'owner@example.test',
        role: 'Super Admin',
        status: 'Active',
        lastLogin: 'Dec 18, 2026, 1:52 AM',
    },
];

const statusSummary = [
    {
        status: 'Active',
        icon: UserRoundCheck,
        tone: 'green',
    },
    {
        status: 'Pending',
        icon: Clock3,
        tone: 'amber',
    },
    {
        status: 'Suspended',
        icon: UserRoundX,
        tone: 'red',
    },
] as const;

const accountStats: AdminMetric[] = [
    {
        label: 'Total admins',
        count: adminAccounts.length,
        icon: Users,
        tone: 'teal',
    },
    ...statusSummary.map(({ status, icon, tone }) => ({
        label: status,
        count: adminAccounts.filter((account) => account.status === status)
            .length,
        icon,
        tone,
    })),
];

const tableColumns = [
    'Name',
    'Email',
    'Role',
    'Status',
    'Last sign-in',
    'Timezone',
    'Actions',
];
const timezone = 'Asia/Dhaka';
const selectClass =
    'h-9 rounded-md border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

export type AdminAccountDrawerState =
    | { mode: 'add' }
    | { mode: 'view' | 'edit'; account: PreviewAdmin };

type AccountsProps = {
    onOpenDrawer: (
        event: MouseEvent<HTMLButtonElement>,
        drawer: AdminAccountDrawerState,
    ) => void;
};

function RoleBadge({ role }: { role: AdminRole }) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs leading-none font-semibold whitespace-nowrap',
                role === 'Super Admin'
                    ? 'bg-violet-50 text-violet-800 dark:bg-violet-950 dark:text-violet-200'
                    : 'bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200',
            )}
        >
            {role === 'Super Admin' && <ShieldCheck className="size-3" />}
            {role}
        </span>
    );
}

export function AdminAccounts({ onOpenDrawer }: AccountsProps) {
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [role, setRole] = useState('');
    const query = search.trim().toLowerCase();
    const accounts = adminAccounts.filter(
        (account) =>
            (!status || account.status === status) &&
            (!role || account.role === role) &&
            [account.name, account.email, account.id].some((value) =>
                value.toLowerCase().includes(query),
            ),
    );

    function clearFilters() {
        setSearch('');
        setStatus('');
        setRole('');
    }

    return (
        <div className="space-y-4">
            <AdminMetrics items={accountStats} />

            <section
                aria-label="Admin accounts"
                className="admin-panel overflow-hidden"
            >
                <div className="grid grid-cols-2 gap-2.5 border-b p-3 sm:p-4 xl:flex xl:items-center">
                    <label className="relative col-span-2 min-w-0 flex-1">
                        <span className="sr-only">
                            Search by name, email, or admin ID
                        </span>
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Search name, email, or admin ID"
                            className="bg-background pl-9"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </label>
                    <select
                        className={selectClass}
                        aria-label="Filter administrators by status"
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                    >
                        <option value="">All statuses</option>
                        {userStatuses.map((option) => (
                            <option key={option}>{option}</option>
                        ))}
                    </select>
                    <select
                        className={selectClass}
                        aria-label="Filter administrators by role"
                        value={role}
                        onChange={(event) => setRole(event.target.value)}
                    >
                        <option value="">All roles</option>
                        {adminRoles.map((option) => (
                            <option key={option}>{option}</option>
                        ))}
                    </select>
                    <Button
                        variant="outline"
                        disabled
                        className="col-span-2 justify-self-start"
                    >
                        <Download /> Download CSV
                    </Button>
                </div>
                {accounts.length > 0 ? (
                    <div
                        className="overflow-x-auto"
                        role="region"
                        aria-label="Administrator table"
                        tabIndex={0}
                    >
                        <table className="admin-table w-full min-w-[52rem] text-left text-sm">
                            <thead>
                                <tr>
                                    {tableColumns.map((column) => (
                                        <th
                                            scope="col"
                                            key={column}
                                            className="px-3 py-3 whitespace-nowrap first:pl-4 last:pr-4 last:text-right"
                                        >
                                            {column}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {accounts.map((account) => (
                                    <tr
                                        key={account.id}
                                        className="transition-colors hover:bg-muted/35"
                                    >
                                        <th
                                            scope="row"
                                            className="py-3 pr-3 pl-4 font-semibold whitespace-nowrap"
                                        >
                                            <div className="flex items-center gap-3">
                                                <PreviewAvatar
                                                    name={account.name}
                                                />
                                                {account.name}
                                            </div>
                                        </th>
                                        <td className="px-3 py-3 text-muted-foreground">
                                            {account.email}
                                        </td>
                                        <td className="px-3 py-3">
                                            <RoleBadge role={account.role} />
                                        </td>
                                        <td className="px-3 py-3">
                                            <StatusBadge
                                                status={account.status}
                                            />
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap">
                                            {account.lastLogin}
                                        </td>
                                        <td className="px-3 py-3">
                                            <span className="block whitespace-nowrap">
                                                {timezone}
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                EN
                                            </span>
                                        </td>
                                        <td className="py-3 pr-4 pl-3">
                                            <div className="flex justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8"
                                                    aria-label={`View ${account.name}`}
                                                    onClick={(event) =>
                                                        onOpenDrawer(event, {
                                                            mode: 'view',
                                                            account,
                                                        })
                                                    }
                                                >
                                                    <Eye />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 text-teal-800 dark:text-teal-300"
                                                    aria-label={`Edit ${account.name}`}
                                                    disabled={
                                                        account.role ===
                                                        'Super Admin'
                                                    }
                                                    onClick={(event) =>
                                                        onOpenDrawer(event, {
                                                            mode: 'edit',
                                                            account,
                                                        })
                                                    }
                                                >
                                                    <Pencil />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 text-rose-700 dark:text-rose-300"
                                                    aria-label={`Remove ${account.name}`}
                                                    disabled
                                                >
                                                    <Trash2 />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-3 p-9 text-center">
                        <p className="text-sm font-medium">
                            No administrators match your filters.
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={clearFilters}
                        >
                            Clear filters
                        </Button>
                    </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-t px-3 py-3 text-xs text-muted-foreground sm:px-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <label className="flex items-center gap-2">
                            Rows per page
                            <select
                                className={cn(selectClass, 'h-8')}
                                defaultValue="5"
                            >
                                {[5, 10, 20].map((count) => (
                                    <option key={count}>{count}</option>
                                ))}
                            </select>
                        </label>
                        <span role="status">
                            {accounts.length}{' '}
                            {accounts.length === 1
                                ? 'administrator'
                                : 'administrators'}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            className="size-8"
                            disabled
                            aria-label="Previous page"
                        >
                            <ChevronLeft />
                        </Button>
                        <span className="min-w-9 text-center tabular-nums">
                            {accounts.length ? '1 / 1' : '0 / 0'}
                        </span>
                        <Button
                            variant="outline"
                            size="icon"
                            className="size-8"
                            disabled
                            aria-label="Next page"
                        >
                            <ChevronRight />
                        </Button>
                    </div>
                </div>
            </section>
        </div>
    );
}

type DrawerProps = {
    drawer: AdminAccountDrawerState | null;
    onClose: () => void;
    onRestoreFocus: (event: Event) => void;
};

export function AdminAccountDrawer({
    drawer,
    onClose,
    onRestoreFocus,
}: DrawerProps) {
    const account = drawer && 'account' in drawer ? drawer.account : undefined;
    const isView = drawer?.mode === 'view';
    const isEdit = drawer?.mode === 'edit';

    return (
        <Sheet
            open={drawer !== null}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <SheetContent
                side="right"
                onCloseAutoFocus={onRestoreFocus}
                className="w-full gap-0 bg-card sm:max-w-lg [&>button]:top-5 [&>button]:right-5 [&>button]:grid [&>button]:size-8 [&>button]:place-items-center [&>button]:rounded-md"
            >
                <SheetHeader className="border-b px-5 py-5 pr-16 sm:px-6 sm:pr-16">
                    <SheetTitle className="text-xl tracking-tight">
                        {isView
                            ? 'Administrator details'
                            : isEdit
                              ? 'Edit administrator'
                              : 'Add administrator'}
                    </SheetTitle>
                    <SheetDescription>
                        {isView
                            ? 'Sample account information.'
                            : 'Form preview for administrator access.'}
                    </SheetDescription>
                </SheetHeader>

                {isView && account ? (
                    <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
                        <div className="flex items-center gap-3 rounded-lg border bg-muted/40 p-4">
                            <PreviewAvatar name={account.name} />
                            <div className="min-w-0 flex-1">
                                <h3 className="font-semibold wrap-anywhere">
                                    {account.name}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    {account.id}
                                </p>
                            </div>
                            <StatusBadge status={account.status} />
                        </div>
                        <dl className="divide-y text-sm">
                            {[
                                ['Email', account.email],
                                ['Role', account.role],
                                ['Timezone', timezone],
                                ['Locale', 'en'],
                                ['Last sign-in', account.lastLogin],
                            ].map(([label, value]) => (
                                <div
                                    key={label}
                                    className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3 py-3"
                                >
                                    <dt className="text-muted-foreground">
                                        {label}
                                    </dt>
                                    <dd className="font-medium wrap-anywhere">
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                ) : (
                    <div
                        key={account?.id ?? 'new-admin'}
                        className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6"
                    >
                        {[
                            {
                                id: 'admin-name',
                                label: 'Full name',
                                placeholder: 'Administrator name',
                                type: 'text',
                                value: account?.name,
                            },
                            {
                                id: 'admin-email',
                                label: 'Email address',
                                placeholder: 'admin@example.test',
                                type: 'email',
                                value: account?.email,
                            },
                            {
                                id: 'admin-phone',
                                label: 'Phone number',
                                placeholder: 'Optional',
                                type: 'tel',
                            },
                        ].map(({ id, label, placeholder, type, value }) => (
                            <div key={id} className="space-y-2">
                                <Label htmlFor={id}>{label}</Label>
                                <Input
                                    id={id}
                                    type={type}
                                    placeholder={placeholder}
                                    defaultValue={value}
                                    className="bg-background"
                                />
                            </div>
                        ))}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label htmlFor="admin-role">Role</Label>
                                <select
                                    id="admin-role"
                                    className={cn(selectClass, 'w-full')}
                                    defaultValue={account?.role ?? 'Admin'}
                                >
                                    {adminRoles.map((option) => (
                                        <option key={option}>{option}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="admin-status">Status</Label>
                                <select
                                    id="admin-status"
                                    className={cn(selectClass, 'w-full')}
                                    defaultValue={account?.status ?? 'Active'}
                                >
                                    {userStatuses.map((option) => (
                                        <option key={option}>{option}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="min-w-0 space-y-2">
                                <Label htmlFor="admin-timezone">Timezone</Label>
                                <Input
                                    id="admin-timezone"
                                    defaultValue={timezone}
                                    className="bg-background"
                                />
                            </div>
                            <div className="min-w-0 space-y-2">
                                <Label htmlFor="admin-locale">Locale</Label>
                                <Input
                                    id="admin-locale"
                                    defaultValue="en"
                                    className="bg-background"
                                />
                            </div>
                        </div>

                        <fieldset className="space-y-3 rounded-lg border bg-muted/25 px-3 pt-1 pb-3 sm:px-4">
                            <legend className="px-1 text-sm font-semibold">
                                {isEdit
                                    ? 'Change password'
                                    : 'Initial password'}
                            </legend>
                            <p className="text-xs text-muted-foreground">
                                Password fields are disabled in the design
                                preview.
                            </p>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="min-w-0 space-y-2">
                                    <Label htmlFor="admin-password">
                                        New password
                                    </Label>
                                    <Input
                                        id="admin-password"
                                        type="password"
                                        disabled
                                        className="bg-background"
                                    />
                                </div>
                                <div className="min-w-0 space-y-2">
                                    <Label htmlFor="admin-password-confirmation">
                                        Confirm password
                                    </Label>
                                    <Input
                                        id="admin-password-confirmation"
                                        type="password"
                                        disabled
                                        className="bg-background"
                                    />
                                </div>
                            </div>
                        </fieldset>
                    </div>
                )}
                <SheetFooter className="flex-row justify-end border-t bg-muted/25 px-5 py-4 sm:px-6">
                    <SheetClose asChild>
                        <Button variant="outline">
                            {isView ? 'Close' : 'Cancel'}
                        </Button>
                    </SheetClose>
                    {!isView && (
                        <Button className={primaryButton} disabled>
                            {isEdit ? 'Save changes' : 'Add administrator'}
                        </Button>
                    )}
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
