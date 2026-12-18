import { router } from '@inertiajs/react';
import { createContext, useEffect, useState } from 'react';
import { home } from '@/routes';

export type BlogDestination = 'home' | 'article' | 'filter';

export const BlogNavigationContext = createContext<BlogDestination | null>(
    null,
);

export function usePendingBlogVisit() {
    const [destination, setDestination] = useState<BlogDestination | null>(
        null,
    );

    useEffect(() => {
        let activeVisit: string | null = null;
        const homePath = new URL(home.url(), window.location.origin).pathname;
        const articlePrefix = homePath.replace(/\/$/, '') + '/blog/';

        const stopStart = router.on('start', ({ detail: { visit } }) => {
            if (visit.method !== 'get' || visit.prefetch) {
                return;
            }

            const current = new URL(window.location.href);
            const target = visit.url;
            if (
                current.pathname === target.pathname &&
                current.search === target.search
            ) {
                return;
            }

            let next: BlogDestination;
            if (target.pathname.startsWith(articlePrefix)) {
                next = 'article';
            } else if (target.pathname === homePath) {
                next =
                    current.pathname === homePath &&
                    ['topic', 'tag'].some(
                        (parameter) =>
                            target.searchParams.get(parameter) !==
                            current.searchParams.get(parameter),
                    )
                        ? 'filter'
                        : 'home';
            } else {
                return;
            }

            activeVisit = visit.id;
            setDestination(next);
        });

        const stopFinish = router.on('finish', ({ detail: { visit } }) => {
            if (activeVisit === visit.id) {
                activeVisit = null;
                setDestination(null);
            }
        });

        return () => {
            stopStart();
            stopFinish();
        };
    }, []);

    return destination;
}
