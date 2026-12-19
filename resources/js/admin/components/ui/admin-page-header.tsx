import { FlaskConical } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { createContext, Fragment, useContext } from 'react';
import type { ReactNode } from 'react';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/shared/components/ui/breadcrumb';

export const AdminPageBreadcrumbContext = createContext<readonly string[]>([]);

type Props = {
    title: string;
    icon: LucideIcon;
    actions?: ReactNode;
    preview?: boolean;
};

export default function AdminPageHeader({
    title,
    icon: Icon,
    actions,
    preview = true,
}: Props) {
    const breadcrumb = useContext(AdminPageBreadcrumbContext);

    return (
        <header className="flex flex-wrap items-start justify-between gap-x-5 gap-y-4 border-b pb-5 sm:items-center sm:pb-6">
            <div className="flex min-w-0 items-start gap-3.5 sm:gap-4">
                <div className="grid size-11 shrink-0 place-items-center rounded-xl border border-teal-200/75 bg-teal-50 text-teal-800 sm:size-12 dark:border-teal-900 dark:bg-teal-950/55 dark:text-teal-200">
                    <Icon aria-hidden="true" className="size-5" />
                </div>
                <div className="min-w-0">
                    <h1 className="text-[1.65rem] leading-tight font-semibold tracking-tight text-balance sm:text-[2rem]">
                        {title}
                    </h1>
                    {breadcrumb.length > 0 && (
                        <Breadcrumb
                            aria-label="Admin breadcrumb"
                            className="mt-1"
                        >
                            <BreadcrumbList className="gap-1.5 text-xs sm:gap-2">
                                {breadcrumb.map((label, index) => (
                                    <Fragment key={label}>
                                        {index > 0 && <BreadcrumbSeparator />}
                                        <BreadcrumbItem>
                                            {index === breadcrumb.length - 1 ? (
                                                <BreadcrumbPage className="font-semibold">
                                                    {label}
                                                </BreadcrumbPage>
                                            ) : (
                                                label
                                            )}
                                        </BreadcrumbItem>
                                    </Fragment>
                                ))}
                            </BreadcrumbList>
                        </Breadcrumb>
                    )}
                </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                {preview && (
                    <span className="inline-flex items-center gap-1.5 rounded-md border bg-card px-2 py-1.5 text-xs font-medium text-muted-foreground">
                        <FlaskConical aria-hidden="true" className="size-3.5" />
                        Design preview
                    </span>
                )}
                {actions}
            </div>
        </header>
    );
}
