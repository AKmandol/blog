import { router } from '@inertiajs/react';
import { createContext, useEffect, useState } from 'react';
import { home, login } from '@/routes';
import { dashboard, workspace } from '@/routes/admin';
import { accounts, permissions } from '@/routes/admin/access';
import { show as security } from '@/routes/admin/security';

const destinations = [
    { url: dashboard.url(), name: 'Overview', layout: 'overview' },
    { url: workspace.url('users'), name: 'Users', layout: 'table' },
    {
        url: accounts.url(),
        name: 'Administrator accounts',
        layout: 'table',
        retainTable: true,
    },
    { url: permissions.url(), name: 'Role permissions', layout: 'permissions' },
    { url: workspace.url('blog'), name: 'Blog', layout: 'table' },
    { url: workspace.url('settings'), name: 'Settings', layout: 'form' },
    {
        url: workspace.url('login-records'),
        name: 'Login records',
        layout: 'table',
        retainTable: true,
    },
    {
        url: workspace.url('audit-logs'),
        name: 'Admin audit logs',
        layout: 'table',
        retainTable: true,
    },
    { url: security.url(), name: 'Change password', layout: 'form' },
    { url: login.url(), name: 'Administrator sign-in', layout: 'form' },
    { url: home.url(), name: 'Website', layout: 'overview' },
] satisfies {
    url: string;
    name: string;
    layout: 'overview' | 'table' | 'permissions' | 'form';
    retainTable?: boolean;
}[];

type AdminVisit = {
    name: string;
    layout: (typeof destinations)[number]['layout'];
    retainTable: boolean;
};

export const AdminTableLoadingContext = createContext(false);

export function usePendingAdminVisit() {
    const [pending, setPending] = useState<AdminVisit | null>(null);

    useEffect(() => {
        let activeVisit: string | null = null;
        const stopStart = router.on('start', ({ detail: { visit } }) => {
            if (visit.method !== 'get' || visit.prefetch) return;

            const current = window.location;
            const destination = destinations.find(
                ({ url }) =>
                    new URL(url, current.origin).pathname ===
                    visit.url.pathname,
            );

            if (!destination || visit.url.origin !== current.origin) return;

            activeVisit = visit.id;
            setPending({
                name: destination.name,
                layout: destination.layout,
                retainTable:
                    Boolean(destination.retainTable) &&
                    visit.url.pathname === current.pathname,
            });
        });
        const stopFinish = router.on('finish', ({ detail: { visit } }) => {
            if (activeVisit !== visit.id) return;

            activeVisit = null;
            setPending(null);
        });

        return () => {
            stopStart();
            stopFinish();
        };
    }, []);

    return pending;
}
