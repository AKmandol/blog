import { useForm } from '@inertiajs/react';
import { LockKeyhole, Save, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Label } from '@/shared/components/ui/label';
import { updatePermissions } from '@/routes/admin/access';

export type Role = {
    id: number;
    name: string;
    permissions: string[];
    editable: boolean;
};
export type PermissionGroups = Record<string, Record<string, string>>;

export default function AdminRolePermissions({
    roles,
    groups,
}: {
    roles: Role[];
    groups: PermissionGroups;
}) {
    const [selectedId, setSelectedId] = useState(
        roles.find((role) => role.editable)?.id ?? roles[0]?.id,
    );
    const selected = roles.find((role) => role.id === selectedId) ?? roles[0];

    if (!selected) return null;

    return (
        <div className="space-y-4">
            <section className="admin-panel flex flex-wrap items-end justify-between gap-4 p-4">
                <div>
                    <h2 className="flex items-center gap-2 font-semibold">
                        <ShieldCheck className="size-4 text-primary" /> Access
                        by role
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Permission changes apply to every administrator assigned
                        to the role.
                    </p>
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="permission-role">Role</Label>
                    <select
                        id="permission-role"
                        value={selected.id}
                        onChange={(event) =>
                            setSelectedId(Number(event.target.value))
                        }
                        className="h-9 min-w-40 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        {roles.map((role) => (
                            <option key={role.id} value={role.id}>
                                {role.name}
                            </option>
                        ))}
                    </select>
                </div>
            </section>
            <PermissionForm key={selected.id} role={selected} groups={groups} />
        </div>
    );
}

function PermissionForm({
    role,
    groups,
}: {
    role: Role;
    groups: PermissionGroups;
}) {
    const form = useForm({ permissions: role.permissions });
    const selected = new Set(form.data.permissions);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.submit(updatePermissions(role.id), { preserveScroll: true });
    }

    return (
        <form onSubmit={submit} className="space-y-4">
            {!role.editable && (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <LockKeyhole className="size-4" /> {role.name} permissions
                    are read-only for this session.
                </p>
            )}
            <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
                {Object.entries(groups).map(([group, permissions]) => (
                    <fieldset
                        key={group}
                        className="admin-panel min-w-0 p-4"
                        disabled={!role.editable || form.processing}
                    >
                        <legend className="px-2 font-semibold">{group}</legend>
                        <div className="divide-y">
                            {Object.entries(permissions).map(
                                ([permission, label]) => (
                                    <label
                                        key={permission}
                                        className="flex items-center justify-between gap-3 py-2.5 text-sm"
                                    >
                                        {label}
                                        <input
                                            className="size-4 accent-primary"
                                            type="checkbox"
                                            checked={selected.has(permission)}
                                            onChange={(event) =>
                                                form.setData(
                                                    'permissions',
                                                    event.target.checked
                                                        ? [
                                                              ...form.data
                                                                  .permissions,
                                                              permission,
                                                          ]
                                                        : form.data.permissions.filter(
                                                              (value) =>
                                                                  value !==
                                                                  permission,
                                                          ),
                                                )
                                            }
                                        />
                                    </label>
                                ),
                            )}
                        </div>
                    </fieldset>
                ))}
            </div>
            {role.editable && (
                <div className="admin-panel sticky bottom-2 flex flex-wrap items-center justify-between gap-2 p-4">
                    <div>
                        <p className="text-sm text-muted-foreground">
                            {selected.size} permissions selected
                        </p>
                        {Object.values(form.errors).map((error) => (
                            <p
                                key={error}
                                role="alert"
                                className="text-sm text-destructive"
                            >
                                {error}
                            </p>
                        ))}
                    </div>
                    <Button
                        type="submit"
                        disabled={!form.isDirty || form.processing}
                    >
                        <Save />{' '}
                        {form.processing ? 'Saving…' : 'Save permissions'}
                    </Button>
                </div>
            )}
        </form>
    );
}
