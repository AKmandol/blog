import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    BookOpen,
    CircleCheck,
    Eye,
    FilePenLine,
    FileText,
    Folder,
    ImageIcon,
    Pencil,
    Plus,
    Search,
    Tag,
    Trash2,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import AdminMetrics from '@/admin/components/ui/admin-metrics';
import type { AdminMetric } from '@/admin/components/ui/admin-metrics';
import AdminPageHeader from '@/admin/components/ui/admin-page-header';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { cn } from '@/shared/lib/utils';
import { home } from '@/routes';
import { show as showPost } from '@/routes/blog';
import BlogEditor from './blog-editor';
import type { BlogEditorState } from './blog-editor';
import {
    previewCategories,
    previewPosts,
    previewPostTags,
    previewTags,
} from '@/admin/data/blog-preview-data';
import type { PreviewPost } from '@/admin/data/blog-preview-data';
import PostTagsPanel from './post-tags-panel';
import { primaryButton } from '@/admin/components/users/user-drawer';

export type BlogView = 'categories' | 'tags' | 'post-tags' | 'posts';
type OpenEditor = (
    event: MouseEvent<HTMLButtonElement>,
    editor: BlogEditorState,
) => void;

const selectClass =
    'h-9 rounded-md border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50';
const iconButtonClass = 'size-8 text-muted-foreground';
const headingClass =
    'px-3 py-3 whitespace-nowrap first:pl-4 last:pr-4 last:text-right';
const publishedCount = previewPosts.filter(
    (post) => post.status === 'Published',
).length;
const dateFormatter = new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeZone: 'UTC',
});

const stats: AdminMetric[] = [
    {
        label: 'Total posts',
        count: previewPosts.length,
        icon: FileText,
        tone: 'teal',
    },
    {
        label: 'Published',
        count: publishedCount,
        icon: CircleCheck,
        tone: 'green',
    },
    {
        label: 'Drafts',
        count: previewPosts.length - publishedCount,
        icon: FilePenLine,
        tone: 'amber',
    },
    {
        label: 'Categories',
        count: previewCategories.length,
        icon: Folder,
        tone: 'blue',
    },
];

function SearchField({
    label,
    value,
    onChange,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <label className="relative block min-w-0 flex-1">
            <span className="sr-only">{label}</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
                type="search"
                placeholder={`${label}…`}
                className="bg-background pl-9"
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
        </label>
    );
}

export function PostStatus({ status }: { status: PreviewPost['status'] }) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs leading-none font-semibold',
                status === 'Published'
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                    : 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
            )}
        >
            <span className="size-1.5 rounded-full bg-current" />
            {status}
        </span>
    );
}

function PostsPanel({
    assignments,
    onOpenEditor,
    onManageTags,
}: {
    assignments: Record<number, number[]>;
    onOpenEditor: OpenEditor;
    onManageTags: (postId: number) => void;
}) {
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const query = search.trim().toLowerCase();
    const posts = previewPosts.filter(
        (post) =>
            (!status || post.status === status) &&
            (!categoryId || post.categoryId === Number(categoryId)) &&
            [post.title, post.slug, post.author].some((value) =>
                value.toLowerCase().includes(query),
            ),
    );

    return (
        <div className="space-y-4">
            <AdminMetrics items={stats} />

            <section className="admin-panel overflow-hidden" aria-label="Posts">
                <div className="grid grid-cols-2 gap-2.5 border-b p-3 sm:p-4 xl:flex xl:items-center">
                    <div className="col-span-2 flex flex-1">
                        <SearchField
                            label="Search posts"
                            value={search}
                            onChange={setSearch}
                        />
                    </div>
                    <select
                        aria-label="Filter posts by status"
                        className={selectClass}
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                    >
                        <option value="">All statuses</option>
                        <option>Published</option>
                        <option>Draft</option>
                    </select>
                    <select
                        aria-label="Filter posts by category"
                        className={selectClass}
                        value={categoryId}
                        onChange={(event) => setCategoryId(event.target.value)}
                    >
                        <option value="">All categories</option>
                        {previewCategories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                </div>

                {posts.length ? (
                    <div
                        className="overflow-x-auto"
                        role="region"
                        aria-label="Posts table"
                        tabIndex={0}
                    >
                        <table className="admin-table w-full min-w-[50rem] text-left text-sm">
                            <thead>
                                <tr>
                                    {[
                                        'Post',
                                        'Status',
                                        'Category',
                                        'Author',
                                        'Published',
                                        'Tags',
                                        'Actions',
                                    ].map((column) => (
                                        <th
                                            scope="col"
                                            key={column}
                                            className={headingClass}
                                        >
                                            {column}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {posts.map((post) => (
                                    <tr
                                        key={post.id}
                                        className="hover:bg-muted/30"
                                    >
                                        <th
                                            scope="row"
                                            className="py-3 pr-3 pl-4"
                                        >
                                            <div className="flex items-center gap-3">
                                                {post.image ? (
                                                    <img
                                                        src={post.image}
                                                        alt=""
                                                        className="h-10 w-14 shrink-0 rounded-md object-cover"
                                                    />
                                                ) : (
                                                    <span className="grid h-10 w-14 shrink-0 place-items-center rounded-md border bg-muted/40 text-muted-foreground">
                                                        <ImageIcon className="size-4" />
                                                    </span>
                                                )}
                                                <div className="min-w-0">
                                                    <p className="font-semibold">
                                                        {post.title}
                                                    </p>
                                                    <p className="mt-0.5 text-xs font-normal text-muted-foreground">
                                                        /{post.slug}
                                                    </p>
                                                </div>
                                            </div>
                                        </th>
                                        <td className="px-3 py-3">
                                            <PostStatus status={post.status} />
                                        </td>
                                        <td className="px-3 py-3">
                                            {
                                                previewCategories.find(
                                                    (category) =>
                                                        category.id ===
                                                        post.categoryId,
                                                )?.name
                                            }
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap text-muted-foreground">
                                            {post.author}
                                        </td>
                                        <td className="px-3 py-3 whitespace-nowrap text-muted-foreground">
                                            {post.publishedAt ? (
                                                <time
                                                    dateTime={post.publishedAt}
                                                >
                                                    {dateFormatter.format(
                                                        new Date(
                                                            post.publishedAt,
                                                        ),
                                                    )}
                                                </time>
                                            ) : (
                                                '—'
                                            )}
                                        </td>
                                        <td className="px-3 py-3">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                aria-label={`Manage tags for ${post.title}`}
                                                className="text-teal-800 tabular-nums dark:text-teal-300"
                                                onClick={() =>
                                                    onManageTags(post.id)
                                                }
                                            >
                                                <Tag />{' '}
                                                {assignments[post.id].length}
                                            </Button>
                                        </td>
                                        <td className="py-3 pr-4 pl-3">
                                            <div className="flex justify-end gap-1">
                                                {post.status ===
                                                    'Published' && (
                                                    <Button
                                                        asChild
                                                        variant="ghost"
                                                        size="icon"
                                                        className={
                                                            iconButtonClass
                                                        }
                                                    >
                                                        <Link
                                                            href={showPost(
                                                                post.slug,
                                                            )}
                                                            aria-label={`View published post ${post.title}`}
                                                            title="View public post"
                                                        >
                                                            <Eye />
                                                        </Link>
                                                    </Button>
                                                )}
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className={iconButtonClass}
                                                    aria-label={`Edit ${post.title}`}
                                                    title="Edit post"
                                                    onClick={(event) =>
                                                        onOpenEditor(event, {
                                                            type: 'post',
                                                            post,
                                                        })
                                                    }
                                                >
                                                    <Pencil />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className={cn(
                                                        iconButtonClass,
                                                        'text-rose-700 dark:text-rose-300',
                                                    )}
                                                    aria-label={`Delete ${post.title}`}
                                                    disabled
                                                >
                                                    <Trash2 />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-3 p-8">
                        <p className="text-sm font-medium">
                            No posts match these filters.
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                setSearch('');
                                setStatus('');
                                setCategoryId('');
                            }}
                        >
                            Clear filters
                        </Button>
                    </div>
                )}
                <p
                    role="status"
                    className="border-t px-4 py-3 text-xs text-muted-foreground"
                >
                    {posts.length} of {previewPosts.length} posts
                </p>
            </section>
        </div>
    );
}

function TaxonomyPanel({
    type,
    assignments,
    onOpenEditor,
}: {
    type: 'category' | 'tag';
    assignments: Record<number, number[]>;
    onOpenEditor: OpenEditor;
}) {
    const [search, setSearch] = useState('');
    const isCategory = type === 'category';
    const label = isCategory ? 'Categories' : 'Tags';
    const Icon = isCategory ? Folder : Tag;
    const items = isCategory ? previewCategories : previewTags;
    const query = search.trim().toLowerCase();
    const filteredItems = items.filter((item) =>
        [item.name, item.slug, item.description].some((value) =>
            value.toLowerCase().includes(query),
        ),
    );

    return (
        <section
            aria-labelledby={`blog-${type}-heading`}
            className="admin-panel overflow-hidden"
        >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
                <div>
                    <h2 id={`blog-${type}-heading`} className="font-semibold">
                        {label}
                    </h2>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                        {isCategory
                            ? 'Group articles by their main topic.'
                            : 'Connect articles across related topics.'}
                    </p>
                </div>
                <div className="flex w-full sm:w-60">
                    <SearchField
                        label={`Search ${label.toLowerCase()}`}
                        value={search}
                        onChange={setSearch}
                    />
                </div>
            </div>
            {filteredItems.length ? (
                <div
                    className="overflow-x-auto"
                    role="region"
                    aria-label={`${label} table`}
                    tabIndex={0}
                >
                    <table className="admin-table w-full min-w-[38rem] text-left text-sm">
                        <thead>
                            <tr>
                                {[
                                    'Name',
                                    'Slug',
                                    'Description',
                                    'Posts',
                                    'Actions',
                                ].map((column) => (
                                    <th
                                        scope="col"
                                        key={column}
                                        className={headingClass}
                                    >
                                        {column}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {filteredItems.map((item) => {
                                const postCount = isCategory
                                    ? previewPosts.filter(
                                          (post) => post.categoryId === item.id,
                                      ).length
                                    : Object.values(assignments).filter(
                                          (tagIds) => tagIds.includes(item.id),
                                      ).length;
                                return (
                                    <tr
                                        key={item.id}
                                        className="hover:bg-muted/30"
                                    >
                                        <th
                                            scope="row"
                                            className="py-3 pr-3 pl-4"
                                        >
                                            <div className="flex items-center gap-2.5 font-semibold">
                                                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200">
                                                    <Icon className="size-4" />
                                                </span>
                                                {item.name}
                                            </div>
                                        </th>
                                        <td className="px-3 py-3 text-muted-foreground">
                                            <code className="rounded bg-muted px-1.5 py-0.5 text-xs whitespace-nowrap">
                                                {item.slug}
                                            </code>
                                        </td>
                                        <td className="px-3 py-3 text-muted-foreground">
                                            {item.description}
                                        </td>
                                        <td className="px-3 py-3 tabular-nums">
                                            {postCount}
                                        </td>
                                        <td className="py-3 pr-4 pl-3">
                                            <div className="flex justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className={iconButtonClass}
                                                    aria-label={`Edit ${type} ${item.name}`}
                                                    onClick={(event) =>
                                                        onOpenEditor(event, {
                                                            type,
                                                            item,
                                                        })
                                                    }
                                                >
                                                    <Pencil />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className={cn(
                                                        iconButtonClass,
                                                        'text-rose-700 dark:text-rose-300',
                                                    )}
                                                    aria-label={`Delete ${type} ${item.name}`}
                                                    disabled
                                                >
                                                    <Trash2 />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="p-8 text-center text-sm text-muted-foreground">
                    No {label.toLowerCase()} match your search.
                </p>
            )}
            <p
                role="status"
                className="border-t px-4 py-3 text-xs text-muted-foreground"
            >
                {filteredItems.length} of {items.length} {label.toLowerCase()}
            </p>
        </section>
    );
}

const editorTypes = {
    posts: 'post',
    categories: 'category',
    tags: 'tag',
} as const;

export default function BlogManagement({
    view,
    onNavigate,
}: {
    view: BlogView;
    onNavigate: (view: BlogView) => void;
}) {
    const [editor, setEditor] = useState<BlogEditorState | null>(null);
    const [selectedPostId, setSelectedPostId] = useState(previewPosts[0].id);
    const [assignments, setAssignments] = useState(previewPostTags);
    const editorTrigger = useRef<HTMLButtonElement>(null);
    const postTagsContent = useRef<HTMLDivElement>(null);
    const editorType = view === 'post-tags' ? undefined : editorTypes[view];

    function openEditor(
        event: MouseEvent<HTMLButtonElement>,
        nextEditor: BlogEditorState,
    ) {
        editorTrigger.current = event.currentTarget;
        setEditor(nextEditor);
    }

    function manageTags(postId: number) {
        setSelectedPostId(postId);
        onNavigate('post-tags');
        window.requestAnimationFrame(() => postTagsContent.current?.focus());
    }

    return (
        <div className="space-y-5 sm:space-y-6">
            <AdminPageHeader
                title="Blog management"
                icon={BookOpen}
                actions={
                    <>
                        <Button asChild variant="outline">
                            <Link href={home()}>
                                View blog <ArrowUpRight />
                            </Link>
                        </Button>
                        {editorType && (
                            <Button
                                className={primaryButton}
                                onClick={(event) =>
                                    openEditor(event, { type: editorType })
                                }
                            >
                                <Plus /> New {editorType}
                            </Button>
                        )}
                    </>
                }
            />

            <div hidden={view !== 'posts'}>
                <PostsPanel
                    assignments={assignments}
                    onOpenEditor={openEditor}
                    onManageTags={manageTags}
                />
            </div>
            <div hidden={view !== 'categories'}>
                <TaxonomyPanel
                    type="category"
                    assignments={assignments}
                    onOpenEditor={openEditor}
                />
            </div>
            <div hidden={view !== 'tags'}>
                <TaxonomyPanel
                    type="tag"
                    assignments={assignments}
                    onOpenEditor={openEditor}
                />
            </div>
            <div
                ref={postTagsContent}
                tabIndex={-1}
                hidden={view !== 'post-tags'}
            >
                <PostTagsPanel
                    postId={selectedPostId}
                    tagIds={assignments[selectedPostId]}
                    onSelectPost={setSelectedPostId}
                    onChangeTags={(postId, tagIds) =>
                        setAssignments((previous) => ({
                            ...previous,
                            [postId]: tagIds,
                        }))
                    }
                />
            </div>
            <BlogEditor
                editor={editor}
                tagIds={
                    editor?.type === 'post' && editor.post
                        ? assignments[editor.post.id]
                        : []
                }
                onClose={() => setEditor(null)}
                onRestoreFocus={(event) => {
                    event.preventDefault();
                    editorTrigger.current?.focus();
                }}
            />
        </div>
    );
}
