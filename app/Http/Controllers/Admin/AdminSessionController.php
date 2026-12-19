<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\LogoutResponse;
use Laravel\Fortify\Http\Controllers\AuthenticatedSessionController;

class AdminSessionController extends Controller
{
    public function destroy(Request $request, AuthenticatedSessionController $controller): LogoutResponse
    {
        $response = $controller->destroy($request);
        Inertia::clearHistory();

        return $response;
    }
}
