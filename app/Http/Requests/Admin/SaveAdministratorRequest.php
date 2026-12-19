<?php

namespace App\Http\Requests\Admin;

use App\Models\User;
use App\Services\AdminAccess;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class SaveAdministratorRequest extends FormRequest
{
    public function authorize(AdminAccess $access): bool
    {
        $target = $this->route('account');
        $actor = $this->user();

        return $actor instanceof User && (! $target instanceof User || $access->canManageAccount($actor, $target));
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('email'))) {
            $this->merge(['email' => Str::lower($this->input('email'))]);
        }
    }

    /** @return array<string, array<int, mixed>> */
    public function rules(): array
    {
        $account = $this->route('account');
        $email = Rule::unique('users', 'email');

        if ($account instanceof User) {
            $email->ignore($account);
        }

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', $email],
            'role_id' => ['required', 'integer', 'exists:admin_roles,id'],
            'status' => ['required', Rule::in(['active', 'pending', 'suspended'])],
            'phone' => ['nullable', 'string', 'max:32'],
            'timezone' => ['required', 'timezone:all', 'max:64'],
            'locale' => ['required', Rule::in(['en', 'bn'])],
            'password' => AdminAccess::passwordRules(required: ! $account instanceof User),
        ];
    }

    /** @return array{name: string, email: string, role_id: int, status: string, phone: string|null, timezone: string, locale: string, password: string|null} */
    public function accountData(): array
    {
        return [
            'name' => $this->string('name')->toString(),
            'email' => $this->string('email')->toString(),
            'role_id' => $this->integer('role_id'),
            'status' => $this->string('status')->toString(),
            'phone' => $this->filled('phone') ? $this->string('phone')->toString() : null,
            'timezone' => $this->string('timezone')->toString(),
            'locale' => $this->string('locale')->toString(),
            'password' => $this->filled('password') ? $this->string('password')->toString() : null,
        ];
    }
}
