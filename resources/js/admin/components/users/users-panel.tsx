import {
    ArrowDown,
    ArrowDownUp,
    ArrowUp,
    ChevronLeft,
    ChevronRight,
    Clock3,
    Download,
    Eye,
    Pencil,
    Plus,
    Search,
    ShieldCheck,
    Trash2,
    UserRoundCheck,
    UserRoundX,
    Users,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { Dispatch, MouseEvent, SetStateAction } from 'react';
import AdminMetrics from '@/admin/components/ui/admin-metrics';
import AdminPageHeader from '@/admin/components/ui/admin-page-header';
import { toast } from 'sonner';
import { Button } from '@/shared/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/shared/components/ui/dialog';
import { Input } from '@/shared/components/ui/input';
import { cn } from '@/shared/lib/utils';
import {
    formatLastLogin,
    userRoles,
    userStatuses,
} from '@/admin/data/preview-users';
import type {
    PreviewUser,
    UserDraft,
    UserRole,
    UserStatus,
} from '@/admin/data/preview-users';
import {
    PreviewAvatar,
    StatusBadge,
    UserDrawer,
    primaryButton,
} from './user-drawer';
import type { UserDrawerState } from './user-drawer';

type StatusFilter = '' | UserStatus;
type SortColumn = 'name' | 'status' | 'lastLogin';
type Sort = { column: SortColumn; direction: 'ascending' | 'descending' };

type Props = {
    users: PreviewUser[];
    setUsers: Dispatch<SetStateAction<PreviewUser[]>>;
    nextUserId: () => string;
    initialStatus: StatusFilter;
};

const selectClass =
    'h-9 rounded-md border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';
const actionClass = 'size-8 text-muted-foreground';

const sortableColumns = [
    { column: 'name', label: 'User' },
    { column: 'status', label: 'Status' },
    { column: 'lastLogin', label: 'Last sign-in' },
] as const;

function downloadUsers(users: PreviewUser[]) {
    const rows = [
        [
            'User ID',
            'Full name',
            'Email',
            'Phone',
            'Role',
            'Status',
            'Last sign-in',
            'Timezone',
            'Language',
        ],
        ...users.map((user) => [
            user.id,
            user.name,
            user.email,
            user.phone,
            user.role,
            user.status,
            user.lastLogin ?? '',
            user.timezone,
            user.locale,
        ]),
    ];
    const csv = rows
        .map((row) =>
            row
                .map((value) => {
                    const escaped = /^[\t\r\n]|^\s*[=+@-]/u.test(value)
                        ? "'" + value
                        : value;

                    return '"' + escaped.replaceAll('"', '""') + '"';
                })
                .join(','),
        )
        .join('\r\n');
    const url = URL.createObjectURL(
        new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'preview-users.csv';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function UsersPanel({
    users,
    setUsers,
    nextUserId,
    initialStatus,
}: Props) {
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<StatusFilter>(initialStatus);
    const [role, setRole] = useState<'' | UserRole>('');
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);
    const [sort, setSort] = useState<Sort | null>(null);
    const [drawer, setDrawer] = useState<UserDrawerState | null>(null);
    const [userToDelete, setUserToDelete] = useState<PreviewUser | null>(null);
    const actionTrigger = useRef<HTMLButtonElement>(null);
    const addButton = useRef<HTMLButtonElement>(null);

    const needle = search.trim().toLowerCase();
    const filteredUsers = users.filter(
        (user) =>
            (!status || user.status === status) &&
            (!role || user.role === role) &&
            (!needle ||
                [user.name, user.email, user.phone, user.id].some((value) =>
                    value.toLowerCase().includes(needle),
                )),
    );
    if (sort) {
        const { column, direction } = sort;
        const multiplier = direction === 'ascending' ? 1 : -1;
        filteredUsers.sort(
            (first, second) =>
                multiplier *
                (first[column] ?? '').localeCompare(second[column] ?? ''),
        );
    }

    const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    const pageOffset = (currentPage - 1) * pageSize;
    const visibleUsers = filteredUsers.slice(pageOffset, pageOffset + pageSize);
    const selectedUser =
        drawer && 'userId' in drawer
            ? users.find((user) => user.id === drawer.userId)
            : undefined;
    const hasFilters = Boolean(needle || status || role);

    function openDrawer(
        event: MouseEvent<HTMLButtonElement>,
        nextDrawer: UserDrawerState,
    ) {
        actionTrigger.current = event.currentTarget;
        setDrawer(nextDrawer);
    }

    function restoreFocus(event: Event) {
        event.preventDefault();
        if (actionTrigger.current?.isConnected) {
            actionTrigger.current.focus();
        } else {
            addButton.current?.focus();
        }
    }

    function saveUser(draft: UserDraft, userId?: string) {
        if (userId) {
            setUsers((previous) =>
                previous.map((user) =>
                    user.id === userId ? { ...user, ...draft } : user,
                ),
            );
            toast.success('Sample user updated');
        } else {
            const user = { ...draft, id: nextUserId(), lastLogin: null };
            setUsers((previous) => [user, ...previous]);
            clearFilters();
            setSort(null);
            toast.success('Sample user added');
        }
        setDrawer(null);
    }

    function toggleStatus(user: PreviewUser) {
        const updatedStatus = user.status === 'Active' ? 'Suspended' : 'Active';
        setUsers((previous) =>
            previous.map((account) =>
                account.id === user.id
                    ? { ...account, status: updatedStatus }
                    : account,
            ),
        );
        toast.success(
            updatedStatus === 'Active'
                ? 'Sample user activated'
                : 'Sample user suspended',
        );
    }

    function removeUser() {
        if (!userToDelete) return;

        setUsers((previous) =>
            previous.filter((user) => user.id !== userToDelete.id),
        );
        setPage(
            visibleUsers.length === 1
                ? Math.max(1, currentPage - 1)
                : currentPage,
        );
        setUserToDelete(null);
        toast.success('Sample user deleted');
    }

    function clearFilters() {
        setSearch('');
        setStatus('');
        setRole('');
        setPage(1);
    }

    function sortBy(column: SortColumn) {
        setSort({
            column,
            direction:
                sort?.column === column && sort.direction === 'ascending'
                    ? 'descending'
                    : 'ascending',
        });
        setPage(1);
    }

    function sortHeading({ column, label }: (typeof sortableColumns)[number]) {
        const direction = sort?.column === column ? sort.direction : undefined;
        const Icon =
            direction === 'ascending'
                ? ArrowUp
                : direction === 'descending'
                  ? ArrowDown
                  : ArrowDownUp;

        return (
            <th
                scope="col"
                aria-sort={direction}
                className="px-4 py-2.5 text-left first:pl-5"
            >
                <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-sm hover:text-foreground focus-visible:outline-ring"
                    onClick={() => sortBy(column)}
                >
                    {label}
                    <Icon className="size-3 opacity-70" />
                </button>
            </th>
        );
    }

    return (
        <div className="space-y-5 sm:space-y-6">
            <AdminPageHeader
                title="Users"
                icon={Users}
                actions={
                    <Button
                        ref={addButton}
                        className={primaryButton}
                        onClick={(event) => openDrawer(event, { mode: 'add' })}
                    >
                        <Plus /> Add user
                    </Button>
                }
            />

            <AdminMetrics
                items={[
                    {
                        label: 'Total users',
                        icon: Users,
                        count: users.length,
                        tone: 'teal',
                    },
                    {
                        label: 'Active',
                        icon: UserRoundCheck,
                        count: users.filter((user) => user.status === 'Active')
                            .length,
                        tone: 'green',
                    },
                    {
                        label: 'Pending',
                        icon: Clock3,
                        count: users.filter((user) => user.status === 'Pending')
                            .length,
                        tone: 'amber',
                    },
                    {
                        label: 'Suspended',
                        icon: UserRoundX,
                        count: users.filter(
                            (user) => user.status === 'Suspended',
                        ).length,
                        tone: 'red',
                    },
                ]}
            />

            <section
                aria-labelledby="account-directory"
                className="admin-panel overflow-hidden"
            >
                <div className="space-y-4 p-4 sm:px-5">
                    <h2
                        id="account-directory"
                        className="text-base font-semibold tracking-tight"
                    >
                        Account directory
                    </h2>
                    <div className="grid grid-cols-2 gap-2 lg:flex lg:items-center">
                        <label className="relative col-span-2 block min-w-0 flex-1">
                            <span className="sr-only">
                                Search users by name, email, phone, or ID
                            </span>
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                className="pl-9"
                                type="search"
                                placeholder="Search users…"
                                value={search}
                                onChange={(event) => {
                                    setSearch(event.target.value);
                                    setPage(1);
                                }}
                            />
                        </label>
                        <select
                            className={selectClass}
                            aria-label="Filter by status"
                            value={status}
                            onChange={(event) => {
                                setStatus(event.target.value as StatusFilter);
                                setPage(1);
                            }}
                        >
                            <option value="">All statuses</option>
                            {userStatuses.map((option) => (
                                <option key={option}>{option}</option>
                            ))}
                        </select>
                        <select
                            className={selectClass}
                            aria-label="Filter by role"
                            value={role}
                            onChange={(event) => {
                                setRole(event.target.value as '' | UserRole);
                                setPage(1);
                            }}
                        >
                            <option value="">All roles</option>
                            {userRoles.map((option) => (
                                <option key={option}>{option}</option>
                            ))}
                        </select>
                        <Button
                            className="col-span-2 justify-self-start"
                            variant="outline"
                            onClick={() => downloadUsers(filteredUsers)}
                            disabled={filteredUsers.length === 0}
                        >
                            <Download /> Export CSV
                        </Button>
                    </div>
                </div>
                <div
                    className="overflow-x-auto border-y"
                    role="region"
                    aria-label="User accounts table"
                    tabIndex={0}
                >
                    <table className="admin-table w-full min-w-[45rem] border-collapse text-sm">
                        <thead>
                            <tr>
                                {sortHeading(sortableColumns[0])}
                                {sortHeading(sortableColumns[1])}
                                <th
                                    scope="col"
                                    className="px-4 py-2.5 text-left"
                                >
                                    Role
                                </th>
                                {sortHeading(sortableColumns[2])}
                                <th
                                    scope="col"
                                    className="px-5 py-2.5 text-right"
                                >
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {visibleUsers.map((user) => (
                                <tr
                                    key={user.id}
                                    className="transition-colors hover:bg-muted/35"
                                >
                                    <td className="py-3 pr-4 pl-5">
                                        <div className="flex items-center gap-3">
                                            <PreviewAvatar name={user.name} />
                                            <div className="w-52 min-w-0">
                                                <p
                                                    className="truncate font-semibold"
                                                    title={user.name}
                                                >
                                                    {user.name}
                                                </p>
                                                <p
                                                    className="truncate text-xs text-muted-foreground"
                                                    title={user.email}
                                                >
                                                    {user.email}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <StatusBadge status={user.status} />
                                    </td>
                                    <td className="px-4 py-3 text-muted-foreground">
                                        {user.role}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                                        {formatLastLogin(user.lastLogin)}
                                    </td>
                                    <td className="px-5 py-2">
                                        <div className="flex justify-end gap-0.5">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className={actionClass}
                                                title="View user"
                                                aria-label={`View ${user.name}`}
                                                onClick={(event) =>
                                                    openDrawer(event, {
                                                        mode: 'view',
                                                        userId: user.id,
                                                    })
                                                }
                                            >
                                                <Eye />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className={actionClass}
                                                title="Edit user"
                                                aria-label={`Edit ${user.name}`}
                                                onClick={(event) =>
                                                    openDrawer(event, {
                                                        mode: 'edit',
                                                        userId: user.id,
                                                    })
                                                }
                                            >
                                                <Pencil />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className={actionClass}
                                                title={
                                                    user.status === 'Active'
                                                        ? 'Suspend user'
                                                        : 'Activate user'
                                                }
                                                aria-label={`${user.status === 'Active' ? 'Suspend' : 'Activate'} ${user.name}`}
                                                onClick={() =>
                                                    toggleStatus(user)
                                                }
                                            >
                                                {user.status === 'Active' ? (
                                                    <UserRoundX />
                                                ) : (
                                                    <ShieldCheck />
                                                )}
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className={cn(
                                                    actionClass,
                                                    'hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950 dark:hover:text-rose-200',
                                                )}
                                                title="Delete user"
                                                aria-label={`Delete ${user.name}`}
                                                onClick={(event) => {
                                                    actionTrigger.current =
                                                        event.currentTarget;
                                                    setUserToDelete(user);
                                                }}
                                            >
                                                <Trash2 />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {!visibleUsers.length && (
                                <tr>
                                    <td colSpan={5} className="p-0">
                                        <div className="sticky left-0 flex w-[calc(100vw-3rem)] max-w-full flex-col items-center gap-2 px-5 py-10 text-center md:w-full">
                                            <Users className="mb-1 size-6 text-muted-foreground" />
                                            <p className="font-semibold">
                                                {hasFilters
                                                    ? 'No matching users'
                                                    : 'No users yet'}
                                            </p>
                                            {hasFilters ? (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={clearFilters}
                                                >
                                                    Clear filters
                                                </Button>
                                            ) : (
                                                <p className="text-muted-foreground">
                                                    Add a sample user to get
                                                    started.
                                                </p>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs text-muted-foreground sm:px-5">
                    <div className="flex flex-wrap items-center gap-3">
                        <label className="flex items-center gap-2">
                            Rows per page
                            <select
                                className={cn(selectClass, 'h-8')}
                                value={pageSize}
                                onChange={(event) => {
                                    setPageSize(Number(event.target.value));
                                    setPage(1);
                                }}
                            >
                                {[5, 10, 20].map((size) => (
                                    <option key={size}>{size}</option>
                                ))}
                            </select>
                        </label>
                        <p role="status">
                            {filteredUsers.length
                                ? `${pageOffset + 1}–${pageOffset + visibleUsers.length} of ${filteredUsers.length} users`
                                : '0 users'}
                        </p>
                    </div>
                    <div
                        className="flex items-center gap-2"
                        aria-label="User table pagination"
                    >
                        <Button
                            variant="outline"
                            size="icon"
                            className="size-8"
                            aria-label="Previous page"
                            disabled={currentPage <= 1}
                            onClick={() => setPage(currentPage - 1)}
                        >
                            <ChevronLeft />
                        </Button>
                        <span className="min-w-12 text-center tabular-nums">
                            {currentPage} / {totalPages}
                        </span>
                        <Button
                            variant="outline"
                            size="icon"
                            className="size-8"
                            aria-label="Next page"
                            disabled={currentPage >= totalPages}
                            onClick={() => setPage(currentPage + 1)}
                        >
                            <ChevronRight />
                        </Button>
                    </div>
                </div>
            </section>

            <UserDrawer
                drawer={drawer}
                user={selectedUser}
                users={users}
                onClose={() => setDrawer(null)}
                onEdit={(userId) => setDrawer({ mode: 'edit', userId })}
                onToggleStatus={toggleStatus}
                onSave={saveUser}
                onRestoreFocus={restoreFocus}
            />
            <Dialog
                open={userToDelete !== null}
                onOpenChange={(open) => {
                    if (!open) setUserToDelete(null);
                }}
            >
                <DialogContent
                    onCloseAutoFocus={restoreFocus}
                    className="sm:max-w-sm"
                >
                    <DialogHeader>
                        <DialogTitle>Delete sample user?</DialogTitle>
                        <DialogDescription className="wrap-anywhere">
                            {userToDelete?.name} will be removed from the
                            preview for this session.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button variant="destructive" onClick={removeUser}>
                            Delete user
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
