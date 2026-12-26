<?php

namespace Database\Factories;

use App\Models\TodoItem;
use App\Models\TodoList;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TodoItem>
 */
class TodoItemFactory extends Factory
{
    public function definition(): array
    {
        return [
            'todo_list_id' => TodoList::factory(),
            'text' => fake()->sentence(4),
            'is_done' => false,
            'due_date' => null,
            'position' => 0,
        ];
    }
}
