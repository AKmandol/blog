import { Skeleton } from '@/shared/components/ui/skeleton';
import { cn } from '@/shared/lib/utils';

function Placeholder({ className }: { className: string }) {
    return (
        <Skeleton
            className={cn(
                'bg-journal-line motion-reduce:animate-none',
                className,
            )}
        />
    );
}

export function ArticleGridSkeleton() {
    return (
        <>
            {[1, 2, 3].map((card) => (
                <div
                    key={card}
                    aria-hidden="true"
                    className="overflow-hidden rounded-lg border border-journal-line bg-journal-panel"
                >
                    <Placeholder className="aspect-[2.25] w-full rounded-none" />
                    <div className="flex flex-col gap-2 px-3 py-2.5">
                        <Placeholder className="h-3 w-1/4" />
                        <Placeholder className="h-5 w-4/5" />
                        <Placeholder className="h-3 w-full" />
                        <Placeholder className="h-3 w-3/4" />
                    </div>
                </div>
            ))}
        </>
    );
}

export function BlogPageSkeleton({
    destination,
}: {
    destination: 'home' | 'article';
}) {
    if (destination === 'article') {
        return (
            <div aria-hidden="true" className="mx-auto max-w-[1120px]">
                <div className="flex justify-between gap-4 py-5">
                    <Placeholder className="h-4 w-24" />
                    <Placeholder className="h-4 w-32" />
                </div>
                <Placeholder className="aspect-[16/10] w-full rounded-2xl sm:aspect-[2/1]" />
                <Placeholder className="mt-7 h-10 w-4/5 sm:mt-10 sm:h-12" />
                <div className="mt-7 grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
                    <Placeholder className="hidden h-24 rounded-xl lg:block" />
                    <div className="flex flex-col gap-3">
                        <Placeholder className="h-6 w-1/2" />
                        <Placeholder className="h-4 w-full" />
                        <Placeholder className="h-4 w-5/6" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div aria-hidden="true" className="pt-4 sm:pt-5">
            <Placeholder className="mb-2.5 h-4 w-32" />
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                <Placeholder className="h-[21rem] rounded-xl sm:h-[23rem] lg:h-[27rem]" />
                <div className="grid gap-2 self-start sm:grid-cols-3 lg:auto-rows-fr lg:grid-cols-1 lg:self-stretch">
                    {[1, 2, 3].map((card) => (
                        <Placeholder
                            key={card}
                            className="min-h-24 rounded-xl sm:max-lg:min-h-36"
                        />
                    ))}
                </div>
            </div>
            <Placeholder className="mt-7 mb-3 h-8 w-48 sm:mt-9" />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
                <ArticleGridSkeleton />
            </div>
        </div>
    );
}
