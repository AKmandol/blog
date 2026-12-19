import { useForm } from '@inertiajs/react';
import {
    Clock,
    Download,
    Eye,
    Pencil,
    Search,
    Trash2,
    UserCheck,
    Users,
    UserX,
} from 'lucide-react';
import { useContext, useState } from 'react';
import type { FormEvent, MouseEvent, ReactNode } from 'react';
import AdminMetrics from '@/admin/components/ui/admin-metrics';
import { AdminTableSkeletonRows } from '@/admin/components/ui/admin-loading';
import { AdminTableLoadingContext } from '@/admin/hooks/use-admin-navigation';
import { PreviewAvatar } from '@/admin/components/users/user-drawer';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/shared/components/ui/sheet';
import { downloadCsv } from '@/shared/lib/csv';
import { assign, destroy, store, update } from '@/routes/admin/access';

const statusLabels = {
    active: 'Active',
    pending: 'Pending',
    suspended: 'Suspended',
};
type Status = keyof typeof statusLabels;
const statusColors: Record<Status, string> = {
    active: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
    pending: 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
    suspended: 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-200',
};
const selectClass =
    'h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground';
const columns = [
    'Name',
    'Email',
    'Role',
    'Status',
    'Last sign-in',
    'Timezone',
    'Actions',
];

export type Account = {
    id: number;
    name: string;
    email: string;
    role: string;
    roleId: number;
    status: Status;
    timezone: string;
    locale: string;
    phone: string | null;
    verified: boolean;
    lastLogin: string | null;
    canEdit: boolean;
    canRemove: boolean;
};

export type RoleOption = { id: number; name: string; assignable: boolean };
export type Drawer = (
    | { mode: 'create' | 'assign'; account?: never }
    | { mode: 'view' | 'edit' | 'remove'; account: Account }
) & { trigger?: HTMLButtonElement };

function lastLogin(account: Account) {
    return account.lastLogin
        ? new Intl.DateTimeFormat('en', {
              dateStyle: 'medium',
              timeStyle: 'short',
              timeZone: account.timezone,
          }).format(new Date(account.lastLogin))
        : 'Never';
}

export function AdminAccounts({
    accounts,
    roles,
    onOpen,
}: {
    accounts: Account[];
    roles: RoleOption[];
    onOpen: (event: MouseEvent<HTMLButtonElement>, drawer: Drawer) => void;
}) {
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [role, setRole] = useState('');
    const [page, setPage] = useState(1);
    const loading = useContext(AdminTableLoadingContext);
    const query = search.trim().toLowerCase();
    const filtered = accounts.filter(
        (account) =>
            (!role || String(account.roleId) === role) &&
            (!status || account.status === status) &&
            [account.name, account.email, String(account.id)].some((value) =>
                value.toLowerCase().includes(query),
            ),
    );
    const pageSize = 10;
    const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const currentPage = Math.min(page, pages);
    const visible = filtered.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize,
    );

    return (
        <div className="space-y-4">
            <AdminMetrics
                items={[
                    {
                        label: 'Total admins',
                        count: accounts.length,
                        icon: Users,
                        tone: 'teal',
                    },
                    {
                        label: 'Active',
                        count: accounts.filter(
                            (account) => account.status === 'active',
                        ).length,
                        icon: UserCheck,
                        tone: 'green',
                    },
                    {
                        label: 'Pending',
                        count: accounts.filter(
                            (account) => account.status === 'pending',
                        ).length,
                        icon: Clock,
                        tone: 'amber',
                    },
                    {
                        label: 'Suspended',
                        count: accounts.filter(
                            (account) => account.status === 'suspended',
                        ).length,
                        icon: UserX,
                        tone: 'red',
                    },
                ]}
            />
            <section
                aria-label="Administrator accounts"
                className="admin-panel overflow-hidden"
            >
                <div className="grid grid-cols-2 gap-2.5 border-b p-4 lg:flex">
                    <label className="relative col-span-2 flex-1">
                        <span className="sr-only">Search administrators</span>
                        <Search
                            aria-hidden="true"
                            className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
                        />
                        <Input
                            type="search"
                            placeholder="Search name, email, or ID"
                            value={search}
                            className="pl-9"
                            onChange={(event) => {
                                setSearch(event.target.value);
                                setPage(1);
                            }}
                        />
                    </label>
                    <select
                        className={selectClass + ' lg:w-auto'}
                        aria-label="Status filter"
                        value={status}
                        onChange={(event) => {
                            setStatus(event.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All statuses</option>
                        {Object.entries(statusLabels).map(([value, text]) => (
                            <option key={value} value={value}>
                                {text}
                            </option>
                        ))}
                    </select>
                    <select
                        className={selectClass + ' lg:w-auto'}
                        aria-label="Role filter"
                        value={role}
                        onChange={(event) => {
                            setRole(event.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All roles</option>
                        {roles.map((option) => (
                            <option key={option.id} value={option.id}>
                                {option.name}
                            </option>
                        ))}
                    </select>
                    <Button
                        variant="outline"
                        disabled={loading || filtered.length === 0}
                        onClick={() =>
                            downloadCsv(
                                'administrators.csv',
                                columns.slice(0, -1),
                                filtered.map((account) => [
                                    account.name,
                                    account.email,
                                    account.role,
                                    statusLabels[account.status],
                                    account.lastLogin ?? '',
                                    account.timezone,
                                ]),
                            )
                        }
                    >
                        <Download /> Download CSV
                    </Button>
                </div>
                <div className="overflow-x-auto">
                    <table className="admin-table w-full min-w-[52rem] text-left text-sm">
                        <thead>
                            <tr>
                                {columns.map((column) => (
                                    <th
                                        key={column}
                                        scope="col"
                                        className="px-4 py-3 last:text-right"
                                    >
                                        {column}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y" aria-busy={loading}>
                            {loading && (
                                <AdminTableSkeletonRows
                                    columns={columns.length}
                                />
                            )}
                            {!loading && visible.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={columns.length}
                                        className="p-8 text-center text-muted-foreground"
                                    >
                                        No matching administrators.
                                    </td>
                                </tr>
                            )}
                            {!loading &&
                                visible.map((account) => (
                                    <tr
                                        key={account.id}
                                        className="hover:bg-muted/35"
                                    >
                                        <th scope="row" className="px-4 py-3">
                                            <span className="flex items-center gap-2 whitespace-nowrap">
                                                <PreviewAvatar
                                                    name={account.name}
                                                />{' '}
                                                {account.name}
                                            </span>
                                        </th>
                                        <td className="px-4 py-3">
                                            {account.email}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            {account.role}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={
                                                    'rounded-full px-2.5 py-1 text-xs font-semibold ' +
                                                    statusColors[account.status]
                                                }
                                            >
                                                {statusLabels[account.status]}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            {lastLogin(account)}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            {account.timezone}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    aria-label={
                                                        'View ' + account.name
                                                    }
                                                    onClick={(event) =>
                                                        onOpen(event, {
                                                            mode: 'view',
                                                            account,
                                                        })
                                                    }
                                                >
                                                    <Eye />
                                                </Button>
                                                {account.canEdit && (
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        aria-label={
                                                            'Edit ' +
                                                            account.name
                                                        }
                                                        onClick={(event) =>
                                                            onOpen(event, {
                                                                mode: 'edit',
                                                                account,
                                                            })
                                                        }
                                                    >
                                                        <Pencil />
                                                    </Button>
                                                )}
                                                {account.canRemove && (
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        aria-label={
                                                            'Revoke access for ' +
                                                            account.name
                                                        }
                                                        onClick={(event) =>
                                                            onOpen(event, {
                                                                mode: 'remove',
                                                                account,
                                                            })
                                                        }
                                                    >
                                                        <Trash2 className="text-destructive" />
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t p-4 text-sm">
                    <p className="text-muted-foreground">
                        {filtered.length} matching administrators
                    </p>
                    {pages > 1 && (
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage === 1}
                                onClick={() => setPage(currentPage - 1)}
                            >
                                Previous
                            </Button>
                            <span>
                                {currentPage} / {pages}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage === pages}
                                onClick={() => setPage(currentPage + 1)}
                            >
                                Next
                            </Button>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

export function AdminAccountDrawer({
    drawer,
    roles,
    onClose,
}: {
    drawer: Drawer | null;
    roles: RoleOption[];
    onClose: () => void;
}) {
    const titles = {
        create: 'Add administrator',
        assign: 'Grant administrator access',
        edit: 'Edit administrator',
        view: 'Administrator details',
        remove: 'Revoke administrator access',
    };

    return (
        <Sheet
            open={drawer !== null}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            {drawer && (
                <SheetContent
                    className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-lg"
                    onCloseAutoFocus={(event) => {
                        if (drawer.trigger?.isConnected) {
                            event.preventDefault();
                            drawer.trigger.focus();
                        }
                    }}
                >
                    <SheetHeader className="border-b p-5">
                        <SheetTitle>{titles[drawer.mode]}</SheetTitle>
                        <SheetDescription>
                            {drawer.mode === 'assign'
                                ? 'Enter the email of an existing verified user. They will sign in with their current password.'
                                : (drawer.account?.email ??
                                  'Choose an administrator role and set an initial password.')}
                        </SheetDescription>
                    </SheetHeader>
                    {drawer.mode === 'view' && (
                        <dl className="space-y-3 p-5 text-sm">
                            {[
                                ['Name', drawer.account.name],
                                ['Role', drawer.account.role],
                                ['Status', statusLabels[drawer.account.status]],
                                [
                                    'Email verified',
                                    drawer.account.verified ? 'Yes' : 'No',
                                ],
                                ['Phone', drawer.account.phone ?? 'None'],
                                ['Timezone', drawer.account.timezone],
                                ['Language', drawer.account.locale],
                                ['Last sign-in', lastLogin(drawer.account)],
                            ].map(([label, value]) => (
                                <div
                                    className="grid grid-cols-2 gap-3 border-b pb-2"
                                    key={label}
                                >
                                    <dt className="text-muted-foreground">
                                        {label}
                                    </dt>
                                    <dd>{value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                    {drawer.mode === 'remove' && (
                        <RevokeAccount
                            account={drawer.account}
                            onClose={onClose}
                        />
                    )}
                    {drawer.mode === 'assign' && (
                        <AssignAccount
                            roles={roles.filter((role) => role.assignable)}
                            onClose={onClose}
                        />
                    )}
                    {(drawer.mode === 'edit' || drawer.mode === 'create') && (
                        <AccountForm
                            key={drawer.account?.id ?? 'new'}
                            account={drawer.account}
                            roles={roles.filter((role) => role.assignable)}
                            onClose={onClose}
                        />
                    )}
                </SheetContent>
            )}
        </Sheet>
    );
}

function Field({
    label,
    name,
    error,
    children,
}: {
    label: string;
    name: string;
    error?: string;
    children: ReactNode;
}) {
    return (
        <div className="space-y-1.5">
            <Label htmlFor={name}>{label}</Label>
            {children}
            {error && (
                <p role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
}

function AssignAccount({
    roles,
    onClose,
}: {
    roles: RoleOption[];
    onClose: () => void;
}) {
    const form = useForm({ email: '', role_id: String(roles[0]?.id ?? '') });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.submit(assign(), { preserveScroll: true, onSuccess: onClose });
    }

    return (
        <form onSubmit={submit} className="flex flex-1 flex-col">
            <div className="space-y-4 p-5">
                <Field
                    name="assign-email"
                    label="Verified email address"
                    error={form.errors.email}
                >
                    <Input
                        id="assign-email"
                        type="email"
                        required
                        value={form.data.email}
                        onChange={(event) =>
                            form.setData('email', event.target.value)
                        }
                    />
                </Field>
                <Field
                    name="assign-role"
                    label="Role"
                    error={form.errors.role_id}
                >
                    <select
                        id="assign-role"
                        className={selectClass}
                        required
                        value={form.data.role_id}
                        onChange={(event) =>
                            form.setData('role_id', event.target.value)
                        }
                    >
                        {roles.map((role) => (
                            <option key={role.id} value={role.id}>
                                {role.name}
                            </option>
                        ))}
                    </select>
                </Field>
            </div>
            <SheetFooter className="mt-auto border-t p-5">
                <Button type="button" variant="outline" onClick={onClose}>
                    Cancel
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? 'Granting…' : 'Grant access'}
                </Button>
            </SheetFooter>
        </form>
    );
}

function AccountForm({
    account,
    roles,
    onClose,
}: {
    account?: Account;
    roles: RoleOption[];
    onClose: () => void;
}) {
    const form = useForm({
        name: account?.name ?? '',
        email: account?.email ?? '',
        phone: account?.phone ?? '',
        role_id: String(account?.roleId ?? roles[0]?.id ?? ''),
        status: account?.status ?? 'active',
        timezone: account?.timezone ?? 'Asia/Dhaka',
        locale: account?.locale ?? 'en',
        password: '',
        password_confirmation: '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.submit(account ? update(account.id) : store(), {
            preserveScroll: true,
            onSuccess: onClose,
            onError: () => form.reset('password', 'password_confirmation'),
        });
    }

    return (
        <form onSubmit={submit} className="flex flex-1 flex-col">
            <div className="space-y-4 p-5">
                <Field name="name" label="Full name" error={form.errors.name}>
                    <Input
                        id="name"
                        required
                        value={form.data.name}
                        onChange={(event) =>
                            form.setData('name', event.target.value)
                        }
                    />
                </Field>
                <Field
                    name="email"
                    label="Email address"
                    error={form.errors.email}
                >
                    <Input
                        id="email"
                        type="email"
                        required
                        value={form.data.email}
                        onChange={(event) =>
                            form.setData('email', event.target.value)
                        }
                    />
                </Field>
                <Field
                    name="phone"
                    label="Phone number"
                    error={form.errors.phone}
                >
                    <Input
                        id="phone"
                        type="tel"
                        value={form.data.phone}
                        onChange={(event) =>
                            form.setData('phone', event.target.value)
                        }
                    />
                </Field>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Field name="role" label="Role" error={form.errors.role_id}>
                        <select
                            id="role"
                            className={selectClass}
                            required
                            value={form.data.role_id}
                            onChange={(event) =>
                                form.setData('role_id', event.target.value)
                            }
                        >
                            {roles.map((role) => (
                                <option key={role.id} value={role.id}>
                                    {role.name}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field
                        name="status"
                        label="Status"
                        error={form.errors.status}
                    >
                        <select
                            id="status"
                            className={selectClass}
                            value={form.data.status}
                            onChange={(event) =>
                                form.setData(
                                    'status',
                                    event.target.value as Status,
                                )
                            }
                        >
                            {Object.entries(statusLabels).map(
                                ([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ),
                            )}
                        </select>
                    </Field>
                    <Field
                        name="timezone"
                        label="Timezone"
                        error={form.errors.timezone}
                    >
                        <Input
                            id="timezone"
                            required
                            value={form.data.timezone}
                            onChange={(event) =>
                                form.setData('timezone', event.target.value)
                            }
                        />
                    </Field>
                    <Field
                        name="locale"
                        label="Language"
                        error={form.errors.locale}
                    >
                        <select
                            id="locale"
                            className={selectClass}
                            value={form.data.locale}
                            onChange={(event) =>
                                form.setData('locale', event.target.value)
                            }
                        >
                            <option value="en">English</option>
                            <option value="bn">Bangla</option>
                        </select>
                    </Field>
                </div>
                <fieldset className="grid gap-3 rounded-lg border p-3">
                    <legend className="px-1 text-sm font-medium">
                        {account
                            ? 'Change password (optional)'
                            : 'Initial password'}
                    </legend>
                    <Field
                        name="password"
                        label="Password (12+ characters)"
                        error={form.errors.password}
                    >
                        <Input
                            id="password"
                            type="password"
                            autoComplete="new-password"
                            required={!account}
                            minLength={12}
                            maxLength={72}
                            value={form.data.password}
                            onChange={(event) =>
                                form.setData('password', event.target.value)
                            }
                        />
                    </Field>
                    <Field
                        name="password-confirmation"
                        label="Confirm password"
                    >
                        <Input
                            id="password-confirmation"
                            type="password"
                            autoComplete="new-password"
                            required={!account || form.data.password.length > 0}
                            value={form.data.password_confirmation}
                            onChange={(event) =>
                                form.setData(
                                    'password_confirmation',
                                    event.target.value,
                                )
                            }
                        />
                    </Field>
                </fieldset>
            </div>
            <SheetFooter className="mt-auto border-t p-5">
                <Button type="button" variant="outline" onClick={onClose}>
                    Cancel
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? 'Saving…'
                        : account
                          ? 'Save changes'
                          : 'Add administrator'}
                </Button>
            </SheetFooter>
        </form>
    );
}

function RevokeAccount({
    account,
    onClose,
}: {
    account: Account;
    onClose: () => void;
}) {
    const form = useForm({});

    return (
        <div className="p-5">
            <p className="mb-4 text-sm">
                Revoke access for {account.name}? Their user account and
                comments will be kept.
            </p>
            <div className="flex gap-2">
                <Button variant="outline" onClick={onClose}>
                    Cancel
                </Button>
                <Button
                    variant="destructive"
                    disabled={form.processing}
                    onClick={() =>
                        form.submit(destroy(account.id), {
                            preserveScroll: true,
                            onSuccess: onClose,
                        })
                    }
                >
                    {form.processing ? 'Revoking…' : 'Revoke access'}
                </Button>
            </div>
        </div>
    );
}
