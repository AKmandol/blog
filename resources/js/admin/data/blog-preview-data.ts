export type PreviewTaxonomy = {
    id: number;
    name: string;
    slug: string;
    description: string;
};

export type PreviewPost = {
    id: number;
    title: string;
    slug: string;
    categoryId: number;
    author: string;
    excerpt: string;
    status: 'Draft' | 'Published';
    image?: string;
    imageAlt?: string;
    publishedAt?: string;
};

export const previewCategories: PreviewTaxonomy[] = [
    {
        id: 1,
        name: 'Laravel',
        slug: 'laravel',
        description:
            'Routing, controllers, and the backend that powers the blog.',
    },
    {
        id: 2,
        name: 'React',
        slug: 'react',
        description: 'Frontend components, tooling, and Inertia workflows.',
    },
    {
        id: 3,
        name: 'Design',
        slug: 'design',
        description: 'Editorial layouts and interface design.',
    },
    {
        id: 4,
        name: 'SEO',
        slug: 'seo',
        description: 'Search visibility, metadata, and content structure.',
    },
];

export const previewTags: PreviewTaxonomy[] = [
    {
        id: 1,
        name: 'Getting started',
        slug: 'getting-started',
        description: 'Practical introductions for new readers.',
    },
    {
        id: 2,
        name: 'Routing',
        slug: 'routing',
        description: 'URLs, routes, and page navigation.',
    },
    {
        id: 3,
        name: 'Frontend',
        slug: 'frontend',
        description: 'Client-side interfaces and frontend builds.',
    },
    {
        id: 4,
        name: 'UI design',
        slug: 'ui-design',
        description: 'Design patterns for interfaces and editorial pages.',
    },
    {
        id: 5,
        name: 'Publishing',
        slug: 'publishing',
        description: 'Workflows for preparing and publishing posts.',
    },
    {
        id: 6,
        name: 'Search optimization',
        slug: 'search-optimization',
        description: 'Metadata and content for search engines.',
    },
    {
        id: 7,
        name: 'Build tools',
        slug: 'build-tools',
        description: 'Development servers and production builds.',
    },
];

export const previewAuthors = [
    'Ayesha Rahman',
    'Daniel Chen',
    'Leena Chowdhury',
];

export const previewPosts: PreviewPost[] = [
    {
        id: 1,
        title: 'Build your first Laravel and React blog',
        slug: 'laravel-react',
        categoryId: 1,
        author: previewAuthors[0],
        status: 'Published',
        publishedAt: '2026-12-02',
        excerpt:
            'Follow a page from its Laravel route to the React component that displays it.',
        image: '/images/blog/laravel-react.webp',
        imageAlt: 'Code on a monitor at a developer’s desk',
    },
    {
        id: 2,
        title: 'How Inertia connects your controller to React',
        slug: 'inertia',
        categoryId: 2,
        author: previewAuthors[1],
        status: 'Published',
        publishedAt: '2026-12-01',
        excerpt: 'See how page props carry data from Laravel to your frontend.',
        image: '/images/blog/inertia.webp',
        imageAlt: 'Source code displayed in a code editor',
    },
    {
        id: 3,
        title: 'Design an admin dashboard around your work',
        slug: 'dashboard',
        categoryId: 3,
        author: previewAuthors[2],
        status: 'Published',
        publishedAt: '2026-11-30',
        excerpt:
            'Choose overview cards that help you spot drafts and recent activity.',
        image: '/images/blog/dashboard.webp',
        imageAlt: 'Laptop displaying charts and analytics',
    },
    {
        id: 4,
        title: 'An SEO checklist for your first blog post',
        slug: 'seo',
        categoryId: 4,
        author: previewAuthors[0],
        status: 'Published',
        publishedAt: '2026-11-29',
        excerpt:
            'Check your title, description, canonical URL, and image alt text before publishing.',
        image: '/images/blog/seo.webp',
        imageAlt: 'Hands reviewing sketches and charts spread across a desk',
    },
    {
        id: 5,
        title: 'Plan a category structure readers can navigate',
        slug: 'plan-blog-categories',
        categoryId: 3,
        author: previewAuthors[2],
        status: 'Draft',
        excerpt:
            'Group related articles around the topics readers come to explore.',
    },
    {
        id: 6,
        title: 'Keep your blog assets organized',
        slug: 'organize-blog-assets',
        categoryId: 2,
        author: previewAuthors[1],
        status: 'Draft',
        excerpt:
            'Set naming and sizing conventions for reusable article images.',
    },
];

export const previewPostTags: Record<number, number[]> = {
    1: [1, 2, 3],
    2: [2, 3],
    3: [4, 5],
    4: [5, 6],
    5: [4, 5],
    6: [],
};
