<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTodoItemRequest;
use App\Http\Requests\UpdateTodoItemRequest;
use App\Models\TodoItem;
use App\Models\TodoList;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;

class TodoItemController extends Controller
{
    public function store(StoreTodoItemRequest $request, TodoList $todoList): RedirectResponse
    {
        Gate::authorize('update', $todoList);

        $validated = $request->validated();
        $nextPosition = ((int) $todoList->items()->max('position')) + 1;

        $todoList->items()->create([
            'text' => trim($validated['text']),
            'due_date' => $validated['due_date'] ?? null,
            'is_done' => false,
            'position' => $nextPosition,
        ]);

        return redirect()->route('lists.show', $todoList);
    }

    public function update(UpdateTodoItemRequest $request, TodoItem $todoItem): RedirectResponse
    {
        Gate::authorize('update', $todoItem);

        $validated = $request->validated();
        $attributes = [];

        if (array_key_exists('text', $validated)) {
            $attributes['text'] = trim($validated['text']);
        }

        if (array_key_exists('is_done', $validated)) {
            $attributes['is_done'] = (bool) $validated['is_done'];
        }

        if (array_key_exists('due_date', $validated)) {
            $attributes['due_date'] = $validated['due_date'] ?: null;
        }

        if ($attributes !== []) {
            $todoItem->update($attributes);
        }

        return redirect()->route('lists.show', $todoItem->todo_list_id);
    }

    public function destroy(TodoItem $todoItem): RedirectResponse
    {
        Gate::authorize('delete', $todoItem);

        $listId = $todoItem->todo_list_id;
        $todoItem->delete();

        return redirect()->route('lists.show', $listId);
    }

    public function clearCompleted(TodoList $todoList): RedirectResponse
    {
        Gate::authorize('update', $todoList);

        $todoList->items()->where('is_done', true)->delete();

        return redirect()->route('lists.show', $todoList);
    }
}
