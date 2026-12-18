import { Link2, Search, Tag, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { cn } from '@/shared/lib/utils';
import {
    previewCategories,
    previewPosts,
    previewPostTags,
    previewTags,
} from '@/admin/data/blog-preview-data';
import { primaryButton } from '@/admin/components/users/user-drawer';

type Props = {
    postId: number;
    tagIds: number[];
    onSelectPost: (postId: number) => void;
    onChangeTags: (postId: number, tagIds: number[]) => void;
};

export default function PostTagsPanel({
    postId,
    tagIds,
    onSelectPost,
    onChangeTags,
}: Props) {
    const [search, setSearch] = useState('');
    const post = previewPosts.find((item) => item.id === postId);
    const category = previewCategories.find(
        (item) => item.id === post?.categoryId,
    );
    const assignedTags = previewTags.filter((tag) => tagIds.includes(tag.id));
    const query = search.trim().toLowerCase();
    const matchingTags = previewTags.filter((tag) =>
        [tag.name, tag.slug].some((value) =>
            value.toLowerCase().includes(query),
        ),
    );

    function changeTag(tagId: number, checked: boolean) {
        onChangeTags(
            postId,
            checked ? [...tagIds, tagId] : tagIds.filter((id) => id !== tagId),
        );
    }

    return (
        <section
            className="admin-panel overflow-hidden"
            aria-labelledby="post-tags-heading"
        >
            <div className="flex items-start gap-3 border-b px-4 py-4 sm:px-5">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200">
                    <Link2 className="size-4" />
                </span>
                <div>
                    <h2 id="post-tags-heading" className="font-semibold">
                        Post-tag assignments
                    </h2>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                        Choose a post, then attach or remove tags.
                    </p>
                </div>
            </div>

            <div className="grid gap-4 p-4 sm:p-5 xl:grid-cols-[minmax(15rem,2fr)_minmax(0,3fr)]">
                <div className="min-w-0 space-y-4 rounded-lg border bg-muted/25 p-4">
                    <div className="space-y-2">
                        <Label htmlFor="post-tag-article">Post</Label>
                        <select
                            id="post-tag-article"
                            value={postId}
                            onChange={(event) => {
                                onSelectPost(Number(event.target.value));
                                setSearch('');
                            }}
                            className="h-10 w-full truncate rounded-md border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                            {previewPosts.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.title}
                                </option>
                            ))}
                        </select>
                        <p className="text-xs text-muted-foreground">
                            {category?.name} · {post?.status}
                        </p>
                    </div>
                    <div className="space-y-2 border-t pt-4">
                        <p role="status" className="text-sm font-medium">
                            {assignedTags.length} assigned{' '}
                            {assignedTags.length === 1 ? 'tag' : 'tags'}
                        </p>
                        {assignedTags.length ? (
                            <ul className="flex flex-wrap gap-1.5">
                                {assignedTags.map((tag) => (
                                    <li key={tag.id}>
                                        <button
                                            type="button"
                                            aria-label={`Remove ${tag.name}`}
                                            onClick={() =>
                                                changeTag(tag.id, false)
                                            }
                                            className="inline-flex items-center gap-1.5 rounded-full border border-teal-200/75 bg-teal-50 px-2.5 py-1.5 text-xs font-medium text-teal-900 outline-none hover:bg-teal-100 focus-visible:ring-2 focus-visible:ring-ring dark:border-teal-900 dark:bg-teal-950 dark:text-teal-100 dark:hover:bg-teal-900"
                                        >
                                            {tag.name}
                                            <X className="size-3" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                This post has no tags.
                            </p>
                        )}
                    </div>
                </div>

                <div className="min-w-0 overflow-hidden rounded-lg border">
                    <label className="relative block border-b p-3">
                        <span className="sr-only">Search available tags</span>
                        <Search className="pointer-events-none absolute top-1/2 left-6 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Search available tags…"
                            className="bg-background pl-9"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </label>
                    {matchingTags.length ? (
                        <ul className="divide-y">
                            {matchingTags.map((tag) => {
                                const isAssigned = tagIds.includes(tag.id);
                                return (
                                    <li key={tag.id}>
                                        <label
                                            className={cn(
                                                'flex items-center gap-3 px-3 py-2.5 hover:bg-muted/35',
                                                isAssigned &&
                                                    'bg-teal-50/55 dark:bg-teal-950/25',
                                            )}
                                        >
                                            <Tag className="size-4 shrink-0 text-muted-foreground" />
                                            <span className="min-w-0 flex-1 text-sm font-medium">
                                                {tag.name}
                                            </span>
                                            <Checkbox
                                                aria-label={`Assign ${tag.name}`}
                                                checked={isAssigned}
                                                onCheckedChange={(checked) =>
                                                    changeTag(
                                                        tag.id,
                                                        checked === true,
                                                    )
                                                }
                                                className="data-[state=checked]:border-teal-700 data-[state=checked]:bg-teal-700 data-[state=checked]:text-white dark:data-[state=checked]:border-teal-400 dark:data-[state=checked]:bg-teal-400 dark:data-[state=checked]:text-teal-950"
                                            />
                                        </label>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <p className="px-3 py-8 text-center text-sm text-muted-foreground">
                            No tags match your search.
                        </p>
                    )}
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t bg-muted/25 px-4 py-3 sm:px-5">
                <Button
                    variant="outline"
                    onClick={() =>
                        onChangeTags(postId, previewPostTags[postId])
                    }
                >
                    Reset selection
                </Button>
                <Button className={primaryButton} disabled>
                    Save assignments
                </Button>
            </div>
        </section>
    );
}
