export type PostSummary = {
    slug: string;
    category: string;
    tags: string[];
    title: string;
    excerpt: string;
    image: string;
    imageAlt: string;
    publishedAt: string;
};

export type BlogPost = PostSummary & {
    sections: {
        id: string;
        heading: string;
        paragraphs: string[];
    }[];
};

export type CommentPreview = {
    id: number;
    author: string;
    body: string;
    createdAt: string;
};

export type CommentThread = CommentPreview & { replies: CommentPreview[] };
