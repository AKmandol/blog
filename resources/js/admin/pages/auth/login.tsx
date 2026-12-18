import { Form, Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Fingerprint,
    LockKeyhole,
    Mail,
    Moon,
    ShieldCheck,
    Sun,
} from 'lucide-react';
import InputError from '@/shared/components/input-error';
import PasswordInput from '@/shared/components/password-input';
import { Button } from '@/shared/components/ui/button';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Spinner } from '@/shared/components/ui/spinner';
import { useAppearance } from '@/shared/hooks/use-appearance';
import { cn } from '@/shared/lib/utils';
import { home } from '@/routes';
import { store } from '@/routes/login';

const inputClass =
    'h-12 rounded-lg border-[#ced9d6] bg-white pl-11 focus-visible:border-teal-700 focus-visible:ring-teal-600/25 dark:border-white/12 dark:bg-[#1c2530] dark:focus-visible:border-teal-400 dark:focus-visible:ring-teal-400/25';
const iconClass =
    'pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-[#526963] dark:text-[#a0b4b0]';

const workspaceDetails = [
    {
        title: 'Publishing workspace',
        description: 'Review posts, categories, and tags from one dashboard.',
        icon: BookOpen,
    },
    {
        title: 'Session sign-in',
        description: 'Laravel manages your sign-in session.',
        icon: Fingerprint,
    },
    {
        title: 'Verified accounts',
        description: 'Use an account with a verified email address.',
        icon: ShieldCheck,
    },
];

function SiteBrand({ className }: { className?: string }) {
    return (
        <Link
            href={home()}
            className={cn(
                'inline-flex w-fit min-w-0 items-center gap-2.5 rounded-lg font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent',
                className,
            )}
        >
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#ffc38d] text-[#211813]">
                <BookOpen className="size-4.5" aria-hidden="true" />
            </span>
            <span className="truncate">Lara React Blog</span>
        </Link>
    );
}

export default function AdminLogin() {
    const { updateAppearance } = useAppearance();

    return (
        <div className="grid min-h-dvh bg-[#fafbf9] text-[#182421] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] dark:bg-[#11161f] dark:text-[#f1f8f5]">
            <Head title="Admin sign in">
                <meta name="robots" content="noindex" />
            </Head>

            <aside
                aria-labelledby="editorial-desk-heading"
                className="relative isolate hidden min-w-0 flex-col justify-between gap-12 overflow-hidden border-r border-white/10 bg-[#0c1a1c] px-10 pt-10 pb-12 text-[#f0f8f5] lg:flex xl:px-15 xl:pt-12 2xl:px-20"
            >
                <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_0%_78%,#114747_0%,transparent_65%)]"
                />
                <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#9ac8bf14_1px,transparent_1px),linear-gradient(to_bottom,#9ac8bf14_1px,transparent_1px)] mask-[linear-gradient(to_bottom,#000,transparent_92%)] bg-size-[48px_48px]"
                />
                <SiteBrand className="text-lg" />
                <div className="my-auto w-full max-w-xl">
                    <h2
                        id="editorial-desk-heading"
                        className="text-[clamp(2.75rem,4vw,4.75rem)] leading-[1.03] font-semibold tracking-[-0.065em] text-balance"
                    >
                        A space for your editorial team.
                    </h2>
                    <ul className="mt-9 divide-y divide-white/12 border-y border-white/12">
                        {workspaceDetails.map(
                            ({ title, description, icon: Icon }) => (
                                <li
                                    key={title}
                                    className="flex items-center gap-3.5 py-4.5"
                                >
                                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-teal-300/12 text-teal-200">
                                        <Icon
                                            aria-hidden="true"
                                            className="size-4.5"
                                        />
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold">
                                            {title}
                                        </p>
                                        <p className="mt-0.5 text-sm leading-relaxed text-[#a7c2bd]">
                                            {description}
                                        </p>
                                    </div>
                                </li>
                            ),
                        )}
                    </ul>
                </div>
            </aside>

            <div className="grid min-h-dvh min-w-0 grid-rows-[auto_1fr]">
                <header className="flex items-center gap-3 px-4 py-4 sm:px-7 sm:py-6">
                    <SiteBrand className="text-sm sm:text-base lg:hidden" />
                    <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-4">
                        <Link
                            href={home()}
                            className="inline-flex items-center gap-1.5 rounded-sm text-xs font-semibold text-[#425853] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 sm:text-sm dark:text-[#b4c6c2] dark:focus-visible:outline-teal-300"
                        >
                            <ArrowLeft
                                className="hidden size-3.5 sm:block"
                                aria-hidden="true"
                            />{' '}
                            Back to blog
                        </Link>
                        <Button
                            variant="outline"
                            size="icon"
                            aria-label="Toggle color theme"
                            className="border-[#ced9d6] bg-white text-[#425853] dark:border-white/12 dark:bg-[#1c2530] dark:text-[#b4c6c2]"
                            onClick={() =>
                                updateAppearance(
                                    document.documentElement.classList.contains(
                                        'dark',
                                    )
                                        ? 'light'
                                        : 'dark',
                                )
                            }
                        >
                            <Moon className="dark:hidden" />
                            <Sun className="hidden dark:block" />
                        </Button>
                    </div>
                </header>

                <main className="grid place-items-center px-5 pt-8 pb-16 sm:px-10 sm:pt-10 sm:pb-24">
                    <section
                        aria-labelledby="admin-login-heading"
                        className="w-full max-w-md"
                    >
                        <h1
                            id="admin-login-heading"
                            className="text-4xl leading-tight font-semibold tracking-tight sm:text-5xl"
                        >
                            Administrator sign in
                        </h1>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#526963] sm:text-base dark:text-[#adbfba]">
                            Use your assigned account to open the dashboard.
                        </p>

                        <Form
                            {...store.form()}
                            resetOnError={['password']}
                            resetOnSuccess={['password']}
                            className="mt-8 sm:mt-10"
                        >
                            {({ processing, errors }) => (
                                <fieldset
                                    disabled={processing}
                                    className="grid min-w-0 gap-5"
                                >
                                    <div className="grid gap-2">
                                        <Label htmlFor="email">
                                            Email address
                                        </Label>
                                        <div className="relative">
                                            <Mail
                                                aria-hidden="true"
                                                className={iconClass}
                                            />
                                            <Input
                                                id="email"
                                                name="email"
                                                type="email"
                                                inputMode="email"
                                                autoComplete="username"
                                                placeholder="name@example.com"
                                                required
                                                className={inputClass}
                                                aria-invalid={Boolean(
                                                    errors.email,
                                                )}
                                                aria-describedby={
                                                    errors.email
                                                        ? 'admin-email-error'
                                                        : undefined
                                                }
                                            />
                                        </div>
                                        <InputError
                                            id="admin-email-error"
                                            role="alert"
                                            message={errors.email}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="password">
                                            Password
                                        </Label>
                                        <div className="relative">
                                            <LockKeyhole
                                                aria-hidden="true"
                                                className={iconClass}
                                            />
                                            <PasswordInput
                                                id="password"
                                                name="password"
                                                autoComplete="current-password"
                                                required
                                                className={inputClass}
                                                aria-invalid={Boolean(
                                                    errors.password,
                                                )}
                                                aria-describedby={
                                                    errors.password
                                                        ? 'admin-password-error'
                                                        : undefined
                                                }
                                            />
                                        </div>
                                        <InputError
                                            id="admin-password-error"
                                            role="alert"
                                            message={errors.password}
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                                        <div className="flex items-center gap-2.5">
                                            <Checkbox
                                                id="remember"
                                                name="remember"
                                            />
                                            <Label htmlFor="remember">
                                                Keep me signed in
                                            </Label>
                                        </div>
                                        <p className="text-xs text-[#526963] dark:text-[#adbfba]">
                                            Need access? Contact your
                                            administrator.
                                        </p>
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="h-12 w-full rounded-lg bg-teal-800 text-sm font-semibold text-white hover:bg-teal-900 dark:bg-teal-300 dark:text-teal-950 dark:hover:bg-teal-200"
                                    >
                                        {processing ? 'Signing in…' : 'Sign in'}
                                        {processing ? (
                                            <Spinner className="motion-reduce:animate-none" />
                                        ) : (
                                            <ArrowRight aria-hidden="true" />
                                        )}
                                    </Button>
                                </fieldset>
                            )}
                        </Form>
                    </section>
                </main>
            </div>
        </div>
    );
}
