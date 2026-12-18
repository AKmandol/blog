import { Button } from '@/shared/components/ui/button';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/shared/components/ui/sheet';
import { cn } from '@/shared/lib/utils';
import {
    previewAuthors,
    previewCategories,
    previewTags,
} from '@/admin/data/blog-preview-data';
import type {
    PreviewPost,
    PreviewTaxonomy,
} from '@/admin/data/blog-preview-data';
import { primaryButton } from '@/admin/components/users/user-drawer';

export type BlogEditorState =
    | { type: 'post'; post?: PreviewPost }
    | { type: 'category' | 'tag'; item?: PreviewTaxonomy };

type Props = {
    editor: BlogEditorState | null;
    tagIds: number[];
    onClose: () => void;
    onRestoreFocus: (event: Event) => void;
};

const controlClass =
    'w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50';
const fieldsClass = 'grid gap-4 sm:grid-cols-2';

function TextField({
    id,
    label,
    value,
    placeholder,
    required = false,
}: {
    id: string;
    label: string;
    value?: string;
    placeholder?: string;
    required?: boolean;
}) {
    return (
        <div className="space-y-2">
            <Label htmlFor={id}>{label}</Label>
            <Input
                id={id}
                className="h-10 bg-background"
                defaultValue={value}
                placeholder={placeholder}
                required={required}
            />
        </div>
    );
}

function TextArea({
    id,
    label,
    value,
    rows = 3,
    placeholder,
}: {
    id: string;
    label: string;
    value?: string;
    rows?: number;
    placeholder?: string;
}) {
    return (
        <div className="space-y-2">
            <Label htmlFor={id}>{label}</Label>
            <textarea
                id={id}
                rows={rows}
                defaultValue={value}
                placeholder={placeholder}
                className={cn(controlClass, 'resize-y py-2')}
            />
        </div>
    );
}

function PostFields({
    post,
    tagIds,
}: {
    post?: PreviewPost;
    tagIds: number[];
}) {
    return (
        <div className="space-y-6">
            <section
                className="space-y-4"
                aria-labelledby="post-content-heading"
            >
                <h3
                    id="post-content-heading"
                    className="text-base font-semibold"
                >
                    Article content
                </h3>
                <TextField
                    id="post-title"
                    label="Title"
                    value={post?.title}
                    placeholder="Enter a post title"
                    required
                />
                <TextField
                    id="post-slug"
                    label="Slug"
                    value={post?.slug}
                    placeholder="your-article-slug"
                    required
                />
                <TextArea
                    id="post-excerpt"
                    label="Excerpt"
                    value={post?.excerpt}
                    placeholder="A short introduction for article cards."
                />
                <TextArea
                    id="post-body"
                    label="Body"
                    rows={5}
                    placeholder="Write your article here."
                />
            </section>

            <section
                className="space-y-4 border-t pt-5"
                aria-labelledby="post-publishing-heading"
            >
                <h3
                    id="post-publishing-heading"
                    className="text-base font-semibold"
                >
                    Publishing
                </h3>
                <div className={fieldsClass}>
                    <div className="space-y-2">
                        <Label htmlFor="post-author">Author</Label>
                        <select
                            id="post-author"
                            className={cn(controlClass, 'h-10')}
                            defaultValue={post?.author ?? ''}
                        >
                            <option value="">Select an author</option>
                            {previewAuthors.map((author) => (
                                <option key={author}>{author}</option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="post-category">Category</Label>
                        <select
                            id="post-category"
                            className={cn(controlClass, 'h-10')}
                            defaultValue={post?.categoryId ?? ''}
                        >
                            <option value="">Uncategorized</option>
                            {previewCategories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="post-status">Status</Label>
                        <select
                            id="post-status"
                            className={cn(controlClass, 'h-10')}
                            defaultValue={post?.status ?? 'Draft'}
                        >
                            <option>Draft</option>
                            <option>Published</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="post-publication-date">
                            Publication date
                        </Label>
                        <Input
                            id="post-publication-date"
                            type="date"
                            defaultValue={post?.publishedAt}
                            className="h-10 bg-background"
                        />
                    </div>
                </div>
                <fieldset className="rounded-lg border px-3 pb-3">
                    <legend className="px-1 text-sm font-medium">Tags</legend>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                        {previewTags.map((tag) => (
                            <label
                                key={tag.id}
                                className="flex items-center gap-2 rounded-md px-1.5 py-1 text-sm hover:bg-muted"
                            >
                                <Checkbox
                                    aria-label={tag.name}
                                    defaultChecked={tagIds.includes(tag.id)}
                                />
                                {tag.name}
                            </label>
                        ))}
                    </div>
                </fieldset>
            </section>

            <section
                className="space-y-4 border-t pt-5"
                aria-labelledby="post-image-heading"
            >
                <h3 id="post-image-heading" className="text-base font-semibold">
                    Featured image
                </h3>
                {post?.image && (
                    <img
                        src={post.image}
                        alt={post.imageAlt ?? ''}
                        className="aspect-3/1 w-full rounded-lg border object-cover"
                    />
                )}
                <div className="space-y-2">
                    <Label htmlFor="post-image">
                        {post?.image ? 'Replace image' : 'Choose image'}
                    </Label>
                    <Input
                        id="post-image"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="h-10 bg-background py-1.5"
                    />
                </div>
                <TextField
                    id="post-image-alt"
                    label="Image alt text"
                    value={post?.imageAlt}
                    placeholder="Describe the image."
                />
            </section>

            <section
                className="space-y-4 border-t pt-5"
                aria-labelledby="post-seo-heading"
            >
                <h3 id="post-seo-heading" className="text-base font-semibold">
                    Search engine optimization
                </h3>
                <TextField
                    id="post-seo-title"
                    label="SEO title"
                    placeholder="Uses the post title if blank"
                />
                <TextArea
                    id="post-seo-description"
                    label="Meta description"
                    placeholder="Uses the excerpt if blank"
                />
                <div className="space-y-2">
                    <Label htmlFor="post-canonical">Canonical URL</Label>
                    <Input
                        id="post-canonical"
                        type="url"
                        placeholder="Uses the public post URL if blank"
                        className="h-10 bg-background"
                    />
                </div>
            </section>
        </div>
    );
}

export default function BlogEditor({
    editor,
    tagIds,
    onClose,
    onRestoreFocus,
}: Props) {
    const post = editor?.type === 'post' ? editor.post : undefined;
    const item = editor && editor.type !== 'post' ? editor.item : undefined;
    const isEditing = Boolean(post || item);
    const noun = editor?.type ?? 'post';

    return (
        <Sheet
            open={editor !== null}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <SheetContent
                side="right"
                onCloseAutoFocus={onRestoreFocus}
                className={cn(
                    'w-full gap-0 bg-card',
                    noun === 'post' ? 'sm:max-w-xl' : 'sm:max-w-md',
                )}
            >
                <SheetHeader className="border-b px-5 py-5 pr-12 sm:px-6">
                    <SheetTitle className="text-xl tracking-tight">
                        {isEditing ? 'Edit' : 'New'} {noun}
                    </SheetTitle>
                    <SheetDescription>
                        Design preview. Try the fields with sample content.
                    </SheetDescription>
                </SheetHeader>
                <div
                    key={`${noun}-${post?.id ?? item?.id ?? 'new'}`}
                    className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6"
                >
                    {editor?.type === 'post' && (
                        <PostFields post={post} tagIds={tagIds} />
                    )}
                    {editor && editor.type !== 'post' && (
                        <div className="space-y-4">
                            <TextField
                                id="taxonomy-name"
                                label="Name"
                                value={item?.name}
                                required
                            />
                            <TextField
                                id="taxonomy-slug"
                                label="Slug"
                                value={item?.slug}
                                placeholder="example-slug"
                                required
                            />
                            <TextArea
                                id="taxonomy-description"
                                label="Description"
                                value={item?.description}
                                placeholder={`Describe this ${noun}.`}
                            />
                        </div>
                    )}
                </div>
                <SheetFooter className="flex-row justify-end border-t bg-muted/25 px-5 py-4 sm:px-6">
                    <SheetClose asChild>
                        <Button variant="outline">Cancel</Button>
                    </SheetClose>
                    <Button className={primaryButton} disabled>
                        Save {noun}
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
