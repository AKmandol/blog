import { useForm, usePage } from '@inertiajs/react';
import { CornerDownRight, MessageCircle } from 'lucide-react';
import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { PostDate } from '@/frontend/components/blog/post-cards';
import { blogRouteOptions, useBlog } from '@/frontend/hooks/use-blog';
import { login } from '@/routes';
import { store } from '@/routes/blog/comments';
import type { CommentPreview, CommentThread } from '@/frontend/types/blog';

export function Discussion({
    slug,
    comments,
}: {
    slug: string;
    comments: CommentThread[];
}) {
    const { copy } = useBlog();
    const { auth } = usePage().props;
    const [replyingTo, setReplyingTo] = useState<number | null>(null);

    return (
        <section
            id="discussion"
            aria-labelledby="discussion-heading"
            className="mt-10 scroll-mt-20 rounded-2xl border border-journal-line bg-journal-panel p-4 sm:p-6"
        >
            <h2
                id="discussion-heading"
                className="flex items-center gap-2 text-xl font-bold sm:text-2xl"
            >
                <MessageCircle
                    aria-hidden="true"
                    className="size-5 text-journal-accent"
                />
                {copy.discussion}
            </h2>
            <p className="mt-2 text-sm text-journal-muted">
                {copy.discussionPrompt}
            </p>
            <div className="mt-4">
                {auth.user ? (
                    <CommentForm slug={slug} />
                ) : (
                    <a
                        href={login.url()}
                        className="inline-flex rounded-lg bg-journal-ink px-4 py-2 text-sm font-semibold text-journal-paper hover:opacity-85"
                    >
                        {copy.signInToComment}
                    </a>
                )}
            </div>

            {comments.length === 0 ? (
                <p className="mt-6 border-t border-journal-line pt-4 text-sm text-journal-muted">
                    {copy.noComments}
                </p>
            ) : (
                <ul className="mt-6 divide-y divide-journal-line border-t border-journal-line">
                    {comments.map((comment) => (
                        <li key={comment.id} className="py-4 last:pb-0">
                            <CommentMessage comment={comment} />
                            {auth.user && replyingTo !== comment.id && (
                                <button
                                    type="button"
                                    onClick={() => setReplyingTo(comment.id)}
                                    className="mt-2 inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-journal-accent hover:underline"
                                >
                                    <CornerDownRight
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                    {copy.reply}
                                </button>
                            )}
                            {comment.replies.length > 0 && (
                                <ul className="mt-4 space-y-4 border-l border-journal-line pl-3 sm:pl-5">
                                    {comment.replies.map((reply) => (
                                        <li key={reply.id}>
                                            <CommentMessage comment={reply} />
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {auth.user && replyingTo === comment.id && (
                                <div className="mt-4 border-l border-journal-line pl-3 sm:pl-5">
                                    <CommentForm
                                        slug={slug}
                                        parentId={comment.id}
                                        onClose={() => setReplyingTo(null)}
                                    />
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

function CommentMessage({ comment }: { comment: CommentPreview }) {
    return (
        <div>
            <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                <span className="font-bold break-all">{comment.author}</span>
                <span className="text-xs text-journal-muted">
                    <PostDate value={comment.createdAt} />
                </span>
            </p>
            <p className="mt-1 text-sm leading-relaxed break-words whitespace-pre-wrap">
                {comment.body}
            </p>
        </div>
    );
}

function CommentForm({
    slug,
    parentId,
    onClose,
}: {
    slug: string;
    parentId?: number;
    onClose?: () => void;
}) {
    const { copy, locale } = useBlog();
    const field = useId();
    const form = useForm({ body: '', parent_id: parentId ?? null });
    const reply = parentId !== undefined;

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.submit(store(slug, blogRouteOptions(locale)), {
            preserveScroll: true,
            onSuccess: () => {
                form.reset('body');
                onClose?.();
            },
        });
    }

    return (
        <form onSubmit={submit} className="flex flex-col items-start gap-2">
            <label htmlFor={field} className="text-sm font-semibold">
                {reply ? copy.reply : copy.comment}
            </label>
            <textarea
                id={field}
                required
                maxLength={1200}
                rows={reply ? 2 : 3}
                value={form.data.body}
                onChange={(event) => form.setData('body', event.target.value)}
                aria-invalid={Boolean(form.errors.body)}
                aria-describedby={
                    form.errors.body || form.errors.parent_id
                        ? field + '-error'
                        : undefined
                }
                className="w-full rounded-lg border border-journal-line bg-journal-paper px-3 py-2 text-sm text-journal-ink focus-visible:outline-2 focus-visible:outline-journal-accent"
            />
            {(form.errors.body || form.errors.parent_id) && (
                <p
                    id={field + '-error'}
                    role="alert"
                    className="text-sm text-red-700 dark:text-red-300"
                >
                    {form.errors.body ?? form.errors.parent_id}
                </p>
            )}
            <div className="flex items-center gap-3">
                <button
                    type="submit"
                    disabled={form.processing || !form.data.body.trim()}
                    className="rounded-lg bg-journal-ink px-4 py-2 text-sm font-semibold text-journal-paper hover:opacity-85 disabled:opacity-50"
                >
                    {reply ? copy.postReply : copy.postComment}
                </button>
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-sm text-journal-muted hover:underline"
                    >
                        {copy.cancel}
                    </button>
                )}
            </div>
        </form>
    );
}
