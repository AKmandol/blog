import type { LucideIcon } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

const metricTones = {
    teal: 'bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200',
    green: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
    blue: 'bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-200',
    amber: 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
    red: 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-200',
};

export type AdminMetric = {
    label: string;
    count: number;
    icon: LucideIcon;
    tone: keyof typeof metricTones;
};

export default function AdminMetrics({ items }: { items: AdminMetric[] }) {
    return (
        <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {items.map(({ label, count, icon: Icon, tone }) => (
                <div
                    key={label}
                    className="admin-panel px-3.5 py-3 sm:px-4 sm:py-4"
                >
                    <div className="flex min-w-0 items-start justify-between gap-2">
                        <div className="min-w-0">
                            <dt className="text-xs leading-snug font-medium text-muted-foreground sm:text-sm">
                                {label}
                            </dt>
                            <dd className="mt-1.5 text-2xl leading-none font-semibold tracking-tight tabular-nums sm:text-3xl">
                                {count}
                            </dd>
                        </div>
                        <span
                            className={cn(
                                'grid size-8 shrink-0 place-items-center rounded-lg sm:size-9',
                                metricTones[tone],
                            )}
                        >
                            <Icon aria-hidden="true" className="size-4" />
                        </span>
                    </div>
                </div>
            ))}
        </dl>
    );
}
