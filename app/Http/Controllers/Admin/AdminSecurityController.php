<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AdminAccess;
use App\Services\AdminSession;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AdminSecurityController extends Controller
{
    public function show(): Response
    {
        return Inertia::render('admin/pages/auth/security');
    }

    public function password(Request $request, AdminSession $sessions): RedirectResponse
    {
        $data = $request->validate([
            'current_password' => ['required', 'current_password:web'],
            'password' => [...AdminAccess::passwordRules(), 'different:current_password'],
        ]);

        DB::transaction(function () use ($request, $data, $sessions): void {
            $user = User::query()->lockForUpdate()->findOrFail($request->user()->id);
            abort_unless($user->canSignInToAdmin() && $user->admin_session_version === $request->session()->get(AdminSession::VERSION), 403);

            $user->password = $data['password'];
            $sessions->rotate($user);
            $user->save();
            $sessions->record($request, 'password-changed', $user);
            $request->session()->regenerate();
            $request->session()->put(AdminSession::VERSION, $user->admin_session_version);
        }, attempts: 3);

        return to_route('admin.security.show')->with('admin_status', 'Password updated.');
    }
}
