import {
    Building2,
    Facebook,
    KeyRound,
    Landmark,
    MapPin,
    MessageCircle,
    Save,
    Settings,
    Share2,
} from 'lucide-react';
import { useState } from 'react';
import type { ComponentProps } from 'react';
import AdminPageHeader from '@/admin/components/ui/admin-page-header';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import {
    ToggleGroup,
    ToggleGroupItem,
} from '@/shared/components/ui/toggle-group';
import { cn } from '@/shared/lib/utils';
import BrandingPreviews from './branding-previews';
import { primaryButton } from '@/admin/components/users/user-drawer';

export const websiteSettingsSections = [
    {
        id: 'company',
        label: 'Company profile',
        description: 'Brand and contact details',
        icon: Building2,
    },
    {
        id: 'head-office',
        label: 'Head office',
        description: 'Primary business location',
        icon: Landmark,
    },
    {
        id: 'regional-office',
        label: 'Regional office',
        description: 'Secondary business location',
        icon: MapPin,
    },
    {
        id: 'whatsapp',
        label: 'WhatsApp chat',
        description: 'Chat button on public pages',
        icon: MessageCircle,
    },
    {
        id: 'social-media',
        label: 'Social media',
        description: 'Public profile links',
        icon: Share2,
    },
    {
        id: 'social-auth',
        label: 'Social Auth',
        description: 'Facebook and Google sign-in',
        icon: KeyRound,
    },
] as const;

export type WebsiteSettingsView =
    (typeof websiteSettingsSections)[number]['id'];

const fieldClass =
    'w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50';
const fieldGrid = 'grid gap-x-5 gap-y-4 sm:grid-cols-2';

function RequiredMark() {
    return (
        <span aria-hidden="true" className="text-destructive">
            *
        </span>
    );
}

function SettingsInput({
    label,
    id,
    required,
    className,
    ...props
}: ComponentProps<typeof Input> & { label: string; id: string }) {
    return (
        <div className="min-w-0 space-y-2">
            <Label htmlFor={id}>
                {label} {required && <RequiredMark />}
            </Label>
            <Input
                id={id}
                required={required}
                className={cn('h-10 bg-background', className)}
                {...props}
            />
        </div>
    );
}

function SettingsTextarea({
    label,
    id,
    required,
    ...props
}: ComponentProps<'textarea'> & { label: string; id: string }) {
    return (
        <div className="space-y-2 sm:col-span-2">
            <Label htmlFor={id}>
                {label} {required && <RequiredMark />}
            </Label>
            <textarea
                id={id}
                required={required}
                className={cn(fieldClass, 'min-h-24 resize-y py-2.5')}
                {...props}
            />
        </div>
    );
}

function StatusField({
    id,
    label,
    defaultEnabled = false,
}: {
    id: string;
    label: string;
    defaultEnabled?: boolean;
}) {
    return (
        <div className="space-y-2">
            <Label htmlFor={id}>{label}</Label>
            <select
                id={id}
                className={cn(fieldClass, 'h-10')}
                defaultValue={defaultEnabled ? 'enabled' : 'disabled'}
            >
                <option value="enabled">Enabled</option>
                <option value="disabled">Disabled</option>
            </select>
        </div>
    );
}

function CompanyProfile() {
    return (
        <div className="space-y-5">
            <BrandingPreviews />
            <div className={cn(fieldGrid, 'border-t pt-5')}>
                <div className="space-y-4 sm:col-span-2">
                    <SettingsInput
                        id="company-name"
                        label="Company name"
                        defaultValue="Lara React Blog"
                        required
                    />
                    <SettingsInput
                        id="company-tagline"
                        label="Company tagline"
                        defaultValue="Stories worth making time for."
                    />
                </div>
                <SettingsInput
                    id="company-email"
                    label="Company email"
                    type="email"
                    defaultValue="hello@larareactblog.example"
                    required
                />
                <SettingsInput
                    id="company-phone"
                    label="Company phone"
                    type="tel"
                    placeholder="+880 1XXX XXXXXX"
                    required
                />
                <div className="space-y-4 sm:col-span-2">
                    <SettingsInput
                        id="company-website"
                        label="Website URL"
                        type="url"
                        defaultValue="https://larareactblog.example"
                    />
                    <SettingsInput
                        id="company-hours"
                        label="Working hours"
                        defaultValue="Sunday–Thursday, 9:00 AM–6:00 PM"
                    />
                </div>
            </div>
        </div>
    );
}

function OfficeFields({ office }: { office: 'head' | 'regional' }) {
    const isHeadOffice = office === 'head';
    return (
        <div className={fieldGrid}>
            <SettingsInput
                id={`${office}-office-name`}
                label="Office name"
                defaultValue={
                    isHeadOffice
                        ? 'Dhaka head office'
                        : 'Chattogram regional office'
                }
                required
            />
            <SettingsInput
                id={`${office}-office-phone`}
                label="Office phone"
                type="tel"
                placeholder="+880 1XXX XXXXXX"
            />
            <SettingsInput
                id={`${office}-office-email`}
                label="Office email"
                type="email"
                defaultValue={
                    isHeadOffice
                        ? 'dhaka@larareactblog.example'
                        : 'chattogram@larareactblog.example'
                }
            />
            <SettingsInput
                id={`${office}-office-map`}
                label="Map URL"
                type="url"
                placeholder="https://maps.google.com/…"
            />
            <SettingsTextarea
                id={`${office}-office-address`}
                label="Full address"
                defaultValue={
                    isHeadOffice
                        ? 'Gulshan, Dhaka, Bangladesh'
                        : 'Agrabad, Chattogram, Bangladesh'
                }
                required
            />
        </div>
    );
}

function WhatsAppFields() {
    return (
        <div className={fieldGrid}>
            <StatusField
                id="whatsapp-status"
                label="Chat button"
                defaultEnabled
            />
            <SettingsInput
                id="whatsapp-number"
                label="WhatsApp number"
                type="tel"
                inputMode="numeric"
                placeholder="8801XXXXXXXXX"
                aria-describedby="whatsapp-number-format"
                required
            />
            <p
                id="whatsapp-number-format"
                className="-mt-2 text-xs text-muted-foreground sm:col-start-2"
            >
                Include the country code. Use digits only.
            </p>
            <SettingsTextarea
                id="whatsapp-message"
                label="Prefilled message"
                defaultValue="Hello! I have a question about Lara React Blog."
            />
        </div>
    );
}

const socialProfiles = [
    {
        id: 'facebook',
        label: 'Facebook',
        placeholder: 'https://facebook.com/your-page',
    },
    {
        id: 'linkedin',
        label: 'LinkedIn',
        placeholder: 'https://linkedin.com/company/your-page',
    },
    { id: 'x', label: 'X / Twitter', placeholder: 'https://x.com/your-handle' },
    {
        id: 'instagram',
        label: 'Instagram',
        placeholder: 'https://instagram.com/your-handle',
    },
    {
        id: 'youtube',
        label: 'YouTube',
        placeholder: 'https://youtube.com/@your-channel',
    },
    {
        id: 'github',
        label: 'GitHub',
        placeholder: 'https://github.com/your-organization',
    },
];

function SocialMediaFields() {
    return (
        <div className={fieldGrid}>
            {socialProfiles.map(({ id, label, placeholder }) => (
                <SettingsInput
                    key={id}
                    id={`social-${id}`}
                    label={label}
                    type="url"
                    placeholder={placeholder}
                />
            ))}
        </div>
    );
}

const providers = [
    { id: 'facebook', label: 'Facebook' },
    { id: 'google', label: 'Google' },
] as const;

function SocialAuthenticationFields() {
    const [provider, setProvider] =
        useState<(typeof providers)[number]['id']>('facebook');
    return (
        <div className="space-y-4">
            <ToggleGroup
                type="single"
                value={provider}
                aria-label="Sign-in provider"
                className="w-fit gap-1 rounded-lg border bg-muted/35 p-1"
                onValueChange={(value) => {
                    if (value === 'facebook' || value === 'google')
                        setProvider(value);
                }}
            >
                {providers.map(({ id, label }) => (
                    <ToggleGroupItem
                        key={id}
                        value={id}
                        className="h-8 rounded-md px-3 text-sm text-muted-foreground data-[state=on]:bg-teal-100 data-[state=on]:text-teal-950 dark:data-[state=on]:bg-teal-950 dark:data-[state=on]:text-teal-100"
                    >
                        {id === 'facebook' ? (
                            <Facebook aria-hidden="true" />
                        ) : (
                            <span aria-hidden="true" className="font-bold">
                                G
                            </span>
                        )}
                        {label}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <p className="rounded-lg border border-teal-200/70 bg-teal-50/60 px-3 py-2.5 text-sm text-teal-950 dark:border-teal-900 dark:bg-teal-950/35 dark:text-teal-100">
                Provider configuration preview. Use sample values for the client
                ID and redirect URI.
            </p>
            {providers.map(({ id }) => (
                <div key={id} hidden={id !== provider}>
                    <div className={fieldGrid}>
                        <SettingsInput
                            id={`${id}-client-id`}
                            label="Client ID"
                            placeholder="Provider client ID"
                        />
                        <StatusField id={`${id}-auth-status`} label="Status" />
                        <SettingsInput
                            id={`${id}-client-secret`}
                            label="Client secret"
                            type="password"
                            placeholder="Disabled in design preview"
                            disabled
                        />
                        <SettingsInput
                            id={`${id}-redirect-uri`}
                            label="Redirect URI"
                            type="url"
                            defaultValue={`https://larareactblog.example/auth/${id}/callback`}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function WebsiteSettings({
    view,
}: {
    view: WebsiteSettingsView;
}) {
    const activeSection =
        websiteSettingsSections.find(({ id }) => id === view) ??
        websiteSettingsSections[0];
    const Icon = activeSection.icon;
    const sectionContent = {
        company: <CompanyProfile />,
        'head-office': <OfficeFields office="head" />,
        'regional-office': <OfficeFields office="regional" />,
        whatsapp: <WhatsAppFields />,
        'social-media': <SocialMediaFields />,
        'social-auth': <SocialAuthenticationFields />,
    };

    return (
        <div className="space-y-5 sm:space-y-6">
            <AdminPageHeader title="Website settings" icon={Settings} />

            <section
                aria-labelledby="website-settings-section-heading"
                className="admin-panel overflow-hidden"
            >
                <div className="flex items-center gap-3 border-b p-4 sm:px-5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200">
                        <Icon className="size-4" />
                    </span>
                    <div>
                        <h2
                            id="website-settings-section-heading"
                            className="text-base font-semibold"
                        >
                            {activeSection.label}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {activeSection.description}
                        </p>
                    </div>
                </div>

                <div className="p-4 sm:p-5">
                    {websiteSettingsSections.map(({ id }) => (
                        <div
                            key={id}
                            id={`website-settings-${id}`}
                            hidden={id !== activeSection.id}
                        >
                            {sectionContent[id]}
                        </div>
                    ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/35 px-4 py-3 sm:px-5">
                    <p className="text-xs text-muted-foreground">
                        Preview values reset when you leave Website Settings.
                    </p>
                    <Button type="button" className={primaryButton} disabled>
                        <Save /> Save settings
                    </Button>
                </div>
            </section>
        </div>
    );
}
