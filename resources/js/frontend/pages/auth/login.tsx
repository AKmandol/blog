import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Facebook,
    LockKeyhole,
    Mail,
    Moon,
    Sun,
    UserRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import PasswordInput from '@/shared/components/password-input';
import { Button } from '@/shared/components/ui/button';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import {
    ToggleGroup,
    ToggleGroupItem,
} from '@/shared/components/ui/toggle-group';
import { useAppearance } from '@/shared/hooks/use-appearance';
import { cn } from '@/shared/lib/utils';
import { home, login as adminLogin } from '@/routes';

type Mode = 'sign-in' | 'register';

const inputClass =
    'h-11 rounded-lg border-[#ded8ce] bg-[#fffdfa] pl-10 focus-visible:border-[#934623] focus-visible:ring-[#934623]/25 dark:border-[#33464b] dark:bg-[#112127] dark:focus-visible:border-[#f4b07a] dark:focus-visible:ring-[#f4b07a]/30';
const mutedClass = 'text-[#595650] dark:text-[#b1c1c5]';

function ReaderBrand({ className }: { className?: string }) {
    return (
        <Link
            href={home()}
            className={cn(
                'inline-flex w-fit min-w-0 items-center gap-2.5 rounded-md font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-[#f4b07a] focus-visible:ring-offset-4 focus-visible:ring-offset-transparent',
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

function AccountField({
    id,
    label,
    icon: Icon,
    placeholder,
    type = 'text',
    hint,
}: {
    id: string;
    label: string;
    icon: LucideIcon;
    placeholder: string;
    type?: 'text' | 'email' | 'password';
    hint?: string;
}) {
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
                <Label htmlFor={id}>{label}</Label>
                {hint && (
                    <span
                        id={`${id}-hint`}
                        className={cn('text-xs', mutedClass)}
                    >
                        {hint}
                    </span>
                )}
            </div>
            <div className="relative">
                <Icon
                    aria-hidden="true"
                    className={cn(
                        'pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2',
                        mutedClass,
                    )}
                />
                {type === 'password' ? (
                    <PasswordInput
                        id={id}
                        className={inputClass}
                        autoComplete="off"
                        placeholder={placeholder}
                        aria-describedby={hint ? `${id}-hint` : undefined}
                    />
                ) : (
                    <Input
                        id={id}
                        type={type}
                        className={inputClass}
                        autoComplete="off"
                        placeholder={placeholder}
                    />
                )}
            </div>
        </div>
    );
}

export default function ReaderLogin() {
    const [mode, setMode] = useState<Mode>('sign-in');
    const { updateAppearance } = useAppearance();
    const isRegistration = mode === 'register';

    return (
        <div className="grid min-h-dvh bg-[#f7f6f1] text-[#1c1b18] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] dark:bg-[#0e1c22] dark:text-[#f4f0e8]">
            <Head
                title={
                    isRegistration
                        ? 'Create a reader account'
                        : 'Reader sign in'
                }
            >
                <meta name="robots" content="noindex" />
            </Head>

            <aside
                aria-labelledby="reader-introduction"
                className="relative isolate hidden min-w-0 flex-col gap-12 overflow-hidden border-r border-white/10 bg-[#12232a] px-10 py-10 text-[#f8f4eb] lg:flex xl:px-15 xl:py-12 2xl:px-20"
            >
                <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_10%_64%,#35424b_0%,transparent_68%)]"
                />
                <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#bdd5d317_1px,transparent_1px),linear-gradient(to_bottom,#bdd5d317_1px,transparent_1px)] mask-[linear-gradient(to_bottom,#000,transparent_94%)] bg-size-[54px_54px]"
                />
                <ReaderBrand className="text-lg" />
                <div className="my-auto max-w-xl pb-10">
                    <span
                        aria-hidden="true"
                        className="mb-6 block h-1 w-12 rounded-full bg-[#ffc38d]"
                    />
                    <h2
                        id="reader-introduction"
                        className="font-editorial text-[clamp(3rem,4.8vw,5rem)] leading-[1.05] font-bold tracking-tight text-balance"
                    >
                        Make time for a good read.
                    </h2>
                    <p className="mt-5 max-w-md text-base leading-7 text-[#bacbd0]">
                        Explore Laravel, React, and design through practical
                        articles and reader discussions.
                    </p>
                </div>
            </aside>

            <div className="grid min-w-0 grid-rows-[auto_1fr]">
                <header className="flex items-center gap-3 px-4 py-4 sm:px-7 sm:py-5">
                    <ReaderBrand className="text-sm sm:text-base lg:hidden" />
                    <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-4">
                        <Link
                            href={home()}
                            className={cn(
                                'inline-flex items-center gap-1.5 rounded-sm text-xs font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#934623] sm:text-sm dark:focus-visible:outline-[#f4b07a]',
                                mutedClass,
                            )}
                        >
                            <ArrowLeft
                                aria-hidden="true"
                                className="hidden size-3.5 sm:block"
                            />{' '}
                            Back to blog
                        </Link>
                        <Button
                            variant="outline"
                            size="icon"
                            aria-label="Toggle color theme"
                            className="border-[#ded8ce] bg-[#fffdfa] dark:border-[#33464b] dark:bg-[#14252b]"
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

                <main className="grid min-w-0 place-items-center px-4 pb-12 sm:px-8 sm:pb-16">
                    <section
                        aria-labelledby="reader-account-heading"
                        className="w-full max-w-[30rem] rounded-3xl border border-[#ded8ce] bg-[#fffdfa] p-5 shadow-[0_24px_60px_-42px_#49372866] sm:p-8 dark:border-[#30444b] dark:bg-[#14252b] dark:shadow-[0_24px_60px_-42px_#000b]"
                    >
                        <ToggleGroup
                            type="single"
                            value={mode}
                            aria-label="Reader account options"
                            onValueChange={(value) => {
                                if (value === 'sign-in' || value === 'register')
                                    setMode(value);
                            }}
                            className="w-full gap-1 rounded-xl bg-[#f1ede5] p-1 dark:bg-[#1d3038]"
                        >
                            <ToggleGroupItem
                                value="sign-in"
                                className="h-9 flex-1 rounded-lg px-2 text-[#595650] data-[state=on]:bg-[#fffdfa] data-[state=on]:font-semibold data-[state=on]:text-[#1c1b18] data-[state=on]:shadow-xs dark:text-[#b1c1c5] dark:data-[state=on]:bg-[#102127] dark:data-[state=on]:text-[#f4f0e8]"
                            >
                                Sign in
                            </ToggleGroupItem>
                            <ToggleGroupItem
                                value="register"
                                className="h-9 flex-1 rounded-lg px-2 text-[#595650] data-[state=on]:bg-[#fffdfa] data-[state=on]:font-semibold data-[state=on]:text-[#1c1b18] data-[state=on]:shadow-xs dark:text-[#b1c1c5] dark:data-[state=on]:bg-[#102127] dark:data-[state=on]:text-[#f4f0e8]"
                            >
                                Create account
                            </ToggleGroupItem>
                        </ToggleGroup>

                        <div className="mt-6">
                            <h1
                                id="reader-account-heading"
                                className="font-editorial text-3xl leading-tight font-bold tracking-tight sm:text-4xl"
                            >
                                {isRegistration
                                    ? 'Create your account'
                                    : 'Welcome back'}
                            </h1>
                            <p
                                className={cn(
                                    'mt-1.5 text-sm leading-relaxed',
                                    mutedClass,
                                )}
                            >
                                {isRegistration
                                    ? 'Create a reader account to join the conversation.'
                                    : 'Sign in to your reader account.'}
                            </p>
                        </div>

                        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                            <Button
                                variant="outline"
                                disabled
                                className="h-10 rounded-lg border-[#ded8ce] bg-transparent text-xs disabled:opacity-65 dark:border-[#33464b]"
                            >
                                <span
                                    aria-hidden="true"
                                    className="text-base font-bold text-[#a3472a] dark:text-[#f4b07a]"
                                >
                                    G
                                </span>{' '}
                                Continue with Google
                            </Button>
                            <Button
                                variant="outline"
                                disabled
                                className="h-10 rounded-lg border-[#ded8ce] bg-transparent text-xs disabled:opacity-65 dark:border-[#33464b]"
                            >
                                <Facebook
                                    aria-hidden="true"
                                    className="text-blue-700 dark:text-blue-300"
                                />{' '}
                                Continue with Facebook
                            </Button>
                        </div>

                        <div
                            className={cn(
                                'my-5 flex items-center gap-3 text-xs font-medium before:h-px before:flex-1 before:bg-[#ded8ce] after:h-px after:flex-1 after:bg-[#ded8ce] dark:before:bg-[#33464b] dark:after:bg-[#33464b]',
                                mutedClass,
                            )}
                        >
                            or use your email
                        </div>

                        <div key={mode} className="space-y-4">
                            {isRegistration && (
                                <AccountField
                                    id="reader-name"
                                    label="Full name"
                                    icon={UserRound}
                                    placeholder="Your full name"
                                />
                            )}
                            <AccountField
                                id="reader-email"
                                label="Email address"
                                icon={Mail}
                                type="email"
                                placeholder="name@example.com"
                            />
                            <AccountField
                                id="reader-password"
                                label="Password"
                                icon={LockKeyhole}
                                type="password"
                                placeholder="Enter password"
                                hint={
                                    isRegistration ? '8+ characters' : undefined
                                }
                            />
                            {isRegistration ? (
                                <>
                                    <AccountField
                                        id="reader-password-confirmation"
                                        label="Confirm password"
                                        icon={LockKeyhole}
                                        type="password"
                                        placeholder="Repeat your password"
                                    />
                                    <label className="flex items-start gap-2.5 rounded-lg bg-[#f4f0e9] px-3 py-2.5 text-xs leading-relaxed dark:bg-[#1d3038]">
                                        <Checkbox
                                            aria-label="Agree to the Terms of Use and Privacy Policy"
                                            className="mt-0.5"
                                        />
                                        <span>
                                            I agree to the{' '}
                                            <strong>Terms of Use</strong> and{' '}
                                            <strong>Privacy Policy</strong>.
                                        </span>
                                    </label>
                                </>
                            ) : (
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2.5">
                                        <Checkbox id="reader-remember" />
                                        <Label
                                            htmlFor="reader-remember"
                                            className="text-xs"
                                        >
                                            Keep me signed in
                                        </Label>
                                    </div>
                                    <button
                                        type="button"
                                        disabled
                                        className="text-xs font-semibold text-[#934623] disabled:opacity-65 dark:text-[#f4b07a]"
                                    >
                                        Forgot password?
                                    </button>
                                </div>
                            )}

                            <Button
                                disabled
                                className="h-11 w-full rounded-lg bg-[#934623] text-sm font-semibold text-white disabled:opacity-65 dark:bg-[#f4b07a] dark:text-[#291d17]"
                            >
                                {isRegistration
                                    ? 'Create my account'
                                    : 'Sign in'}{' '}
                                <ArrowRight aria-hidden="true" />
                            </Button>
                        </div>

                        <footer
                            className={cn(
                                'mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#ded8ce] pt-4 text-xs dark:border-[#33464b]',
                                mutedClass,
                            )}
                        >
                            <p>Design preview</p>
                            <Link
                                href={adminLogin()}
                                className="rounded-sm font-semibold text-[#934623] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#934623] dark:text-[#f4b07a] dark:focus-visible:outline-[#f4b07a]"
                            >
                                Admin sign-in
                            </Link>
                        </footer>
                    </section>
                </main>
            </div>
        </div>
    );
}
