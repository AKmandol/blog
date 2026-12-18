<?php

use App\Models\BlogComment;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are sent to login when submitting a comment', function () {
    $response = $this->post(route('blog.comments.store', 'laravel-react'), ['body' => 'My comment']);

    $response->assertRedirect(route('login'));
    $this->assertDatabaseEmpty('blog_comments');
});

test('a signed-in user can publish a comment under their own name', function () {
    $user = User::factory()->create();
    $url = route('blog.comments.store', ['slug' => 'laravel-react', 'lang' => 'bn']);

    $response = $this->actingAs($user)->post($url, ['body' => 'My comment', 'user_id' => 999]);

    $response->assertRedirect(route('blog.show', ['slug' => 'laravel-react', 'lang' => 'bn']).'#discussion');
    $this->assertDatabaseHas('blog_comments', [
        'post_slug' => 'laravel-react',
        'user_id' => $user->id,
        'parent_id' => null,
        'body' => 'My comment',
    ]);
});

test('a reply appears beneath its parent and only on the same article', function () {
    $this->withoutVite();
    $parent = BlogComment::factory()->create(['body' => 'First comment']);
    $reply = BlogComment::factory()->create(['parent_id' => $parent->id, 'body' => 'A reply']);
    BlogComment::factory()->create(['post_slug' => 'inertia', 'body' => 'Unrelated']);

    $response = $this->get(route('blog.show', 'laravel-react'));

    $response->assertOk()->assertInertia(fn (Assert $page) => $page
        ->has('comments', 1)
        ->where('comments.0.id', $parent->id)
        ->where('comments.0.replies.0.id', $reply->id));
});

test('a signed-in user can reply to a root comment on the same article', function () {
    $parent = BlogComment::factory()->create();
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('blog.comments.store', 'laravel-react'), [
        'body' => 'A reply',
        'parent_id' => $parent->id,
    ]);

    $response->assertRedirect(route('blog.show', 'laravel-react').'#discussion');
    $this->assertDatabaseHas('blog_comments', ['parent_id' => $parent->id, 'user_id' => $user->id, 'body' => 'A reply']);
});

test('a reply cannot attach to a different article or to another reply', function (string $targetSlug, bool $nested) {
    $parent = BlogComment::factory()->create();
    $target = $nested ? BlogComment::factory()->create(['parent_id' => $parent->id]) : $parent;
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('blog.comments.store', $targetSlug), [
        'body' => 'Invalid reply',
        'parent_id' => $target->id,
    ]);

    $response->assertSessionHasErrors('parent_id');
    $this->assertDatabaseMissing('blog_comments', ['body' => 'Invalid reply']);
})->with([
    'different article' => ['inertia', false],
    'nested reply' => ['laravel-react', true],
]);

test('comments require a valid article and a nonempty body', function (string $slug, string $body, bool $missingArticle) {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('blog.comments.store', $slug), ['body' => $body]);

    if ($missingArticle) {
        $response->assertNotFound();
    } else {
        $response->assertSessionHasErrors('body');
    }
    $this->assertDatabaseEmpty('blog_comments');
})->with([
    'unknown article' => ['missing-article', 'A comment', true],
    'empty comment' => ['laravel-react', '', false],
    'oversized comment' => ['laravel-react', str_repeat('A', 1201), false],
]);
