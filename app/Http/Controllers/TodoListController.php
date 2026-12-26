<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTodoListRequest;
use App\Models\TodoList;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class TodoListController extends Controller
{
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $lists = $this->getUserLists($user);
        $activeList = $lists->first();

        return $this->renderListsPage($lists, $activeList);
    }

    public function show(Request $request, TodoList $todoList): Response
    {
        Gate::authorize('view', $todoList);

        /** @var User $user */
        $user = $request->user();

        $lists = $this->getUserLists($user);
        $activeList = $lists->firstWhere('id', $todoList->id);

        return $this->renderListsPage($lists, $activeList);
    }

    public function store(StoreTodoListRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $list = $user->todoLists()->create([
            'name' => trim($request->validated('name')),
        ]);

        return redirect()
            ->route('lists.show', $list)
            ->with('status', 'List created.');
    }

    public function update(StoreTodoListRequest $request, TodoList $todoList): RedirectResponse
    {
        Gate::authorize('update', $todoList);

        $todoList->update([
            'name' => trim($request->validated('name')),
        ]);

        return redirect()
            ->route('lists.show', $todoList)
            ->with('status', 'List renamed.');
    }

    public function destroy(TodoList $todoList): RedirectResponse
    {
        Gate::authorize('delete', $todoList);

        $todoList->delete();

        return redirect()
            ->route('lists.index')
            ->with('status', 'List deleted.');
    }

    /**
     * @return \Illuminate\Database\Eloquent\Collection<int, TodoList>
     */
    private function getUserLists(User $user)
    {
        return $user->todoLists()
            ->withCount([
                'items as total_items_count',
                'items as open_items_count' => fn ($query) => $query->where('is_done', false),
            ])
            ->orderBy('created_at')
            ->orderBy('id')
            ->get();
    }

    /**
     * @param  \Illuminate\Database\Eloquent\Collection<int, TodoList>  $lists
     */
    private function renderListsPage($lists, ?TodoList $activeList): Response
    {
        if ($activeList !== null) {
            $activeList->load('items');
        }

        return Inertia::render('lists/index', [
            'lists' => $lists->map(fn (TodoList $list) => [
                'id' => $list->id,
                'name' => $list->name,
                'open_items_count' => (int) ($list->open_items_count ?? 0),
                'total_items_count' => (int) ($list->total_items_count ?? 0),
            ])->values(),
            'activeList' => $activeList === null ? null : [
                'id' => $activeList->id,
                'name' => $activeList->name,
                'open_items_count' => (int) ($activeList->open_items_count ?? 0),
                'total_items_count' => (int) ($activeList->total_items_count ?? 0),
                'items' => $activeList->items->map(fn ($item) => [
                    'id' => $item->id,
                    'todo_list_id' => $item->todo_list_id,
                    'text' => $item->text,
                    'is_done' => (bool) $item->is_done,
                    'due_date' => $item->due_date?->format('Y-m-d'),
                    'position' => $item->position,
                ])->values(),
            ],
        ]);
    }
}
