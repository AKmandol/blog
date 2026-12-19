<?php

namespace Database\Seeders;

use App\Models\AdminActivity;
use Illuminate\Database\Seeder;

class AdminActivitySeeder extends Seeder
{
    public function run(): void
    {
        if (app()->environment('testing')) {
            AdminActivity::factory()->count(3)->create();
        }
    }
}
