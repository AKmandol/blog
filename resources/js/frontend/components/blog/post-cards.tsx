import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import {
    blogRouteOptions,
    blogTopicLabel,
    useBlog,
} from '@/frontend/hooks/use-blog';
import { show } from '@/routes/blog';
import type { PostSummary } from '@/frontend/types/blog';

const dateOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
} as const;
const dateFormats = {
    en: new Intl.DateTimeFormat('en-GB', dateOptions),
    bn: new Intl.DateTimeFormat('bn-BD', dateOptions),
};

export function PostDate({ value }: { value: string }) {
    const { locale } = useBlog();

    return (
        <time dateTime={value}>
            {dateFormats[locale].format(new Date(value))}
        </time>
    );
}

export function FeaturedCard({ post }: { post: PostSummary }) {
    const { copy, locale } = useBlog();

    return (
        <article className="group relative isolate grid min-h-[21rem] min-w-0 overflow-hidden rounded-xl bg-[#141722] text-white sm:min-h-[23rem] lg:min-h-[27rem]">
            <img
                src={post.image}
                alt=""
                fetchPriority="high"
                decoding="async"
                className="absolute inset-0 -z-20 size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.04]"
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-linear-to-t from-[#101420] via-[#101420]/75 via-46% to-[#101420]/5"
            />
            <Link
                href={show(post.slug, blogRouteOptions(locale))}
                className="flex flex-col items-start justify-end gap-2 rounded-xl p-4 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#ffc38d] sm:p-6"
            >
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-200">
                    <span className="rounded-full bg-[#ffc38d] px-2.5 py-1 text-[0.6875rem] leading-none font-bold tracking-wider text-[#141722] uppercase">
                        {blogTopicLabel(post.category, locale)}
                    </span>
                    <PostDate value={post.publishedAt} />
                </div>
                <h3 className="max-w-2xl font-editorial text-3xl leading-tight font-bold tracking-tight text-pretty sm:text-4xl xl:text-5xl">
                    {post.title}
                </h3>
                <p className="max-w-md text-sm leading-snug text-slate-200">
                    {post.excerpt}
                </p>
                <span
                    aria-hidden="true"
                    className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-black/15 px-3 py-1.5 text-xs font-semibold text-white transition-colors group-hover:border-[#ffc38d] group-hover:bg-[#ffc38d] group-hover:text-[#141722]"
                >
                    {copy.readArticle}
                    <ArrowUpRight className="size-3.5" />
                </span>
            </Link>
        </article>
    );
}

export function SupportingCard({ post }: { post: PostSummary }) {
    const { locale } = useBlog();

    return (
        <article className="min-w-0 overflow-hidden rounded-xl border border-journal-line bg-journal-panel transition-colors hover:border-journal-accent">
            <Link
                href={show(post.slug, blogRouteOptions(locale))}
                className="group grid h-full min-h-24 grid-cols-[36%_minmax(0,1fr)] rounded-xl focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-journal-accent sm:max-lg:grid-cols-1 sm:max-lg:grid-rows-[auto_1fr] xl:grid-cols-[40%_minmax(0,1fr)]"
            >
                <div className="relative overflow-hidden bg-journal-tint sm:max-lg:aspect-[2.25]">
                    <img
                        src={post.image}
                        alt=""
                        decoding="async"
                        className="absolute inset-0 size-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.04]"
                    />
                </div>
                <div className="flex min-w-0 flex-col justify-center gap-0.5 px-3 py-2">
                    <span className="text-xs font-bold tracking-wide text-journal-accent uppercase">
                        {blogTopicLabel(post.category, locale)}
                    </span>
                    <h3 className="line-clamp-2 font-editorial text-base leading-tight font-bold text-pretty group-hover:underline xl:text-lg">
                        {post.title}
                    </h3>
                    <span className="text-xs text-journal-muted">
                        <PostDate value={post.publishedAt} />
                    </span>
                </div>
            </Link>
        </article>
    );
}

export function ArticleCard({
    post,
    compact = false,
}: {
    post: PostSummary;
    compact?: boolean;
}) {
    const { locale } = useBlog();

    return (
        <article
            className={`group min-w-0 ${compact ? 'overflow-hidden rounded-lg border border-journal-line bg-journal-panel transition-colors hover:border-journal-accent' : ''}`}
        >
            <Link
                href={show(post.slug, blogRouteOptions(locale))}
                className={`flex h-full flex-col focus-visible:outline-2 focus-visible:outline-journal-accent ${compact ? 'rounded-lg focus-visible:-outline-offset-2' : 'gap-3 rounded-sm focus-visible:outline-offset-4'}`}
            >
                <img
                    src={post.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className={`w-full bg-journal-tint object-cover ${compact ? 'aspect-[2.25]' : 'aspect-video rounded-sm'}`}
                />
                <div
                    className={`flex flex-col ${compact ? 'gap-1.5 px-3 py-2.5' : 'gap-3'}`}
                >
                    <div className="flex items-center gap-2 text-xs font-semibold">
                        <span className="tracking-wide text-journal-accent uppercase">
                            {blogTopicLabel(post.category, locale)}
                        </span>
                        <span aria-hidden="true" className="text-journal-muted">
                            /
                        </span>
                        <span className="text-journal-muted">
                            <PostDate value={post.publishedAt} />
                        </span>
                    </div>
                    <div className="flex items-start justify-between gap-2">
                        <h3
                            className={`font-editorial leading-tight font-bold text-pretty group-hover:underline ${compact ? 'text-xl' : 'text-[1.35rem]'}`}
                        >
                            {post.title}
                        </h3>
                        <ArrowUpRight
                            aria-hidden="true"
                            className="mt-0.5 size-4 shrink-0 text-journal-accent"
                        />
                    </div>
                    <p
                        className={`text-sm text-journal-muted ${compact ? 'line-clamp-2 leading-snug' : 'leading-relaxed'}`}
                    >
                        {post.excerpt}
                    </p>
                </div>
            </Link>
        </article>
    );
}

export function PostList({ posts }: { posts: PostSummary[] }) {
    const { locale } = useBlog();

    return (
        <ul className="divide-y divide-journal-line">
            {posts.map((post) => (
                <li key={post.slug} className="py-3 first:pt-0 last:pb-0">
                    <Link
                        href={show(post.slug, blogRouteOptions(locale))}
                        className="group flex items-center gap-3 focus-visible:outline-journal-accent"
                    >
                        <img
                            src={post.image}
                            alt=""
                            loading="lazy"
                            width={80}
                            height={56}
                            className="h-14 w-20 shrink-0 rounded-sm bg-journal-tint object-cover"
                        />
                        <span className="flex flex-col gap-1">
                            <span className="text-sm leading-snug font-bold group-hover:underline">
                                {post.title}
                            </span>
                            <span className="text-xs text-journal-muted">
                                <PostDate value={post.publishedAt} />
                            </span>
                        </span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
