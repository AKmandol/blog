<?php

namespace Database\Factories;

use App\Models\AdminActivity;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<AdminActivity> */
class AdminActivityFactory extends Factory
{
    /** @return array<string, string> */
    public function definition(): array
    {
        return [
            'event' => 'signed-in',
            'actor_name' => fake()->name(),
            'actor_email' => fake()->safeEmail(),
            'actor_role' => 'Admin',
            'ip' => fake()->ipv4(),
        ];
    }
}
