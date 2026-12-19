<?php

namespace App\Services;

use App\Models\AdminActivity;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminSession
{
    public const string VERSION = 'admin.session_version';

    public function rotate(User $user): void
    {
        $user->admin_session_version++;
        $user->setRememberToken(Str::random(60));
    }

    public function record(Request $request, string $event, User $actor, ?string $target = null): void
    {
        AdminActivity::query()->create([
            'event' => $event,
            'actor_id' => $actor->id,
            'actor_name' => $actor->name,
            'actor_email' => $actor->email,
            'actor_role' => $actor->adminRole?->name,
            'target' => $target,
            'ip' => $request->ip(),
            'user_agent' => Str::substr($request->userAgent() ?? '', 0, 255),
        ]);
    }
}
