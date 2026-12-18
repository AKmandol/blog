<?php

namespace Database\Seeders;

use App\Models\BlogComment;
use App\Models\User;
use Illuminate\Database\Seeder;

class BlogCommentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $author = User::query()->oldest('id')->first();
        if ($author === null) {
            return;
        }

        BlogComment::query()->firstOrCreate([
            'post_slug' => 'laravel-react',
            'user_id' => $author->id,
            'parent_id' => null,
            'body' => 'Which part of connecting Laravel and React would you like to see explained next?',
        ]);
    }
}
