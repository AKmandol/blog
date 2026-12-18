import { BookOpen, ImagePlus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';

const logoFormats = 'image/png,image/jpeg,image/webp';
const faviconFormats = 'image/png,.ico';

const brandingAssets = [
    {
        label: 'Light-mode logo',
        format: 'PNG, JPG or WebP',
        size: '1200 × 280 px',
        appearance: 'light',
    },
    {
        label: 'Dark-mode logo',
        format: 'PNG, JPG or WebP',
        size: '1200 × 280 px',
        appearance: 'dark',
    },
    {
        label: 'Website favicon',
        format: 'PNG or ICO',
        size: '64 × 64 px',
        appearance: 'favicon',
    },
] as const;

type BrandingAsset = (typeof brandingAssets)[number];

function BrandingPreview({ appearance, label, format, size }: BrandingAsset) {
    const input = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<{ url: string; name: string }>();
    const [error, setError] = useState('');
    const isFavicon = appearance === 'favicon';

    useEffect(
        () => () => {
            if (preview) URL.revokeObjectURL(preview.url);
        },
        [preview],
    );

    function previewImage(event: ChangeEvent<HTMLInputElement>) {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = '';
        if (!file) return;

        const extension = file.name.split('.').pop()?.toLowerCase();
        const supportedExtensions = isFavicon
            ? ['png', 'ico']
            : ['png', 'jpg', 'jpeg', 'webp'];
        if (!extension || !supportedExtensions.includes(extension)) {
            setError(`Choose a file in one of these formats: ${format}.`);
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            setError('Choose an image that is 2 MB or smaller.');
            return;
        }

        setError('');
        setPreview({ url: URL.createObjectURL(file), name: file.name });
    }

    return (
        <div
            className={cn(
                'min-w-0 rounded-xl border bg-muted/25 p-2.5',
                isFavicon && 'sm:col-span-2 @3xl:col-span-1',
            )}
        >
            <div
                className={cn(
                    'flex h-24 items-center justify-center gap-2.5 overflow-hidden rounded-lg border px-3 sm:h-28',
                    appearance === 'dark'
                        ? 'border-slate-800 bg-slate-950 text-white'
                        : 'border-stone-200 bg-stone-50 text-stone-900',
                )}
            >
                {preview ? (
                    <img
                        src={preview.url}
                        alt={`${label} preview`}
                        className={cn(
                            'h-full w-full object-contain py-2',
                            isFavicon && 'max-w-14',
                        )}
                    />
                ) : (
                    <>
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#ffc38d] text-[#211813]">
                            <BookOpen className="size-5" aria-hidden="true" />
                        </span>
                        {!isFavicon && (
                            <span className="text-lg leading-tight font-semibold tracking-tight">
                                Lara React Blog
                            </span>
                        )}
                    </>
                )}
            </div>
            <div className="mt-3 space-y-1 px-0.5">
                <h4 className="text-sm font-semibold">{label}</h4>
                <p className="text-xs leading-relaxed text-muted-foreground">
                    {format} · Max 2 MB · {size}
                </p>
                <input
                    ref={input}
                    type="file"
                    accept={isFavicon ? faviconFormats : logoFormats}
                    hidden
                    onChange={previewImage}
                />
                {preview && (
                    <p
                        className="truncate text-xs text-muted-foreground"
                        title={preview.name}
                    >
                        {preview.name}
                    </p>
                )}
                {error && (
                    <p role="alert" className="text-xs text-destructive">
                        {error}
                    </p>
                )}
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-1"
                    aria-label={`Choose ${label.toLowerCase()} file`}
                    onClick={() => input.current?.click()}
                >
                    <ImagePlus /> {preview ? 'Replace file' : 'Choose file'}
                </Button>
            </div>
        </div>
    );
}

export default function BrandingPreviews() {
    return (
        <div className="@container">
            <h3 className="mb-3 text-sm font-semibold">Brand assets</h3>
            <div className="grid gap-3 sm:grid-cols-2 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(8.5rem,0.62fr)]">
                {brandingAssets.map((asset) => (
                    <BrandingPreview key={asset.label} {...asset} />
                ))}
            </div>
        </div>
    );
}
