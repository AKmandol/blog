<?php

namespace App\Models;

use Database\Factories\AdminRoleFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property string $key
 * @property string $name
 * @property list<string> $permissions
 */
#[Fillable(['key', 'name', 'permissions'])]
class AdminRole extends Model
{
    /** @use HasFactory<AdminRoleFactory> */
    use HasFactory;

    public const string SUPER_ADMIN = 'super-admin';

    public function isProtected(): bool
    {
        return $this->key === self::SUPER_ADMIN;
    }

    public function rank(): int
    {
        return match ($this->key) {
            self::SUPER_ADMIN => 30,
            'admin' => 20,
            'manager' => 10,
            default => 0,
        };
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['permissions' => 'array'];
    }
}
