import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import {
    ArrowDownRight,
    ArrowLeft,
    BookOpen,
    CalendarDays,
    Clock3,
    Copy,
    Facebook,
    Linkedin,
    Tag,
} from 'lucide-react';
import { Discussion } from '@/frontend/components/blog/discussion';
import {
    ArticleCard,
    PostDate,
    PostList,
} from '@/frontend/components/blog/post-cards';
import {
    blogRouteOptions,
    blogTopicLabel,
    useBlog,
} from '@/frontend/hooks/use-blog';
import { useClipboard } from '@/shared/hooks/use-clipboard';
import BlogLayout from '@/frontend/layouts/blog-layout';
import { home } from '@/routes';
import type {
    BlogPost,
    CommentThread,
    PostSummary,
} from '@/frontend/types/blog';

export default function Show({
    post,
    related,
    picks,
    canonical,
    comments,
}: {
    post: BlogPost;
    related: PostSummary[];
    picks: PostSummary[];
    canonical: string;
    comments: CommentThread[];
}) {
    const { copy, locale, urls } = useBlog();
    const words = post.sections
        .flatMap((section) => section.paragraphs)
        .join(' ')
        .trim()
        .split(/\s+/u).length;
    const minutes = new Intl.NumberFormat(locale).format(
        Math.max(1, Math.ceil(words / 220)),
    );

    return (
        <BlogLayout>
            <Head title={post.title}>
                <meta name="description" content={post.excerpt} />
                <link rel="canonical" href={canonical} />
                <link rel="alternate" hrefLang="en" href={urls.en} />
                <link rel="alternate" hrefLang="bn" href={urls.bn} />
                <meta property="og:type" content="article" />
                <meta property="og:title" content={post.title} />
                <meta property="og:description" content={post.excerpt} />
                <meta property="og:url" content={canonical} />
                <meta
                    property="og:image"
                    content={new URL(post.image, canonical).href}
                />
                <meta property="og:image:alt" content={post.imageAlt} />
            </Head>

            <div className="mx-auto max-w-[1120px]">
                <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 py-4 text-sm text-journal-muted sm:py-5">
                    <Link
                        href={home.url(blogRouteOptions(locale)) + '#latest'}
                        className="inline-flex items-center gap-1.5 font-semibold text-journal-ink hover:text-journal-accent hover:underline"
                    >
                        <ArrowLeft aria-hidden="true" className="size-4" />{' '}
                        {copy.allArticles}
                    </Link>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span className="inline-flex items-center gap-1.5">
                            <CalendarDays
                                aria-hidden="true"
                                className="size-4 text-journal-accent"
                            />
                            <span className="sr-only">{copy.published}</span>
                            <PostDate value={post.publishedAt} />
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <Clock3
                                aria-hidden="true"
                                className="size-4 text-journal-accent"
                            />{' '}
                            {minutes} {copy.minutesRead}
                        </span>
                    </div>
                </div>

                <img
                    src={post.image}
                    alt={post.imageAlt}
                    fetchPriority="high"
                    className="aspect-[16/10] w-full rounded-2xl bg-journal-tint object-cover sm:aspect-[2/1]"
                />

                <h1 className="mt-7 max-w-4xl font-editorial text-4xl leading-[1.06] font-bold tracking-tight text-pretty sm:mt-10 sm:text-5xl">
                    {post.title}
                </h1>

                <div className="mt-7 grid items-start gap-8 sm:mt-9 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10 xl:gap-14">
                    <StoryRail
                        post={post}
                        picks={picks}
                        canonical={canonical}
                    />

                    <article className="min-w-0">
                        <div className="flex max-w-[72ch] flex-col gap-8 text-base leading-[1.8] sm:text-[1.0625rem]">
                            {post.sections.map((section) => (
                                <section
                                    key={section.id}
                                    id={section.id}
                                    className="flex scroll-mt-20 flex-col gap-3"
                                >
                                    <h2 className="font-editorial text-2xl leading-tight font-bold sm:text-[1.7rem]">
                                        {section.heading}
                                    </h2>
                                    {section.paragraphs.map((paragraph) => (
                                        <p
                                            key={paragraph}
                                            className="text-journal-muted"
                                        >
                                            {paragraph}
                                        </p>
                                    ))}
                                </section>
                            ))}
                        </div>

                        <div className="mt-9 rounded-2xl bg-journal-tint p-5 sm:p-7">
                            <h2 className="text-xl font-bold">
                                {copy.joinDiscussion}
                            </h2>
                            <p className="mt-1 text-sm text-journal-muted">
                                {copy.discussionPrompt}
                            </p>
                            <a
                                href="#discussion"
                                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-journal-ink px-3 py-2 text-sm font-semibold text-journal-paper hover:opacity-85"
                            >
                                {copy.discussion}{' '}
                                <ArrowDownRight
                                    aria-hidden="true"
                                    className="size-4"
                                />
                            </a>
                        </div>
                        <Discussion
                            key={post.slug}
                            slug={post.slug}
                            comments={comments}
                        />
                    </article>
                </div>
            </div>

            <section
                aria-labelledby="related-heading"
                className="mx-auto mt-12 max-w-[1120px] border-t border-journal-line pt-7 sm:mt-16 sm:pt-9"
            >
                <h2
                    id="related-heading"
                    className="font-editorial text-3xl leading-tight font-bold"
                >
                    {copy.related}
                </h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {related.map((article) => (
                        <ArticleCard
                            key={article.slug}
                            post={article}
                            compact
                        />
                    ))}
                </div>
            </section>
        </BlogLayout>
    );
}

function StoryRail({
    post,
    picks,
    canonical,
}: {
    post: BlogPost;
    picks: PostSummary[];
    canonical: string;
}) {
    const { copy, locale } = useBlog();
    const [, copyToClipboard] = useClipboard();
    const [copyStatus, setCopyStatus] = useState('');
    const encodedUrl = encodeURIComponent(canonical);
    const shareClass =
        'inline-grid size-9 place-items-center rounded-full border border-journal-line text-journal-muted transition-colors hover:border-journal-accent hover:text-journal-accent focus-visible:outline-2 focus-visible:outline-journal-accent';

    return (
        <aside
            aria-labelledby="details-heading"
            className="flex min-w-0 flex-col gap-5"
        >
            <div className="flex flex-col gap-2">
                <h2
                    id="details-heading"
                    className="text-xs font-bold tracking-widest text-journal-muted uppercase"
                >
                    {copy.storyDetails}
                </h2>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                    <Link
                        href={
                            home.url(blogRouteOptions(locale, post.category)) +
                            '#latest'
                        }
                        className="flex items-center gap-2.5 rounded-xl border border-journal-line bg-journal-panel p-2.5 hover:border-journal-accent"
                    >
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-journal-tint text-journal-accent">
                            <Tag aria-hidden="true" className="size-4" />
                        </span>
                        <span className="text-sm leading-snug font-semibold">
                            <span className="block text-xs font-normal text-journal-muted">
                                {copy.category}
                            </span>
                            {blogTopicLabel(post.category, locale)}
                        </span>
                    </Link>
                    <div className="flex items-center gap-2.5 rounded-xl border border-journal-line bg-journal-panel p-2.5">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-journal-tint text-journal-accent">
                            <BookOpen aria-hidden="true" className="size-4" />
                        </span>
                        <span className="text-sm leading-snug font-semibold">
                            <span className="block text-xs font-normal text-journal-muted">
                                {copy.author}
                            </span>
                            {copy.siteName}
                        </span>
                    </div>
                </div>
            </div>

            <div className="border-l-2 border-journal-accent pl-3">
                <h2 className="text-xs font-bold tracking-widest text-journal-accent uppercase">
                    {copy.brief}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-journal-muted">
                    {post.excerpt}
                </p>
            </div>

            <section className="hidden lg:block">
                <h2 className="mb-3 text-xs font-bold tracking-widest text-journal-muted uppercase">
                    {copy.recommended}
                </h2>
                <PostList posts={picks} />
            </section>

            <div className="border-t border-journal-line pt-3">
                <h2 className="mb-2 text-xs font-bold tracking-widest text-journal-muted uppercase">
                    {copy.share}
                </h2>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        aria-label={copy.copyLink}
                        title={copy.copyLink}
                        className={shareClass}
                        onClick={async () =>
                            setCopyStatus(
                                (await copyToClipboard(canonical))
                                    ? copy.linkCopied
                                    : copy.copyFailed,
                            )
                        }
                    >
                        <Copy aria-hidden="true" className="size-4" />
                    </button>
                    <a
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={copy.shareFacebook}
                        title={copy.shareFacebook}
                        className={shareClass}
                    >
                        <Facebook aria-hidden="true" className="size-4" />
                    </a>
                    <a
                        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={copy.shareLinkedIn}
                        title={copy.shareLinkedIn}
                        className={shareClass}
                    >
                        <Linkedin aria-hidden="true" className="size-4" />
                    </a>
                </div>
                <p role="status" className="mt-1 text-xs text-journal-muted">
                    {copyStatus}
                </p>
            </div>
        </aside>
    );
}
