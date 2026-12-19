import {
    ArrowRight,
    ArrowUpRight,
    BookOpen,
    Clock3,
    FileText,
    Folder,
    History,
    LayoutGrid,
    Users,
} from 'lucide-react';
import { PostStatus } from '@/admin/components/blog/blog-management';
import { EventTime } from '@/admin/components/logs/activity-logs';
import AdminMetrics from '@/admin/components/ui/admin-metrics';
import AdminPageHeader from '@/admin/components/ui/admin-page-header';
import { PreviewAvatar } from '@/admin/components/users/user-drawer';
import { auditEvents } from '@/admin/data/activity-log-preview';
import {
    previewCategories,
    previewPosts,
} from '@/admin/data/blog-preview-data';
import type { PreviewUser } from '@/admin/data/preview-users';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';

type Props = {
    totalUsers: number;
    pendingUsers: PreviewUser[];
    onViewPosts?: () => void;
    onReviewPending?: () => void;
    onViewAudit?: () => void;
};

const published = previewPosts.filter(
    (post) => post.status === 'Published',
).length;
const drafts = previewPosts.length - published;
const publishingStatuses = [
    {
        label: 'Published',
        count: published,
        color: 'bg-emerald-700 dark:bg-emerald-400',
    },
    {
        label: 'Drafts',
        count: drafts,
        color: 'bg-amber-700 dark:bg-amber-400',
    },
];

export default function WorkspaceOverview({
    totalUsers,
    pendingUsers,
    onViewPosts,
    onReviewPending,
    onViewAudit,
}: Props) {
    return (
        <div className="space-y-5 sm:space-y-6">
            <AdminPageHeader
                title="Overview"
                icon={LayoutGrid}
                actions={
                    onViewPosts && (
                        <Button onClick={onViewPosts}>
                            <BookOpen /> Manage posts
                        </Button>
                    )
                }
            />

            <AdminMetrics
                items={[
                    {
                        label: 'Total posts',
                        count: previewPosts.length,
                        icon: FileText,
                        tone: 'teal',
                    },
                    {
                        label: 'Categories',
                        count: previewCategories.length,
                        icon: Folder,
                        tone: 'blue',
                    },
                    {
                        label: 'User accounts',
                        count: totalUsers,
                        icon: Users,
                        tone: 'green',
                    },
                    {
                        label: 'Pending review',
                        count: pendingUsers.length,
                        icon: Clock3,
                        tone: 'amber',
                    },
                ]}
            />

            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] xl:gap-5">
                <div className="space-y-4 xl:space-y-5">
                    <section
                        className="admin-panel overflow-hidden"
                        aria-labelledby="overview-posts"
                    >
                        <div className="border-b px-4 py-4 sm:px-5">
                            <h2
                                id="overview-posts"
                                className="text-base font-semibold tracking-tight"
                            >
                                Recent posts
                            </h2>
                        </div>
                        <ul className="divide-y">
                            {previewPosts.slice(0, 5).map((post) => (
                                <li
                                    key={post.id}
                                    className="flex min-w-0 items-center gap-3 px-4 py-3 hover:bg-muted/35 sm:px-5"
                                >
                                    {post.image ? (
                                        <img
                                            src={post.image}
                                            alt=""
                                            className="h-10 w-13 shrink-0 rounded-md object-cover sm:h-11 sm:w-16"
                                        />
                                    ) : (
                                        <span className="grid h-10 w-13 shrink-0 place-items-center rounded-md border bg-muted text-muted-foreground sm:h-11 sm:w-16">
                                            <FileText
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                        </span>
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <p className="line-clamp-2 text-sm font-semibold">
                                            {post.title}
                                        </p>
                                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                            {post.author}
                                        </p>
                                    </div>
                                    <PostStatus status={post.status} />
                                </li>
                            ))}
                        </ul>
                    </section>
                    <section
                        className="admin-panel overflow-hidden"
                        aria-labelledby="overview-activity"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-5">
                            <h2
                                id="overview-activity"
                                className="text-base font-semibold tracking-tight"
                            >
                                Recent admin activity
                            </h2>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onViewAudit}
                                disabled={!onViewAudit}
                            >
                                View audit logs <ArrowUpRight />
                            </Button>
                        </div>
                        <ul className="divide-y">
                            {auditEvents.slice(0, 3).map((event) => (
                                <li
                                    key={event.id}
                                    className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 sm:px-5"
                                >
                                    <span className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                                        <History
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold">
                                            {event.action}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {event.actor}
                                        </p>
                                    </div>
                                    <EventTime time={event.time} />
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
                <div className="space-y-4 xl:space-y-5">
                    <section
                        aria-labelledby="overview-publishing"
                        className="admin-panel p-4 sm:p-5"
                    >
                        <div className="flex items-center gap-3">
                            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                                <BookOpen
                                    aria-hidden="true"
                                    className="size-4"
                                />
                            </span>
                            <h2
                                id="overview-publishing"
                                className="font-semibold tracking-tight"
                            >
                                Publishing status
                            </h2>
                        </div>
                        <div
                            aria-hidden="true"
                            className="mt-5 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-muted"
                        >
                            {publishingStatuses
                                .filter(({ count }) => count > 0)
                                .map(({ label, count, color }) => (
                                    <div
                                        key={label}
                                        className={color}
                                        style={{ flexGrow: count }}
                                    />
                                ))}
                        </div>
                        <dl className="mt-4 grid grid-cols-2 gap-2.5">
                            {publishingStatuses.map(
                                ({ label, count, color }) => (
                                    <div
                                        key={label}
                                        className="rounded-lg border bg-muted/35 p-3"
                                    >
                                        <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                            <span
                                                aria-hidden="true"
                                                className={cn(
                                                    'size-2 shrink-0 rounded-full',
                                                    color,
                                                )}
                                            />
                                            {label}
                                        </dt>
                                        <dd className="mt-1.5 text-2xl leading-none font-semibold tabular-nums">
                                            {count}
                                        </dd>
                                    </div>
                                ),
                            )}
                        </dl>
                    </section>
                    <section
                        className="admin-panel overflow-hidden"
                        aria-labelledby="overview-pending"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-5">
                            <h2
                                id="overview-pending"
                                className="text-base font-semibold tracking-tight"
                            >
                                Pending accounts
                            </h2>
                            {pendingUsers.length > 0 && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={onReviewPending}
                                >
                                    Review queue <ArrowRight />
                                </Button>
                            )}
                        </div>
                        {pendingUsers.length > 0 ? (
                            <ul className="divide-y">
                                {pendingUsers.slice(0, 3).map((user) => (
                                    <li
                                        key={user.id}
                                        className="flex items-center gap-3 px-4 py-3 sm:px-5"
                                    >
                                        <PreviewAvatar name={user.name} />
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold">
                                                {user.name}
                                            </p>
                                            <p className="truncate text-xs text-muted-foreground">
                                                {user.email}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="px-4 py-6 text-sm text-muted-foreground sm:px-5">
                                No accounts are pending review.
                            </p>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}
