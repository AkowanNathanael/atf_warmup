<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $demoUser = User::firstOrCreate(
            ['email' => 'demo@example.com'],
            [
                'name' => 'Demo User',
                'password' => 'Password123!',
                'email_verified_at' => now(),
            ],
        );

        if ($demoUser->todoLists()->exists()) {
            return;
        }

        $launch = $demoUser->todoLists()->create(['name' => 'Product Launch']);
        $launch->items()->createMany([
            ['text' => 'Finalize onboarding copy and empty states', 'is_done' => false, 'due_date' => now()->addDays(2)->toDateString(), 'position' => 1],
            ['text' => 'Verify mobile layout on small screens', 'is_done' => false, 'due_date' => now()->subDay()->toDateString(), 'position' => 2],
            ['text' => 'Publish live HTTPS deployment', 'is_done' => false, 'due_date' => now()->addDays(5)->toDateString(), 'position' => 3],
            ['text' => 'Set up user authentication and password hashing', 'is_done' => true, 'due_date' => null, 'position' => 4],
            ['text' => 'Create database migrations for lists and items', 'is_done' => true, 'due_date' => null, 'position' => 5],
        ]);

        $errands = $demoUser->todoLists()->create(['name' => 'Weekly Errands']);
        $errands->items()->createMany([
            ['text' => 'Pick up groceries (oat milk, eggs, greens)', 'is_done' => false, 'due_date' => now()->toDateString(), 'position' => 1],
            ['text' => 'Schedule dentist appointment', 'is_done' => false, 'due_date' => null, 'position' => 2],
            ['text' => 'Return library books', 'is_done' => true, 'due_date' => null, 'position' => 3],
        ]);
    }
}
