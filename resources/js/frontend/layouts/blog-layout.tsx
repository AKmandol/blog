import { Link, usePage } from '@inertiajs/react';
import {
    ArrowUp,
    ArrowUpRight,
    BookOpen,
    Check,
    ChevronDown,
    Facebook,
    Languages,
    LayoutGrid,
    Linkedin,
    Mail,
    Moon,
    Sun,
    UserRound,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { BlogPageSkeleton } from '@/frontend/components/blog/loading';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import { useAppearance } from '@/shared/hooks/use-appearance';
import {
    blogRouteOptions,
    blogTopicLabel,
    useBlog,
} from '@/frontend/hooks/use-blog';
import {
    BlogNavigationContext,
    usePendingBlogVisit,
} from '@/frontend/hooks/use-blog-navigation';
import { home } from '@/routes';
import { dashboard } from '@/routes/admin';
import { login as readerLogin } from '@/routes/reader';

const layoutWidth = 'mx-auto w-full max-w-[1320px] px-4 sm:px-8';
const headerControl =
    'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-journal-line bg-journal-panel px-2.5 text-sm font-semibold text-journal-ink transition-colors hover:border-journal-accent hover:bg-journal-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journal-accent';

function BrandMark() {
    return (
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#ffc38d] text-[#211813] sm:size-10">
            <BookOpen
                aria-hidden="true"
                className="size-4.5"
                strokeWidth={1.8}
            />
        </span>
    );
}

function ThemeButton() {
    const { updateAppearance } = useAppearance();
    const { copy } = useBlog();

    return (
        <button
            type="button"
            className={`${headerControl} size-10 cursor-pointer p-0`}
            onClick={() =>
                updateAppearance(
                    document.documentElement.classList.contains('dark')
                        ? 'light'
                        : 'dark',
                )
            }
        >
            <Moon aria-hidden="true" className="size-4 dark:hidden" />
            <Sun aria-hidden="true" className="hidden size-4 dark:block" />
            <span className="sr-only dark:hidden">{copy.darkMode}</span>
            <span className="sr-only hidden dark:block">{copy.lightMode}</span>
        </button>
    );
}

function BlogHeader({
    activeTopic,
    activeTag,
}: {
    activeTopic: string | null;
    activeTag: string | null;
}) {
    const { copy, locale, urls } = useBlog();
    const {
        component,
        props: { auth },
    } = usePage();
    const isHomepage = component === 'frontend/pages/home';
    const nextLocale = locale === 'en' ? 'bn' : 'en';
    const languageUrl = isHomepage
        ? home.url(blogRouteOptions(nextLocale, activeTopic, activeTag)) +
          (activeTopic || activeTag ? '#latest' : '')
        : urls[nextLocale];
    const accountLabel = auth.admin ? copy.dashboard : copy.login;

    return (
        <header className="sticky top-0 z-30 h-(--journal-header-height) shrink-0 border-b border-journal-line bg-journal-panel shadow-sm">
            <div
                className={`${layoutWidth} flex h-full items-center gap-2 py-2 sm:gap-4`}
            >
                <Link
                    href={home.url(blogRouteOptions(locale))}
                    className="inline-flex min-w-0 shrink-0 items-center gap-2 rounded-lg font-editorial text-lg leading-tight font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journal-accent xl:text-xl"
                >
                    <BrandMark />
                    <span className="sr-only md:not-sr-only">
                        {copy.siteName}
                    </span>
                </Link>

                <BlogCategories
                    activeTopic={activeTopic}
                    activeTag={activeTag}
                />

                <div
                    role="group"
                    aria-label={copy.headerActions}
                    className="flex shrink-0 items-center gap-1.5 sm:gap-2"
                >
                    <a
                        href={languageUrl}
                        hrefLang={nextLocale}
                        aria-label={copy.switchLanguage}
                        className={headerControl}
                    >
                        <Languages
                            aria-hidden="true"
                            className="hidden size-4 text-journal-accent min-[360px]:block"
                        />
                        <span lang={nextLocale}>
                            {nextLocale === 'bn' ? 'বাংলা' : 'English'}
                        </span>
                    </a>
                    <ThemeButton />
                    <a
                        href={auth.admin ? dashboard.url() : readerLogin.url()}
                        title={accountLabel}
                        className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg bg-[#1b1d28] px-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#343642] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journal-accent sm:px-4 dark:bg-[#ffc38d] dark:text-[#211813] dark:hover:bg-[#f6ad6d]"
                    >
                        <UserRound aria-hidden="true" className="size-4" />
                        <span className="sr-only sm:not-sr-only">
                            {accountLabel}
                        </span>
                    </a>
                </div>
            </div>
        </header>
    );
}

function BlogCategories({
    activeTopic,
    activeTag,
}: {
    activeTopic: string | null;
    activeTag: string | null;
}) {
    const { copy, locale, topics } = useBlog();
    const isHomepage = usePage().component === 'frontend/pages/home';
    const categoryNav = useRef<HTMLElement>(null);
    const links = [null, ...topics].map((topic) => ({
        key: topic ?? 'all-categories',
        label:
            topic === null ? copy.allArticles : blogTopicLabel(topic, locale),
        href:
            home.url(
                blogRouteOptions(
                    locale,
                    topic,
                    isHomepage && topic !== null && topic === activeTopic
                        ? activeTag
                        : null,
                ),
            ) + '#latest',
        active: isHomepage && topic === activeTopic,
    }));

    useEffect(() => {
        const nav = categoryNav.current;
        const active = nav?.querySelector('[aria-current="page"]');

        if (
            nav &&
            active &&
            nav.clientWidth > 0 &&
            nav.scrollWidth > nav.clientWidth
        ) {
            const item = active.getBoundingClientRect();
            const viewport = nav.getBoundingClientRect();
            if (item.right > viewport.right) {
                nav.scrollLeft += item.right - viewport.right;
            } else if (item.left < viewport.left) {
                nav.scrollLeft += item.left - viewport.left;
            }
        }
    }, [activeTopic, isHomepage, locale]);

    return (
        <div className="flex min-w-0 flex-1 items-center gap-1.5 lg:rounded-xl lg:border lg:border-journal-line lg:bg-journal-tint lg:p-1">
            <nav
                ref={categoryNav}
                aria-label={copy.categories}
                className="hidden min-w-0 flex-1 [scrollbar-width:none] items-center gap-0.5 overflow-x-auto lg:flex"
            >
                {links.map(({ key, label, href, active }) => (
                    <Link
                        key={key}
                        href={href}
                        aria-current={active ? 'page' : undefined}
                        className="inline-flex min-h-9 shrink-0 items-center rounded-md px-2.5 text-sm font-semibold whitespace-nowrap text-journal-ink transition-colors hover:bg-journal-panel hover:text-journal-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-journal-accent aria-[current=page]:bg-journal-ink aria-[current=page]:text-journal-paper"
                    >
                        {label}
                    </Link>
                ))}
            </nav>

            <DropdownMenu modal={false}>
                <DropdownMenuTrigger
                    aria-label={copy.categories}
                    className={`${headerControl} shrink-0 cursor-pointer lg:min-h-9`}
                >
                    <LayoutGrid
                        aria-hidden="true"
                        className="size-4 text-journal-accent lg:hidden"
                    />
                    <span className="hidden min-[380px]:inline">
                        {copy.categories}
                    </span>
                    <ChevronDown
                        aria-hidden="true"
                        className="hidden size-3.5 lg:block"
                    />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    align="start"
                    sideOffset={8}
                    lang={locale}
                    className="journal-menu max-h-[min(24rem,var(--radix-dropdown-menu-content-available-height))] w-60 max-w-[calc(100vw-2rem)] overflow-y-auto"
                >
                    <DropdownMenuLabel>{copy.categories}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {links.map(({ key, label, href, active }) => (
                        <DropdownMenuItem
                            key={key}
                            asChild
                            className="min-h-9 cursor-pointer justify-between aria-[current=page]:font-bold"
                        >
                            <Link
                                href={href}
                                aria-current={active ? 'page' : undefined}
                            >
                                <span className="min-w-0 wrap-break-word">
                                    {label}
                                </span>
                                {active && (
                                    <Check
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                )}
                            </Link>
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}

function BlogFooter() {
    const { copy, locale, topics, urls } = useBlog();
    const homeUrl = home.url(blogRouteOptions(locale));
    const currentUrl = encodeURIComponent(urls[locale]);
    const shareLinks = [
        {
            label: copy.shareFacebook,
            Icon: Facebook,
            href: `https://www.facebook.com/sharer/sharer.php?u=${currentUrl}`,
            external: true,
        },
        {
            label: copy.shareLinkedIn,
            Icon: Linkedin,
            href: `https://www.linkedin.com/sharing/share-offsite/?url=${currentUrl}`,
            external: true,
        },
        {
            label: copy.shareEmail,
            Icon: Mail,
            href: `mailto:?subject=${encodeURIComponent(copy.siteName)}&body=${currentUrl}`,
            external: false,
        },
    ];
    const footerLink =
        'inline-flex min-h-8 items-center gap-1.5 rounded-sm text-sm text-[#ddd9e4] underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc38d]';

    return (
        <footer className="mt-12 border-t border-white/10 bg-[#171924] text-[#fbf4ea] sm:mt-16">
            <div className={layoutWidth}>
                <div className="grid grid-cols-2 gap-x-6 gap-y-7 py-8 sm:gap-x-9 sm:py-11 lg:grid-cols-[minmax(0,1.8fr)_1fr_1fr]">
                    <div className="col-span-2 flex max-w-sm flex-col items-start gap-4 lg:col-span-1">
                        <Link
                            href={homeUrl}
                            className="inline-flex items-center gap-2.5 rounded-lg font-editorial text-2xl leading-tight font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffc38d]"
                        >
                            <BrandMark />
                            {copy.siteName}
                        </Link>
                        <p className="text-sm leading-relaxed text-[#c8c6d0]">
                            {copy.description}
                        </p>
                        <div
                            className="flex flex-wrap items-center gap-2"
                            role="group"
                            aria-label={copy.share}
                        >
                            {shareLinks.map(
                                ({ label, href, Icon, external }) => (
                                    <a
                                        key={label}
                                        href={href}
                                        aria-label={label}
                                        title={label}
                                        target={external ? '_blank' : undefined}
                                        rel={
                                            external
                                                ? 'noopener noreferrer'
                                                : undefined
                                        }
                                        className="inline-grid size-10 place-items-center rounded-lg border border-white/20 text-[#ffc38d] transition-colors hover:border-[#ffc38d] hover:bg-[#ffc38d] hover:text-[#211813] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc38d]"
                                    >
                                        <Icon
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                    </a>
                                ),
                            )}
                        </div>
                    </div>

                    <nav aria-labelledby="footer-explore" className="min-w-0">
                        <h2
                            id="footer-explore"
                            className="mb-2 text-sm font-bold text-[#ffc38d]"
                        >
                            {copy.explore}
                        </h2>
                        <ul>
                            <li>
                                <Link
                                    href={homeUrl + '#featured'}
                                    className={footerLink}
                                >
                                    {copy.featured}
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href={homeUrl + '#latest'}
                                    className={footerLink}
                                >
                                    {copy.latest}
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href={homeUrl + '#tags'}
                                    className={footerLink}
                                >
                                    {copy.tags}
                                </Link>
                            </li>
                        </ul>
                    </nav>

                    <nav
                        aria-labelledby="footer-categories"
                        className="min-w-0"
                    >
                        <h2
                            id="footer-categories"
                            className="mb-2 text-sm font-bold text-[#ffc38d]"
                        >
                            {copy.categories}
                        </h2>
                        <ul>
                            {topics.map((topic) => (
                                <li key={topic}>
                                    <Link
                                        href={
                                            home.url(
                                                blogRouteOptions(locale, topic),
                                            ) + '#latest'
                                        }
                                        className={footerLink}
                                    >
                                        {blogTopicLabel(topic, locale)}
                                        <ArrowUpRight
                                            aria-hidden="true"
                                            className="size-3 shrink-0 text-[#ffc38d]"
                                        />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 py-4">
                    <p className="text-xs text-[#c8c6d0]">© {copy.siteName}</p>
                    <a
                        href="#page-top"
                        className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-white/20 px-3 text-sm font-semibold transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc38d]"
                    >
                        {copy.backToTop}
                        <ArrowUp
                            aria-hidden="true"
                            className="size-4 text-[#ffc38d]"
                        />
                    </a>
                </div>
            </div>
        </footer>
    );
}

export default function BlogLayout({
    children,
    activeTopic = null,
    activeTag = null,
}: {
    children: ReactNode;
    activeTopic?: string | null;
    activeTag?: string | null;
}) {
    const { copy, locale } = useBlog();
    const destination = usePendingBlogVisit();
    const pageLoading = destination === 'home' || destination === 'article';

    return (
        <div
            id="page-top"
            tabIndex={-1}
            lang={locale}
            className="journal flex min-h-screen flex-col bg-journal-paper text-journal-ink"
        >
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-white focus:p-3 focus:text-slate-950"
            >
                {copy.skip}
            </a>
            <BlogHeader activeTopic={activeTopic} activeTag={activeTag} />
            <p role="status" className="sr-only">
                {destination === 'filter'
                    ? copy.loadingArticles
                    : pageLoading
                      ? copy.loadingPage
                      : ''}
            </p>
            <main
                id="main-content"
                tabIndex={-1}
                aria-busy={pageLoading}
                className={`${layoutWidth} flex-1 scroll-mt-20`}
            >
                {pageLoading && <BlogPageSkeleton destination={destination} />}
                <div hidden={pageLoading}>
                    <BlogNavigationContext.Provider value={destination}>
                        {children}
                    </BlogNavigationContext.Provider>
                </div>
            </main>
            <BlogFooter />
        </div>
    );
}
