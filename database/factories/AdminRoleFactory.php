<?php

namespace Database\Factories;

use App\Models\AdminRole;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<AdminRole> */
class AdminRoleFactory extends Factory
{
    /** @return array{key: string, name: string, permissions: list<string>} */
    public function definition(): array
    {
        $name = fake()->unique()->word();

        return ['key' => $name, 'name' => ucfirst($name), 'permissions' => ['blog.view']];
    }
}
