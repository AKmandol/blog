<?php

namespace App\Http\Controllers;

use App\Models\BlogComment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Inertia\Inertia;
use Inertia\Response;

/**
 * @phpstan-type Section array{id: string, heading: string, paragraphs: list<string>}
 * @phpstan-type Article array{slug: string, category: string, tags: list<string>, title: string, excerpt: string, image: string, imageAlt: string, publishedAt: string, sections: list<Section>}
 * @phpstan-type ArticleSummary array{slug: string, category: string, tags: list<string>, title: string, excerpt: string, image: string, imageAlt: string, publishedAt: string}
 * @phpstan-type Translation array{title: string, excerpt: string, imageAlt: string, sections: list<Section>}
 */
class BlogController extends Controller
{
    public function index(Request $request): Response
    {
        $locale = $this->blogLocale($request);
        $posts = $this->posts($locale);
        $topics = $this->topics($posts);
        $requestedTopic = $request->query('topic');
        $topic = is_string($requestedTopic) && in_array($requestedTopic, $topics, true) ? $requestedTopic : null;
        $categoryPosts = $topic === null
            ? $posts
            : array_filter($posts, fn (array $post): bool => $post['category'] === $topic);
        $tags = array_values(array_unique(array_merge(...array_column($categoryPosts, 'tags'))));
        $requestedTag = $request->query('tag');

        return Inertia::render('frontend/pages/home', [
            'posts' => array_map($this->summary(...), array_values($posts)),
            'initialTopic' => $topic,
            'initialTag' => is_string($requestedTag) && in_array($requestedTag, $tags, true) ? $requestedTag : null,
            'availableTags' => $tags,
            'blogLocale' => $locale,
            'blogTopics' => $topics,
            'blogUrls' => [
                'en' => route('home'),
                'bn' => route('home', ['lang' => 'bn']),
            ],
        ]);
    }

    public function show(Request $request, string $slug): Response
    {
        $locale = $this->blogLocale($request);
        $posts = $this->posts($locale);
        $post = $posts[$slug] ?? null;

        abort_if($post === null, 404);

        $otherPosts = collect($posts)->except($slug);
        $related = $otherPosts
            ->sortByDesc(fn (array $candidate): bool => $candidate['category'] === $post['category'])
            ->take(3);
        $urls = [
            'en' => route('blog.show', ['slug' => $slug]),
            'bn' => route('blog.show', ['slug' => $slug, 'lang' => 'bn']),
        ];
        $comments = BlogComment::query()
            ->where('post_slug', $slug)
            ->whereNull('parent_id')
            ->with(['author:id,name', 'replies.author:id,name'])
            ->orderBy('id')
            ->get();

        return Inertia::render('frontend/pages/blog/show', [
            'post' => $post,
            'related' => $related->map($this->summary(...))->values()->all(),
            'picks' => $otherPosts->except($related->keys()->all())->take(3)->map($this->summary(...))->values()->all(),
            'canonical' => $urls[$locale],
            'comments' => $comments->map(fn (BlogComment $comment): array => [
                ...$this->commentPreview($comment),
                'replies' => $comment->replies->map($this->commentPreview(...))->all(),
            ])->all(),
            'blogLocale' => $locale,
            'blogTopics' => $this->topics($posts),
            'blogUrls' => $urls,
        ]);
    }

    /** @return array{id: int, author: string, body: string, createdAt: string} */
    private function commentPreview(BlogComment $comment): array
    {
        return [
            'id' => $comment->id,
            'author' => $comment->author->name ?? 'Member',
            'body' => $comment->body,
            'createdAt' => $comment->created_at->toIso8601String(),
        ];
    }

    /** @return 'en'|'bn' */
    private function blogLocale(Request $request): string
    {
        $locale = $request->query('lang') === 'bn' ? 'bn' : 'en';
        App::setLocale($locale);

        return $locale;
    }

    /** @return array<string, Article> */
    private function posts(string $locale): array
    {
        /** @var array<string, Article> $posts */
        $posts = require resource_path('blog-posts.php');

        if ($locale === 'bn') {
            /** @var array<string, Translation> $translations */
            $translations = require resource_path('blog-posts.bn.php');

            foreach ($translations as $slug => $translation) {
                if (isset($posts[$slug])) {
                    $posts[$slug] = array_replace($posts[$slug], $translation);
                }
            }
        }

        return $posts;
    }

    /**
     * @param  array<string, Article>  $posts
     * @return list<string>
     */
    private function topics(array $posts): array
    {
        return array_values(array_unique(array_column($posts, 'category')));
    }

    /**
     * @param  Article  $post
     * @return ArticleSummary
     */
    private function summary(array $post): array
    {
        unset($post['sections']);

        return $post;
    }
}
