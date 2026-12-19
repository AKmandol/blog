<?php

namespace App\Models;

use Database\Factories\AdminActivityFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['event', 'actor_id', 'actor_name', 'actor_email', 'actor_role', 'target', 'ip', 'user_agent'])]
class AdminActivity extends Model
{
    /** @use HasFactory<AdminActivityFactory> */
    use HasFactory;

    public const UPDATED_AT = null;
}
