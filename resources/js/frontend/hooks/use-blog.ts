import { usePage } from '@inertiajs/react';

type BlogLanguage = 'en' | 'bn';

type BlogProps = {
    blogLocale: BlogLanguage;
    blogTopics: string[];
    blogUrls: Record<BlogLanguage, string>;
};

const translations = {
    en: {
        siteName: 'Lara React Blog',
        description:
            'Practical guides for building, designing, and publishing with Laravel and React.',
        skip: 'Skip to content',
        headerActions: 'Language, theme, and account',
        allArticles: 'All articles',
        featured: 'Featured stories',
        latest: 'Latest articles',
        tags: 'Tags',
        allTags: 'All tags',
        filterTags: 'Filter articles by tag',
        scrollLeft: 'Scroll tags left',
        scrollRight: 'Scroll tags right',
        noArticles: 'No articles have been published yet.',
        results: 'Articles shown',
        readArticle: 'Read article',
        home: 'Home',
        breadcrumb: 'Breadcrumb',
        onPage: 'On this page',
        backHome: 'Back to home',
        related: 'Related articles',
        more: 'More to read',
        login: 'Log in',
        dashboard: 'Dashboard',
        darkMode: 'Switch to dark mode',
        lightMode: 'Switch to light mode',
        switchLanguage: 'Read in Bangla',
        explore: 'Explore',
        categories: 'Categories',
        share: 'Share this page',
        shareFacebook: 'Share on Facebook',
        shareLinkedIn: 'Share on LinkedIn',
        shareEmail: 'Share by email',
        backToTop: 'Back to top',
        published: 'Published',
        minutesRead: 'min read',
        storyDetails: 'Story details',
        category: 'Category',
        author: 'Author',
        brief: 'In brief',
        recommended: 'Recommended',
        copyLink: 'Copy story link',
        linkCopied: 'Link copied',
        copyFailed: 'Could not copy the link',
        discussion: 'Discussion',
        joinDiscussion: 'Join the discussion',
        discussionPrompt: 'Share a question or an idea about this article.',
        noComments: 'No comments yet. Start the conversation.',
        signInToComment: 'Log in to comment or reply',
        comment: 'Comment',
        reply: 'Reply',
        cancel: 'Cancel',
        postComment: 'Post comment',
        postReply: 'Post reply',
        loadingPage: 'Loading page',
        loadingArticles: 'Loading articles',
    },
    bn: {
        siteName: 'লারা রিঅ্যাক্ট ব্লগ',
        description:
            'লারাভেল ও রিঅ্যাক্ট দিয়ে ওয়েব অ্যাপ তৈরি, ডিজাইন ও প্রকাশের ব্যবহারিক গাইড।',
        skip: 'মূল লেখায় যান',
        headerActions: 'ভাষা, থিম ও অ্যাকাউন্ট',
        allArticles: 'সব নিবন্ধ',
        featured: 'নির্বাচিত নিবন্ধ',
        latest: 'সাম্প্রতিক নিবন্ধ',
        tags: 'ট্যাগ',
        allTags: 'সব ট্যাগ',
        filterTags: 'ট্যাগ অনুযায়ী নিবন্ধ বাছুন',
        scrollLeft: 'ট্যাগের তালিকা বাঁ দিকে সরান',
        scrollRight: 'ট্যাগের তালিকা ডান দিকে সরান',
        noArticles: 'এখনও কোনো নিবন্ধ প্রকাশিত হয়নি।',
        results: 'দেখানো নিবন্ধের সংখ্যা',
        readArticle: 'নিবন্ধ পড়ুন',
        home: 'হোম',
        breadcrumb: 'পৃষ্ঠা নেভিগেশন',
        onPage: 'এই পাতায়',
        backHome: 'হোমে ফিরে যান',
        related: 'সম্পর্কিত নিবন্ধ',
        more: 'আরও পড়ুন',
        login: 'লগ ইন',
        dashboard: 'ড্যাশবোর্ড',
        darkMode: 'ডার্ক থিম চালু করুন',
        lightMode: 'লাইট থিম চালু করুন',
        switchLanguage: 'ইংরেজিতে পড়ুন',
        explore: 'ঘুরে দেখুন',
        categories: 'বিভাগ',
        share: 'এই পেজ শেয়ার করুন',
        shareFacebook: 'ফেসবুকে শেয়ার করুন',
        shareLinkedIn: 'লিংকডইনে শেয়ার করুন',
        shareEmail: 'ইমেইলে শেয়ার করুন',
        backToTop: 'উপরে ফিরে যান',
        published: 'প্রকাশিত',
        minutesRead: 'মিনিট পড়া',
        storyDetails: 'নিবন্ধের তথ্য',
        category: 'বিভাগ',
        author: 'লেখক',
        brief: 'এক নজরে',
        recommended: 'পড়তে পারেন',
        copyLink: 'নিবন্ধের লিংক কপি করুন',
        linkCopied: 'লিংক কপি হয়েছে',
        copyFailed: 'লিংক কপি করা যায়নি',
        discussion: 'আলোচনা',
        joinDiscussion: 'আলোচনায় যোগ দিন',
        discussionPrompt: 'এই নিবন্ধ নিয়ে আপনার প্রশ্ন বা মতামত জানান।',
        noComments: 'এখনও কোনো মন্তব্য নেই। আলোচনা শুরু করুন।',
        signInToComment: 'মন্তব্য বা উত্তর দিতে লগ ইন করুন',
        comment: 'মন্তব্য',
        reply: 'উত্তর দিন',
        cancel: 'বাতিল',
        postComment: 'মন্তব্য প্রকাশ করুন',
        postReply: 'উত্তর প্রকাশ করুন',
        loadingPage: 'পেজ লোড হচ্ছে',
        loadingArticles: 'নিবন্ধ লোড হচ্ছে',
    },
};

const banglaTopicLabels: Partial<Record<string, string>> = {
    Laravel: 'লারাভেল',
    React: 'রিঅ্যাক্ট',
    Design: 'ডিজাইন',
    SEO: 'এসইও',
};

export function blogTopicLabel(topic: string, locale: BlogLanguage): string {
    return locale === 'bn' ? (banglaTopicLabels[topic] ?? topic) : topic;
}

const tagLabels: Partial<Record<string, Record<BlogLanguage, string>>> = {
    'getting-started': { en: 'Getting started', bn: 'শুরু করুন' },
    routing: { en: 'Routing', bn: 'রাউটিং' },
    frontend: { en: 'Frontend', bn: 'ফ্রন্টএন্ড' },
    'ui-design': { en: 'UI design', bn: 'ইউআই ডিজাইন' },
    publishing: { en: 'Publishing', bn: 'প্রকাশনা' },
    'search-optimization': { en: 'Search optimization', bn: 'সার্চ অপটিমাইজেশন' },
    'build-tools': { en: 'Build tools', bn: 'বিল্ড টুলস' },
};

export function blogTagLabel(tag: string, locale: BlogLanguage): string {
    return tagLabels[tag]?.[locale] ?? tag;
}

export function blogRouteOptions(
    locale: BlogLanguage,
    topic?: string | null,
    tag?: string | null,
) {
    return {
        query: {
            lang: locale === 'bn' ? 'bn' : undefined,
            topic: topic ?? undefined,
            tag: tag ?? undefined,
        },
    };
}

export function useBlog() {
    const { blogLocale, blogTopics, blogUrls } = usePage<BlogProps>().props;

    return {
        locale: blogLocale,
        topics: blogTopics,
        urls: blogUrls,
        copy: translations[blogLocale],
    };
}
