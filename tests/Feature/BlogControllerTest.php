<?php

use Inertia\Testing\AssertableInertia as Assert;

test('the homepage sends article previews without the full body', function () {
    $this->withoutVite();

    $response = $this->get(route('home'));

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('frontend/pages/home')
        ->has('posts', 7)
        ->where('posts.0.slug', 'laravel-react')
        ->missing('posts.0.sections'));
});

test('a public article opens directly and suggests a different article in its category', function () {
    $this->withoutVite();
    $url = route('blog.show', 'laravel-react');

    $response = $this->get($url);

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('frontend/pages/blog/show')
        ->where('post.slug', 'laravel-react')
        ->has('post.sections', 3)
        ->where('canonical', $url)
        ->where('related.0.slug', 'publishing')
        ->where('picks.0.slug', 'seo')
        ->has('related', 3));
});

test('an unknown article returns a 404 response', function () {
    $response = $this->get(route('blog.show', 'missing-article'));

    $response->assertNotFound();
});

test('a category link opens the homepage with that category selected', function () {
    $this->withoutVite();

    $response = $this->get(route('home', ['topic' => 'Design']));

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('initialTopic', 'Design')
        ->where('blogTopics', ['Laravel', 'React', 'Design', 'SEO']));
});

test('the selected category exposes its tags and accepts a matching tag', function () {
    $this->withoutVite();

    $response = $this->get(route('home', ['topic' => 'Design', 'tag' => 'frontend']));

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('initialTopic', 'Design')
        ->where('initialTag', 'frontend')
        ->where('availableTags', ['ui-design', 'publishing', 'frontend']));
});

test('a tag from another category leaves the selected category active', function () {
    $this->withoutVite();

    $response = $this->get(route('home', ['topic' => 'Design', 'tag' => 'build-tools']));

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('initialTopic', 'Design')
        ->where('initialTag', null));
});

test('unsupported language and category parameters fall back to the English article list', function () {
    $this->withoutVite();

    $response = $this->get(route('home', ['lang' => 'fr', 'topic' => ['missing']]));

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('blogLocale', 'en')
        ->where('initialTopic', null));
});

test('the Bangla homepage sends translated previews and keeps the selected category', function () {
    $this->withoutVite();

    $response = $this->get(route('home', ['lang' => 'bn', 'topic' => 'Laravel']));

    $response->assertOk()->assertSee('lang="bn"', false)->assertInertia(fn (Assert $page) => $page
        ->where('blogLocale', 'bn')
        ->where('initialTopic', 'Laravel')
        ->where('posts.0.title', 'লারাভেল ও রিঅ্যাক্ট দিয়ে আপনার প্রথম ব্লগ তৈরি করুন'));
});

test('a Bangla article displays translated content and offers both language URLs', function () {
    $this->withoutVite();
    $english = route('blog.show', ['slug' => 'laravel-react']);
    $bangla = route('blog.show', ['slug' => 'laravel-react', 'lang' => 'bn']);

    $response = $this->get($bangla);

    $response->assertOk()->assertSee('lang="bn"', false)->assertInertia(fn (Assert $page) => $page
        ->where('blogLocale', 'bn')
        ->where('post.sections.0.heading', 'রিকোয়েস্টের পথ অনুসরণ করুন')
        ->where('blogUrls.en', $english)
        ->where('canonical', $bangla));
});
