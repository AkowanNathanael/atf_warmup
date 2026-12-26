<?php

namespace App\Policies;

use App\Models\TodoItem;
use App\Models\User;

class TodoItemPolicy
{
    public function update(User $user, TodoItem $todoItem): bool
    {
        return $todoItem->todoList->user_id === $user->id;
    }

    public function delete(User $user, TodoItem $todoItem): bool
    {
        return $todoItem->todoList->user_id === $user->id;
    }
}
