import { Skeleton } from '@/shared/components/ui/skeleton';

export function AdminTableSkeletonRows({
    columns,
    rows = 5,
}: {
    columns: number;
    rows?: number;
}) {
    return Array.from({ length: rows }, (_, row) => (
        <tr key={row} aria-hidden="true">
            {Array.from({ length: columns }, (_, column) => (
                <td key={column} className="px-4 py-3">
                    <Skeleton
                        className={
                            column === 0
                                ? 'h-5 w-28 max-w-full motion-reduce:animate-none'
                                : 'h-4 w-20 max-w-full motion-reduce:animate-none'
                        }
                    />
                </td>
            ))}
        </tr>
    ));
}

export function AdminFormSkeleton() {
    return (
        <div aria-hidden="true" className="grid gap-5">
            {[0, 1, 2].map((field) => (
                <div key={field} className="grid gap-2">
                    <Skeleton className="h-4 w-24 motion-reduce:animate-none" />
                    <Skeleton className="h-10 w-full motion-reduce:animate-none" />
                </div>
            ))}
        </div>
    );
}

export function AdminPageSkeleton({
    layout,
}: {
    layout: 'overview' | 'table' | 'permissions' | 'form';
}) {
    return (
        <div
            aria-hidden="true"
            className="space-y-4"
            data-admin-loading={layout}
        >
            <div className="space-y-2 border-b pb-5">
                <Skeleton className="h-8 w-48 max-w-full motion-reduce:animate-none" />
                <Skeleton className="h-3 w-32 motion-reduce:animate-none" />
            </div>
            {(layout === 'overview' || layout === 'table') && (
                <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                    {[0, 1, 2, 3].map((card) => (
                        <div key={card} className="admin-panel space-y-3 p-4">
                            <Skeleton className="h-3 w-24 max-w-full motion-reduce:animate-none" />
                            <Skeleton className="h-7 w-12 motion-reduce:animate-none" />
                        </div>
                    ))}
                </div>
            )}
            {layout === 'table' && (
                <div className="admin-panel overflow-hidden">
                    <div className="flex gap-3 border-b p-4">
                        <Skeleton className="h-9 max-w-sm flex-1 motion-reduce:animate-none" />
                        <Skeleton className="h-9 w-20 motion-reduce:animate-none" />
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-112 text-left">
                            <tbody className="divide-y">
                                <AdminTableSkeletonRows columns={5} />
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            {(layout === 'overview' || layout === 'permissions') && (
                <div className="grid gap-4 lg:grid-cols-3">
                    {[0, 1, 2].map((panel) => (
                        <div key={panel} className="admin-panel p-4">
                            <AdminFormSkeleton />
                        </div>
                    ))}
                </div>
            )}
            {layout === 'form' && (
                <div className="admin-panel p-4 sm:p-5">
                    <AdminFormSkeleton />
                </div>
            )}
        </div>
    );
}
