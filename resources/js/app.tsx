import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import type { ComponentType } from 'react';
import { Toaster } from '@/shared/components/ui/sonner';
import { TooltipProvider } from '@/shared/components/ui/tooltip';
import { initializeTheme } from '@/shared/hooks/use-appearance';

const appName = 'Lara React Blog';
const pages = import.meta.glob<ComponentType>(
    ['./admin/pages/**/*.tsx', './frontend/pages/**/*.tsx'],
    { import: 'default' },
);

void createInertiaApp({
    resolve: (name) => resolvePageComponent(`./${name}.tsx`, pages),
    title: (title) => (title ? `${title} - ${appName}` : appName),
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
