<?php

namespace App\Http\Controllers;

use App\Models\BlogComment;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class BlogCommentController extends Controller
{
    public function store(Request $request, string $slug): RedirectResponse
    {
        $posts = require resource_path('blog-posts.php');
        abort_unless(is_array($posts) && array_key_exists($slug, $posts), 404);

        $user = $request->user();
        abort_unless($user instanceof User, 403);

        $validated = $request->validate([
            'body' => ['required', 'string', 'max:1200'],
            'parent_id' => [
                'nullable',
                'integer',
                Rule::exists('blog_comments', 'id')->where('post_slug', $slug)->whereNull('parent_id'),
            ],
        ]);

        BlogComment::query()->create([
            'post_slug' => $slug,
            'user_id' => $user->id,
            'parent_id' => $validated['parent_id'] ?? null,
            'body' => $validated['body'],
        ]);

        $parameters = ['slug' => $slug];
        if ($request->query('lang') === 'bn') {
            $parameters['lang'] = 'bn';
        }

        return redirect()->to(route('blog.show', $parameters).'#discussion');
    }
}
