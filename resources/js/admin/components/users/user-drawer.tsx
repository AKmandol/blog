import { Pencil, ShieldCheck, UserRoundX } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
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
import { useInitials } from '@/shared/hooks/use-initials';
import { cn } from '@/shared/lib/utils';
import {
    formatLastLogin,
    newUserDraft,
    userRoles,
    userStatuses,
} from '@/admin/data/preview-users';
import type {
    PreviewUser,
    UserDraft,
    UserStatus,
} from '@/admin/data/preview-users';

const statusStyles: Record<UserStatus, string> = {
    Active: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
    Pending: 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
    Suspended: 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-200',
};

export function StatusBadge({ status }: { status: UserStatus }) {
    return (
        <span
            className={cn(
                'inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs leading-none font-semibold',
                statusStyles[status],
            )}
        >
            <span className="size-1.5 rounded-full bg-current" />
            {status}
        </span>
    );
}

export function PreviewAvatar({ name }: { name: string }) {
    const getInitials = useInitials();

    return (
        <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-lg bg-teal-100/75 text-xs font-bold text-teal-900 dark:bg-teal-950 dark:text-teal-200"
        >
            {getInitials(name)}
        </span>
    );
}

export type UserDrawerState =
    | { mode: 'add' }
    | { mode: 'view' | 'edit'; userId: string };

type DrawerProps = {
    drawer: UserDrawerState | null;
    user: PreviewUser | undefined;
    users: PreviewUser[];
    onClose: () => void;
    onEdit: (userId: string) => void;
    onToggleStatus: (user: PreviewUser) => void;
    onSave: (draft: UserDraft, userId?: string) => void;
    onRestoreFocus: (event: Event) => void;
};

const selectClass =
    'h-9 w-full rounded-md border border-input bg-transparent px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30';
export const primaryButton = 'font-semibold';

function UserForm({
    user,
    users,
    onSave,
}: Pick<DrawerProps, 'user' | 'users' | 'onSave'>) {
    const [draft, setDraft] = useState<UserDraft>(user ?? newUserDraft);
    const [formError, setFormError] = useState<{
        field: 'name' | 'email';
        message: string;
    }>();

    function updateField<Field extends keyof UserDraft>(
        field: Field,
        value: UserDraft[Field],
    ) {
        setDraft((previous) => ({ ...previous, [field]: value }));
        setFormError(undefined);
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const name = draft.name.trim();
        const email = draft.email.trim().toLowerCase();

        if (!name) {
            setFormError({ field: 'name', message: 'Enter a full name.' });
            return;
        }

        if (
            users.some(
                (account) => account.id !== user?.id && account.email === email,
            )
        ) {
            setFormError({
                field: 'email',
                message: 'A sample user already has this email address.',
            });
            return;
        }

        onSave(
            {
                name,
                email,
                phone: draft.phone.trim(),
                role: draft.role,
                status: draft.status,
                timezone: draft.timezone,
                locale: draft.locale,
            },
            user?.id,
        );
    }

    return (
        <form
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={submit}
            autoComplete="off"
        >
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
                <div className="space-y-2">
                    <Label htmlFor="preview-name">Full name</Label>
                    <Input
                        id="preview-name"
                        value={draft.name}
                        onChange={(event) =>
                            updateField('name', event.target.value)
                        }
                        placeholder="Ayesha Rahman"
                        maxLength={120}
                        required
                        aria-invalid={formError?.field === 'name'}
                        aria-describedby={
                            formError?.field === 'name'
                                ? 'preview-form-error'
                                : undefined
                        }
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="preview-email">Email</Label>
                    <Input
                        id="preview-email"
                        type="email"
                        value={draft.email}
                        onChange={(event) =>
                            updateField('email', event.target.value)
                        }
                        placeholder="ayesha@example.test"
                        maxLength={254}
                        required
                        aria-invalid={formError?.field === 'email'}
                        aria-describedby={
                            formError?.field === 'email'
                                ? 'preview-form-error'
                                : undefined
                        }
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="preview-phone">
                        Phone{' '}
                        <span className="text-muted-foreground">
                            (optional)
                        </span>
                    </Label>
                    <Input
                        id="preview-phone"
                        type="tel"
                        value={draft.phone}
                        onChange={(event) =>
                            updateField('phone', event.target.value)
                        }
                        placeholder="+880"
                        maxLength={32}
                    />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="preview-role">Role</Label>
                        <select
                            id="preview-role"
                            className={selectClass}
                            value={draft.role}
                            onChange={(event) =>
                                updateField(
                                    'role',
                                    event.target.value as UserDraft['role'],
                                )
                            }
                        >
                            {userRoles.map((role) => (
                                <option key={role}>{role}</option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="preview-status">Status</Label>
                        <select
                            id="preview-status"
                            className={selectClass}
                            value={draft.status}
                            onChange={(event) =>
                                updateField(
                                    'status',
                                    event.target.value as UserStatus,
                                )
                            }
                        >
                            {userStatuses.map((status) => (
                                <option key={status}>{status}</option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="preview-timezone">Timezone</Label>
                        <select
                            id="preview-timezone"
                            className={selectClass}
                            value={draft.timezone}
                            onChange={(event) =>
                                updateField('timezone', event.target.value)
                            }
                        >
                            {[
                                'Asia/Dhaka',
                                'Asia/Kolkata',
                                'Europe/London',
                                'America/New_York',
                                'UTC',
                            ].map((timezone) => (
                                <option key={timezone}>{timezone}</option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="preview-locale">Language</Label>
                        <select
                            id="preview-locale"
                            className={selectClass}
                            value={draft.locale}
                            onChange={(event) =>
                                updateField('locale', event.target.value)
                            }
                        >
                            <option value="en">English</option>
                            <option value="bn">Bangla</option>
                        </select>
                    </div>
                </div>
                {formError && (
                    <p
                        id="preview-form-error"
                        role="alert"
                        className="text-sm text-red-700 dark:text-red-300"
                    >
                        {formError.message}
                    </p>
                )}
            </div>
            <SheetFooter className="flex-row justify-end border-t px-5 py-4 sm:px-6">
                <SheetClose asChild>
                    <Button type="button" variant="outline">
                        Cancel
                    </Button>
                </SheetClose>
                <Button type="submit" className={primaryButton}>
                    {user ? 'Save changes' : 'Add user'}
                </Button>
            </SheetFooter>
        </form>
    );
}

export function UserDrawer({
    drawer,
    user,
    users,
    onClose,
    onEdit,
    onToggleStatus,
    onSave,
    onRestoreFocus,
}: DrawerProps) {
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
                className="w-full gap-0 sm:max-w-md"
            >
                <SheetHeader className="border-b px-5 py-5 pr-12 sm:px-6 sm:pr-12">
                    <SheetTitle className="text-xl tracking-tight">
                        {drawer?.mode === 'view'
                            ? 'User details'
                            : drawer?.mode === 'edit'
                              ? 'Edit user'
                              : 'Add user'}
                    </SheetTitle>
                    <SheetDescription>
                        {drawer?.mode === 'view'
                            ? 'Sample account information and activity.'
                            : 'Changes apply to this preview session only.'}
                    </SheetDescription>
                </SheetHeader>
                {drawer?.mode === 'view' && user && (
                    <>
                        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
                            <div className="flex items-start gap-3 rounded-lg border bg-muted/35 p-4">
                                <PreviewAvatar name={user.name} />
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold break-words">
                                        {user.name}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {user.role}
                                    </p>
                                </div>
                                <StatusBadge status={user.status} />
                            </div>
                            <dl className="divide-y text-sm">
                                {[
                                    ['Email', user.email],
                                    ['Phone', user.phone || 'Not provided'],
                                    ['User ID', user.id],
                                    ['Timezone', user.timezone],
                                    [
                                        'Language',
                                        user.locale === 'bn'
                                            ? 'Bangla'
                                            : 'English',
                                    ],
                                    [
                                        'Last sign-in',
                                        formatLastLogin(user.lastLogin),
                                    ],
                                ].map(([label, value]) => (
                                    <div
                                        key={label}
                                        className="grid grid-cols-[5.25rem_minmax(0,1fr)] gap-3 py-3"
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
                        <SheetFooter className="flex-row flex-wrap justify-end border-t px-5 py-4 sm:px-6">
                            <SheetClose asChild>
                                <Button variant="outline">Close</Button>
                            </SheetClose>
                            <Button
                                variant="outline"
                                onClick={() => onToggleStatus(user)}
                            >
                                {user.status === 'Active' ? (
                                    <UserRoundX />
                                ) : (
                                    <ShieldCheck />
                                )}
                                {user.status === 'Active'
                                    ? 'Suspend'
                                    : 'Activate'}
                            </Button>
                            <Button
                                className={primaryButton}
                                onClick={() => onEdit(user.id)}
                            >
                                <Pencil /> Edit user
                            </Button>
                        </SheetFooter>
                    </>
                )}
                {(drawer?.mode === 'add' ||
                    (drawer?.mode === 'edit' && user)) && (
                    <UserForm
                        key={user?.id ?? 'add'}
                        user={user}
                        users={users}
                        onSave={onSave}
                    />
                )}
            </SheetContent>
        </Sheet>
    );
}
