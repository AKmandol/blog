<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminActivity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class AdminWorkspaceController extends Controller
{
    public function show(Request $request, string $section): Response
    {
        [$view, $permission, $subsections] = match ($section) {
            'users' => ['Users', 'users.view', []],
            'blog' => ['Blog', 'blog.view', ['posts', 'categories', 'tags', 'post-tags']],
            'settings' => ['Settings', 'settings.view', ['company', 'head-office', 'regional-office', 'whatsapp', 'social-media', 'social-auth']],
            'login-records' => ['Login records', 'logs.login', []],
            'audit-logs' => ['Admin audit logs', 'logs.audit', []],
            default => abort(404),
        };
        Gate::authorize($permission);

        $tab = $request->query('tab', $subsections[0] ?? null);
        abort_if($tab !== null && ! in_array($tab, $subsections, true), 404);

        return Inertia::render('admin/pages/dashboard', [
            'workspaceView' => $view,
            'workspaceSection' => $tab,
            'activity' => match ($section) {
                'login-records' => fn () => $this->activities(true),
                'audit-logs' => fn () => $this->activities(false),
                default => [],
            },
        ]);
    }

    /** @return list<array<string, string|null>> */
    private function activities(bool $loginOnly): array
    {
        return array_values(AdminActivity::query()
            ->where('event', $loginOnly ? '=' : '!=', 'signed-in')
            ->latest('id')
            ->limit(250)
            ->get()
            ->map(fn (AdminActivity $activity): array => [
                'id' => (string) $activity->getKey(),
                'time' => $activity->created_at->toIso8601String(),
                'ip' => $activity->ip,
                'name' => $activity->actor_name,
                'email' => $activity->actor_email,
                'role' => $activity->actor_role,
                'event' => $activity->event,
                'target' => $activity->target,
                'userAgent' => $activity->user_agent,
            ])->all());
    }
}
