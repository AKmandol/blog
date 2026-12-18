<?php

return [
    'laravel-react' => [
        'slug' => 'laravel-react',
        'category' => 'Laravel',
        'tags' => ['getting-started', 'routing', 'frontend'],
        'title' => 'Build your first Laravel and React blog',
        'excerpt' => 'Follow a page from its Laravel route to the React component that displays it.',
        'image' => '/images/blog/laravel-react.webp',
        'imageAlt' => 'Code on a monitor at a developer’s desk',
        'publishedAt' => '2026-12-02',
        'sections' => [
            [
                'id' => 'follow-the-request',
                'heading' => 'Follow the request',
                'paragraphs' => [
                    'Start with a URL you can open directly. When someone visits the homepage, Laravel matches a route and calls a controller. The controller decides what the page needs and hands that data to Inertia alongside the name of the React page.',
                    'Open routes/web.php, find the home route, and follow it to BlogController. Then open resources/js/frontend/pages/home.tsx and look at the posts prop. You can trace one article title from the controller payload to the headline in the browser.',
                ],
            ],
            [
                'id' => 'give-each-page-a-job',
                'heading' => 'Give each page a job',
                'paragraphs' => [
                    'The homepage helps readers choose what to open. A few lines around each image are enough: a topic, a headline, and sometimes an excerpt. The article page serves a different purpose. Give the title and body room to breathe so readers can settle into the story.',
                    'Build both using realistic sample content. An unusually long headline is a better layout test than a neat placeholder because it shows where the column or font size needs to change.',
                ],
            ],
            [
                'id' => 'add-publishing-later',
                'heading' => 'Add publishing once the screens are clear',
                'paragraphs' => [
                    'After the pages read well, add the post model and admin editor. The controller can then get its posts from the database and shape them into the same props. Put the publication rule in Laravel so the homepage and article route agree about which posts are public.',
                ],
            ],
        ],
    ],
    'inertia' => [
        'slug' => 'inertia',
        'category' => 'React',
        'tags' => ['routing', 'frontend'],
        'title' => 'How Inertia connects your controller to React',
        'excerpt' => 'See how page props carry data from Laravel to your frontend.',
        'image' => '/images/blog/inertia.webp',
        'imageAlt' => 'Source code displayed in a code editor',
        'publishedAt' => '2026-12-01',
        'sections' => [
            [
                'id' => 'start-with-props',
                'heading' => 'Start with the props',
                'paragraphs' => [
                    'An Inertia response names a React page and supplies the data for that page. When you need a list of articles, build the list in Laravel and pass it as a prop. A TypeScript type helps the page describe exactly what it expects.',
                ],
            ],
            [
                'id' => 'follow-a-link',
                'heading' => 'Follow a link',
                'paragraphs' => [
                    'Inertia links still have real URLs. During normal navigation, Inertia can swap the page without a full document reload. Refreshing an article takes you through the same Laravel route, which is why bookmarked article URLs work.',
                ],
            ],
        ],
    ],
    'dashboard' => [
        'slug' => 'dashboard',
        'category' => 'Design',
        'tags' => ['ui-design', 'publishing'],
        'title' => 'Design an admin dashboard around your work',
        'excerpt' => 'Choose overview cards that help you spot drafts and recent activity.',
        'image' => '/images/blog/dashboard.webp',
        'imageAlt' => 'Laptop displaying charts and analytics',
        'publishedAt' => '2026-11-30',
        'sections' => [
            [
                'id' => 'choose-useful-metrics',
                'heading' => 'Choose useful metrics',
                'paragraphs' => [
                    'An editor opens a dashboard to see what needs attention. Start with counts that lead to an action: unpublished drafts, recently published articles, or posts missing a cover image.',
                ],
            ],
            [
                'id' => 'test-with-sample-data',
                'heading' => 'Test with sample data',
                'paragraphs' => [
                    'Use a realistic list of recent posts while designing. Include an empty list and a long title. Once the layout works in those states, it is easier to tell which fields and queries the real dashboard needs.',
                ],
            ],
        ],
    ],
    'seo' => [
        'slug' => 'seo',
        'category' => 'SEO',
        'tags' => ['search-optimization', 'publishing'],
        'title' => 'An SEO checklist for your first blog post',
        'excerpt' => 'Check your title, description, canonical URL, and image alt text before publishing.',
        'image' => '/images/blog/seo.webp',
        'imageAlt' => 'Hands reviewing sketches and charts spread across a desk',
        'publishedAt' => '2026-11-29',
        'sections' => [
            [
                'id' => 'make-the-page-clear',
                'heading' => 'Make the page clear',
                'paragraphs' => [
                    'Give the article a descriptive headline, a short summary, and headings that help a reader find an answer. Describe an image when it adds information to the article. Use a stable slug so readers can return to the same URL.',
                ],
            ],
            [
                'id' => 'inspect-the-response',
                'heading' => 'Inspect the response',
                'paragraphs' => [
                    'Open the page source and look for the article, page title, and description in the initial response. Check the canonical URL against the public article address. Try a missing slug and confirm the server returns a 404.',
                ],
            ],
        ],
    ],
    'tailwind' => [
        'slug' => 'tailwind',
        'category' => 'Design',
        'tags' => ['ui-design', 'frontend'],
        'title' => 'Create responsive article cards with Tailwind',
        'excerpt' => 'Build a card that works in one column and in a wider editorial grid.',
        'image' => '/images/blog/tailwind.webp',
        'imageAlt' => 'Laptop on a desk with a code editor open',
        'publishedAt' => '2026-11-28',
        'sections' => [
            [
                'id' => 'pick-an-image-ratio',
                'heading' => 'Pick an image ratio',
                'paragraphs' => [
                    'Give each feed thumbnail the same aspect ratio. The grid stays tidy, and you can check whether different photos still work when cropped. Reserve a larger image treatment for the featured story.',
                ],
            ],
            [
                'id' => 'work-from-small-screens',
                'heading' => 'Work from small screens',
                'paragraphs' => [
                    'Start with a single card in one column. Add a second column when the headlines and images have enough space. Check that a long title wraps and a keyboard user can still see which link has focus.',
                ],
            ],
        ],
    ],
    'vite' => [
        'slug' => 'vite',
        'category' => 'React',
        'tags' => ['frontend', 'build-tools'],
        'title' => 'Understand Vite development and builds',
        'excerpt' => 'Know when to run the development server and when to build your assets.',
        'image' => '/images/blog/vite.webp',
        'imageAlt' => 'Code on a dark editor screen',
        'publishedAt' => '2026-11-27',
        'sections' => [
            [
                'id' => 'edit-with-the-dev-server',
                'heading' => 'Edit with the development server',
                'paragraphs' => [
                    'Run the frontend development server alongside Laravel while you edit. Vite serves the React modules directly and can update the page as you save changes.',
                ],
            ],
            [
                'id' => 'build-to-preview',
                'heading' => 'Build to preview the deployed experience',
                'paragraphs' => [
                    'A build converts the source into assets Laravel can serve from the public directory. If the site is using that build, editing a source file only changes the browser after you rebuild or switch to the dev server.',
                ],
            ],
        ],
    ],
    'publishing' => [
        'slug' => 'publishing',
        'category' => 'Laravel',
        'tags' => ['publishing', 'getting-started'],
        'title' => 'From draft to published article',
        'excerpt' => 'Map the steps an editor takes before an article becomes public.',
        'image' => '/images/blog/publishing.webp',
        'imageAlt' => 'Team collaborating around a table',
        'publishedAt' => '2026-11-26',
        'sections' => [
            [
                'id' => 'start-with-a-draft',
                'heading' => 'Start with a draft',
                'paragraphs' => [
                    'A draft gives an editor space to write, upload a cover image, and review the headline and summary. The admin panel can display draft content while public article routes use the publication rule.',
                ],
            ],
            [
                'id' => 'publish-with-a-clear-rule',
                'heading' => 'Publish with a clear rule',
                'paragraphs' => [
                    'When an authorized editor publishes, save the publication date and confirm the post appears in both the listing and the article route. Use the same publication rule for any later sitemap or feed.',
                ],
            ],
        ],
    ],
];
