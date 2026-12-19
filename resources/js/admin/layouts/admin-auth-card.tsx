import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Moon, ShieldCheck, Sun } from 'lucide-react';
import type { ReactNode } from 'react';
import { AdminFormSkeleton } from '@/admin/components/ui/admin-loading';
import { usePendingAdminVisit } from '@/admin/hooks/use-admin-navigation';
import { Button } from '@/shared/components/ui/button';
import { useAppearance } from '@/shared/hooks/use-appearance';
import { login } from '@/routes';
import { dashboard } from '@/routes/admin';

export default function AdminAuthCard({
    title,
    description,
    children,
    authenticated = false,
}: {
    title: string;
    description: string;
    children: ReactNode;
    authenticated?: boolean;
}) {
    const { adminStatus } = usePage().props;
    const { updateAppearance } = useAppearance();
    const pending = usePendingAdminVisit();

    return (
        <div className="admin-workspace min-h-screen bg-background px-4 py-5 text-foreground">
            <Head title={title}>
                <meta name="robots" content="noindex" />
            </Head>
            <header className="mx-auto flex max-w-5xl items-center justify-between">
                <Button asChild variant="ghost">
                    <Link href={authenticated ? dashboard() : login()}>
                        <ArrowLeft />{' '}
                        {authenticated ? 'Dashboard' : 'Back to sign in'}
                    </Link>
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Toggle color theme"
                    onClick={() =>
                        updateAppearance(
                            document.documentElement.classList.contains('dark')
                                ? 'light'
                                : 'dark',
                        )
                    }
                >
                    <Moon className="dark:hidden" />
                    <Sun className="hidden dark:block" />
                </Button>
            </header>
            <p role="status" className="sr-only">
                {pending && 'Loading ' + pending.name}
            </p>
            <main className="mx-auto my-10 max-w-lg sm:my-16">
                <section
                    className="admin-panel space-y-5 p-5 sm:p-7"
                    aria-labelledby="admin-auth-title"
                    aria-busy={pending !== null}
                >
                    <div className="space-y-2">
                        <span className="grid size-10 place-items-center rounded-lg bg-primary text-primary-foreground">
                            <ShieldCheck className="size-5" />
                        </span>
                        <h1
                            id="admin-auth-title"
                            className="text-2xl font-semibold"
                        >
                            {title}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {description}
                        </p>
                    </div>
                    {adminStatus && (
                        <p
                            role="status"
                            className="rounded-lg border bg-accent p-3 text-sm text-accent-foreground"
                        >
                            {adminStatus}
                        </p>
                    )}
                    {pending && <AdminFormSkeleton />}
                    <div hidden={pending !== null} className="space-y-5">
                        {children}
                    </div>
                </section>
            </main>
        </div>
    );
}
