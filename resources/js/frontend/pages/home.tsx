import { Head, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useContext, useEffect, useRef, useState } from 'react';
import { ArticleGridSkeleton } from '@/frontend/components/blog/loading';
import {
    ArticleCard,
    FeaturedCard,
    SupportingCard,
} from '@/frontend/components/blog/post-cards';
import {
    blogRouteOptions,
    blogTagLabel,
    useBlog,
} from '@/frontend/hooks/use-blog';
import { BlogNavigationContext } from '@/frontend/hooks/use-blog-navigation';
import BlogLayout from '@/frontend/layouts/blog-layout';
import { home } from '@/routes';
import type { PostSummary } from '@/frontend/types/blog';

export default function Home({
    posts,
    initialTopic: selectedTopic,
    initialTag: selectedTag,
    availableTags,
}: {
    posts: PostSummary[];
    initialTopic: string | null;
    initialTag: string | null;
    availableTags: string[];
}) {
    const { copy, locale, urls } = useBlog();
    const lead = posts[0];
    const recommendedPosts = posts.slice(1, 4);
    const latestPosts = posts.filter(
        (post) =>
            (!selectedTopic || post.category === selectedTopic) &&
            (!selectedTag || post.tags.includes(selectedTag)),
    );

    function selectTag(tag: string | null) {
        if (tag === selectedTag) {
            return;
        }

        router.get(
            home.url(blogRouteOptions(locale, selectedTopic, tag)),
            {},
            {
                only: ['initialTag'],
                preserveState: true,
                preserveScroll: true,
            },
        );
    }

    return (
        <BlogLayout activeTopic={selectedTopic} activeTag={selectedTag}>
            <Head title={copy.siteName}>
                <meta name="description" content={copy.description} />
                <link rel="canonical" href={urls[locale]} />
                <link rel="alternate" hrefLang="en" href={urls.en} />
                <link rel="alternate" hrefLang="bn" href={urls.bn} />
            </Head>

            <h1 className="sr-only">{copy.siteName}</h1>

            {lead && (
                <section
                    id="featured"
                    aria-labelledby="featured-heading"
                    className="mt-4 scroll-mt-20 sm:mt-5"
                >
                    <h2
                        id="featured-heading"
                        className="mb-2.5 flex items-center gap-3 text-xs font-bold tracking-[0.16em] text-journal-accent uppercase after:h-px after:flex-1 after:bg-journal-line"
                    >
                        {copy.featured}
                    </h2>
                    <div
                        className={`grid gap-3 ${recommendedPosts.length ? 'lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]' : ''}`}
                    >
                        <FeaturedCard post={lead} />
                        {recommendedPosts.length > 0 && (
                            <aside
                                aria-label={copy.recommended}
                                className="grid min-w-0 gap-2 self-start sm:grid-cols-3 lg:auto-rows-fr lg:grid-cols-1 lg:self-stretch"
                            >
                                {recommendedPosts.map((post) => (
                                    <SupportingCard
                                        key={post.slug}
                                        post={post}
                                    />
                                ))}
                            </aside>
                        )}
                    </div>
                </section>
            )}

            <section
                id="latest"
                aria-labelledby="latest-heading"
                className="mt-7 scroll-mt-20 sm:mt-9"
            >
                <div
                    id="tags"
                    className="sticky top-(--journal-header-height) z-20 flex scroll-mt-20 flex-col gap-3 border-b border-journal-line bg-journal-paper py-2.5 md:flex-row md:items-center md:justify-between"
                >
                    <h2
                        id="latest-heading"
                        className="shrink-0 font-editorial text-3xl leading-none font-bold tracking-tight sm:text-4xl"
                    >
                        {copy.latest}
                    </h2>
                    {availableTags.length > 0 && (
                        <TagFilters
                            tags={availableTags}
                            selectedTag={selectedTag}
                            onSelect={selectTag}
                        />
                    )}
                </div>
                <LatestArticleGrid posts={latestPosts} />
            </section>
        </BlogLayout>
    );
}

function LatestArticleGrid({ posts }: { posts: PostSummary[] }) {
    const { copy, locale } = useBlog();
    const loading = useContext(BlogNavigationContext) === 'filter';

    return (
        <>
            <p className="sr-only" aria-live="polite">
                {!loading &&
                    `${copy.results}: ${new Intl.NumberFormat(locale).format(posts.length)}`}
            </p>
            <div
                id="latest-articles"
                aria-busy={loading}
                className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4"
            >
                {loading ? (
                    <ArticleGridSkeleton />
                ) : posts.length ? (
                    posts.map((post) => (
                        <ArticleCard key={post.slug} post={post} compact />
                    ))
                ) : (
                    <p className="py-3 text-journal-muted">{copy.noArticles}</p>
                )}
            </div>
        </>
    );
}

function TagFilters({
    tags,
    selectedTag,
    onSelect,
}: {
    tags: string[];
    selectedTag: string | null;
    onSelect: (tag: string | null) => void;
}) {
    const { copy, locale } = useBlog();
    const tagTrack = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    useEffect(() => {
        const track = tagTrack.current;
        if (!track) {
            return;
        }

        const syncScrollControls = () => {
            setCanScrollLeft(track.scrollLeft > 1);
            setCanScrollRight(
                track.scrollWidth - track.clientWidth - track.scrollLeft > 1,
            );
        };

        const observer = new ResizeObserver(syncScrollControls);
        observer.observe(track);
        if (track.firstElementChild) {
            observer.observe(track.firstElementChild);
        }
        track.addEventListener('scroll', syncScrollControls, { passive: true });

        return () => {
            observer.disconnect();
            track.removeEventListener('scroll', syncScrollControls);
        };
    }, []);

    function scrollTags(direction: -1 | 1) {
        const track = tagTrack.current;
        if (track) {
            track.scrollBy({ left: direction * track.clientWidth * 0.75 });
        }
    }

    return (
        <div
            role="group"
            aria-label={copy.filterTags}
            className="flex min-w-0 items-center gap-1.5"
        >
            <TagArrow
                direction="left"
                disabled={!canScrollLeft}
                onClick={() => scrollTags(-1)}
            />
            <div
                id="tag-list"
                ref={tagTrack}
                className="max-w-[17rem] min-w-0 [scrollbar-width:none] overflow-x-auto motion-safe:scroll-smooth"
            >
                <div className="flex w-max gap-1">
                    {[null, ...tags].map((tag) => (
                        <button
                            key={tag ?? 'all-tags'}
                            type="button"
                            aria-pressed={selectedTag === tag}
                            aria-controls="latest-articles"
                            onClick={() => onSelect(tag)}
                            className="min-h-9 shrink-0 cursor-pointer rounded-full border border-transparent px-2.5 text-sm font-semibold whitespace-nowrap text-journal-muted transition-colors hover:bg-journal-tint hover:text-journal-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-journal-accent aria-pressed:border-journal-accent aria-pressed:bg-journal-tint aria-pressed:text-journal-accent"
                        >
                            {tag === null
                                ? copy.allTags
                                : blogTagLabel(tag, locale)}
                        </button>
                    ))}
                </div>
            </div>
            <TagArrow
                direction="right"
                disabled={!canScrollRight}
                onClick={() => scrollTags(1)}
            />
        </div>
    );
}

function TagArrow({
    direction,
    disabled,
    onClick,
}: {
    direction: 'left' | 'right';
    disabled: boolean;
    onClick: () => void;
}) {
    const { copy } = useBlog();
    const Icon = direction === 'left' ? ChevronLeft : ChevronRight;

    return (
        <button
            type="button"
            aria-label={
                direction === 'left' ? copy.scrollLeft : copy.scrollRight
            }
            aria-controls="tag-list"
            disabled={disabled}
            onClick={onClick}
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-journal-line bg-journal-panel text-journal-ink transition-colors hover:border-journal-accent hover:text-journal-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journal-accent disabled:cursor-default disabled:opacity-40 disabled:hover:border-journal-line disabled:hover:text-journal-ink"
        >
            <Icon aria-hidden="true" className="size-4" />
        </button>
    );
}
