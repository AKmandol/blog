import {
    CircleAlert,
    Eye,
    History,
    Info,
    LogIn,
    MapPin,
    Monitor,
    ShieldCheck,
    Smartphone,
    TriangleAlert,
} from 'lucide-react';
import { useRef, useState } from 'react';
import AdminMetrics from '@/admin/components/ui/admin-metrics';
import type { AdminMetric } from '@/admin/components/ui/admin-metrics';
import AdminPageHeader from '@/admin/components/ui/admin-page-header';
import { Button } from '@/shared/components/ui/button';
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
import type {
    AuditEvent,
    AuditSeverity,
    LoginRecord,
} from '@/admin/data/activity-log-preview';
import ActivityLogTable from './activity-log-table';
import type { LogColumn } from './activity-log-table';
import { PreviewAvatar } from '@/admin/components/users/user-drawer';

const timezone = 'Asia/Dhaka';
const dateTimeFormat = new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: timezone,
});
const dateFormat = new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeZone: timezone,
});
const badgeClass =
    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs leading-none font-semibold whitespace-nowrap';

export type AdminActivity = {
    id: string;
    time: string;
    ip: string | null;
    name: string;
    email: string | null;
    role: string | null;
    event: string;
    target: string | null;
    userAgent: string | null;
};

const auditLabels: Record<string, string> = {
    'signed-out': 'Signed out',
    'admin-created': 'Created administrator',
    'admin-assigned': 'Granted administrator access',
    'admin-updated': 'Updated administrator',
    'admin-revoked': 'Revoked administrator access',
    'role-updated': 'Updated role permissions',
    'password-reset': 'Reset administrator password',
    'password-changed': 'Changed administrator password',
    'two-factor-enabled': 'Enabled two-factor authentication',
    'two-factor-disabled': 'Disabled two-factor authentication',
};

export function EventTime({ time }: { time: string }) {
    return (
        <time
            dateTime={time}
            title={timezone}
            className="text-sm whitespace-nowrap text-muted-foreground tabular-nums"
        >
            {dateTimeFormat.format(new Date(time))}
        </time>
    );
}

const loginColumns: LogColumn<LoginRecord>[] = [
    {
        label: 'User',
        cell: ({ account }) => (
            <div className="flex items-center gap-3">
                <PreviewAvatar name={account.name} />
                <div className="whitespace-nowrap">
                    <p className="font-semibold">{account.name}</p>
                    <p className="text-xs font-normal text-muted-foreground">
                        {account.email}
                    </p>
                </div>
            </div>
        ),
    },
    {
        label: 'Login area',
        cell: ({ area }) => (
            <span
                className={cn(
                    badgeClass,
                    area === 'Admin'
                        ? 'bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200'
                        : 'bg-muted text-muted-foreground',
                )}
            >
                {area}
            </span>
        ),
    },
    {
        label: 'Role',
        cell: ({ account }) => (
            <span className="whitespace-nowrap">{account.role}</span>
        ),
    },
    {
        label: 'Login time (Dhaka)',
        timeSort: true,
        cell: ({ time }) => <EventTime time={time} />,
    },
    {
        label: 'Device',
        cell: ({ device, deviceType }) => {
            const Icon = deviceType === 'Mobile' ? Smartphone : Monitor;

            return (
                <div className="flex items-start gap-2 whitespace-nowrap">
                    <Icon className="mt-0.5 size-4 text-muted-foreground" />
                    <div>
                        <p className="font-medium">{device}</p>
                        <p className="text-xs text-muted-foreground">
                            {deviceType}
                        </p>
                    </div>
                </div>
            );
        },
    },
    {
        label: 'Location',
        cell: ({ location, ip }) => (
            <div className="flex items-start gap-2 whitespace-nowrap">
                <MapPin className="mt-0.5 size-4 text-muted-foreground" />
                <div>
                    <p>{location}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                        {ip}
                    </p>
                </div>
            </div>
        ),
    },
];

export function LoginRecords({ activity }: { activity: AdminActivity[] }) {
    const loginRecords: LoginRecord[] = activity.map((entry) => ({
        id: entry.id,
        time: entry.time,
        ip: entry.ip ?? 'Unavailable',
        account: {
            name: entry.name,
            email: entry.email ?? '',
            role: entry.role ?? 'Administrator',
            type: 'Administrator',
        },
        area: 'Admin',
        device: entry.userAgent?.slice(0, 96) || 'Unknown client',
        deviceType: /Mobile|Android/i.test(entry.userAgent ?? '')
            ? 'Mobile'
            : 'Desktop',
        location: 'Unavailable',
    }));
    return (
        <div className="space-y-5 sm:space-y-6">
            <AdminPageHeader
                title="Login records"
                icon={LogIn}
                preview={false}
            />
            <ActivityLogTable
                label="Login records"
                recordLabel="login record"
                entries={loginRecords}
                csv={{
                    filename: 'admin-login-records.csv',
                    headers: ['Name', 'Email', 'Role', 'Time', 'Client', 'IP'],
                    cells: (entry) => [
                        entry.account.name,
                        entry.account.email,
                        entry.account.role,
                        entry.time,
                        entry.device,
                        entry.ip,
                    ],
                }}
                columns={loginColumns}
                searchPlaceholder="Search name, email, device, location, or IP"
                searchableValues={({
                    account,
                    device,
                    deviceType,
                    location,
                    ip,
                }) => [
                    account.name,
                    account.email,
                    device,
                    deviceType,
                    location,
                    ip,
                ]}
                filters={[
                    {
                        label: 'Login area',
                        placeholder: 'All login areas',
                        value: (record) => record.area,
                    },
                    {
                        label: 'Account type',
                        placeholder: 'All account types',
                        value: (record) => record.account.type,
                    },
                ]}
            />
        </div>
    );
}

const severityColors: Record<AuditSeverity, string> = {
    Informational:
        'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
    Warning: 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
    Critical: 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-200',
};

function SeverityBadge({ severity }: { severity: AuditSeverity }) {
    return (
        <span className={cn(badgeClass, severityColors[severity])}>
            <span className="size-1.5 rounded-full bg-current" />
            {severity}
        </span>
    );
}

function auditMetrics(auditEvents: AuditEvent[]): AdminMetric[] {
    return [
        {
            label: 'Audit events',
            count: auditEvents.length,
            icon: ShieldCheck,
            tone: 'teal',
        },
        ...(
            [
                { label: 'Informational', icon: Info, tone: 'green' },
                { label: 'Warning', icon: TriangleAlert, tone: 'amber' },
                { label: 'Critical', icon: CircleAlert, tone: 'red' },
            ] as const
        ).map(({ label, icon, tone }) => ({
            label,
            icon,
            tone,
            count: auditEvents.filter((event) => event.severity === label)
                .length,
        })),
    ];
}

export function AdminAuditLogs({ activity }: { activity: AdminActivity[] }) {
    const auditEvents: AuditEvent[] = activity.map((entry) => ({
        id: entry.id,
        time: entry.time,
        ip: entry.ip ?? 'Unavailable',
        actor: entry.name,
        action: auditLabels[entry.event] ?? entry.event,
        target: entry.target ?? entry.email ?? '—',
        scope: 'Admin workspace',
        category: 'Access',
        severity: [
            'admin-revoked',
            'role-updated',
            'two-factor-disabled',
        ].includes(entry.event)
            ? 'Warning'
            : 'Informational',
        description: auditLabels[entry.event] ?? entry.event,
    }));
    const [selectedEvent, setSelectedEvent] = useState<AuditEvent | null>(null);
    const detailsTrigger = useRef<HTMLButtonElement>(null);

    const columns: LogColumn<AuditEvent>[] = [
        {
            label: 'Actor',
            cell: ({ actor }) => (
                <span className="whitespace-nowrap">{actor}</span>
            ),
        },
        {
            label: 'Action',
            cell: ({ action }) => (
                <div className="flex items-center gap-2 whitespace-nowrap">
                    <span className="grid size-7 shrink-0 place-items-center rounded-md bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200">
                        <History className="size-3.5" />
                    </span>
                    <span className="font-semibold">{action}</span>
                </div>
            ),
        },
        {
            label: 'Scope',
            cell: ({ scope }) => (
                <span className="whitespace-nowrap text-muted-foreground">
                    {scope}
                </span>
            ),
        },
        {
            label: 'Target',
            cell: ({ target }) => (
                <span className="text-muted-foreground">{target}</span>
            ),
        },
        {
            label: 'Category',
            cell: ({ category }) => (
                <span
                    className={cn(badgeClass, 'bg-muted text-muted-foreground')}
                >
                    {category}
                </span>
            ),
        },
        {
            label: 'Severity',
            cell: ({ severity }) => <SeverityBadge severity={severity} />,
        },
        {
            label: 'IP address',
            cell: ({ ip }) => (
                <code className="text-xs whitespace-nowrap text-muted-foreground">
                    {ip}
                </code>
            ),
        },
        {
            label: 'Event time (Dhaka)',
            timeSort: true,
            cell: ({ time }) => <EventTime time={time} />,
        },
        {
            label: 'Details',
            alignRight: true,
            cell: (event) => (
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground"
                    aria-label={`View audit event ${event.id}: ${event.action}`}
                    title="View audit event"
                    onClick={(click) => {
                        detailsTrigger.current = click.currentTarget;
                        setSelectedEvent(event);
                    }}
                >
                    <Eye />
                </Button>
            ),
        },
    ];

    return (
        <div className="space-y-5 sm:space-y-6">
            <AdminPageHeader
                title="Admin audit logs"
                icon={History}
                preview={false}
            />
            <AdminMetrics items={auditMetrics(auditEvents)} />
            <ActivityLogTable
                label="Admin audit logs"
                recordLabel="audit event"
                entries={auditEvents}
                csv={{
                    filename: 'admin-audit-logs.csv',
                    headers: [
                        'Actor',
                        'Action',
                        'Target',
                        'Severity',
                        'Time',
                        'IP',
                    ],
                    cells: (entry) => [
                        entry.actor,
                        entry.action,
                        entry.target,
                        entry.severity,
                        entry.time,
                        entry.ip,
                    ],
                }}
                columns={columns}
                searchPlaceholder="Search actor, action, target, or IP"
                searchableValues={({ actor, action, target, ip }) => [
                    actor,
                    action,
                    target,
                    ip,
                ]}
                filters={[
                    {
                        label: 'Actor',
                        placeholder: 'All actors',
                        value: (event) => event.actor,
                    },
                    {
                        label: 'Action',
                        placeholder: 'All actions',
                        value: (event) => event.action,
                    },
                    {
                        label: 'Event scope',
                        placeholder: 'All scopes',
                        value: (event) => event.scope,
                    },
                    {
                        label: 'Date',
                        placeholder: 'All dates',
                        value: (event) =>
                            dateFormat.format(new Date(event.time)),
                    },
                    {
                        label: 'Category',
                        placeholder: 'All categories',
                        value: (event) => event.category,
                    },
                    {
                        label: 'Severity',
                        placeholder: 'All severities',
                        value: (event) => event.severity,
                    },
                ]}
            />
            <Sheet
                open={selectedEvent !== null}
                onOpenChange={(open) => {
                    if (!open) setSelectedEvent(null);
                }}
            >
                <SheetContent
                    side="right"
                    className="w-full gap-0 bg-card sm:max-w-md"
                    onCloseAutoFocus={(event) => {
                        event.preventDefault();
                        detailsTrigger.current?.focus();
                    }}
                >
                    <SheetHeader className="border-b px-5 py-5 pr-12 sm:px-6">
                        <SheetTitle className="text-xl tracking-tight">
                            Audit event details
                        </SheetTitle>
                        <SheetDescription>
                            Sample event {selectedEvent?.id}
                        </SheetDescription>
                    </SheetHeader>
                    {selectedEvent && (
                        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
                            <div className="space-y-2 rounded-lg border bg-muted/35 p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="text-sm font-semibold">
                                        {selectedEvent.action}
                                    </h3>
                                    <SeverityBadge
                                        severity={selectedEvent.severity}
                                    />
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    {selectedEvent.description}
                                </p>
                            </div>
                            <dl className="divide-y text-sm">
                                {(
                                    [
                                        ['Actor', selectedEvent.actor],
                                        ['Scope', selectedEvent.scope],
                                        ['Target', selectedEvent.target],
                                        ['Category', selectedEvent.category],
                                        ['IP address', selectedEvent.ip],
                                        [
                                            'Event time',
                                            <EventTime
                                                time={selectedEvent.time}
                                            />,
                                        ],
                                    ] as const
                                ).map(([label, value]) => (
                                    <div
                                        key={label}
                                        className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 py-3"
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
                    )}
                    <SheetFooter className="flex-row justify-end border-t bg-muted/25 px-5 py-4 sm:px-6">
                        <SheetClose asChild>
                            <Button variant="outline">Close</Button>
                        </SheetClose>
                    </SheetFooter>
                </SheetContent>
            </Sheet>
        </div>
    );
}
