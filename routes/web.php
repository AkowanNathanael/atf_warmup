<?php

use App\Http\Controllers\TodoItemController;
use App\Http\Controllers\TodoListController;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    if (Auth::check()) {
        return redirect()->route('lists.index');
    }

    return Inertia::render('welcome', [
        'canResetPassword' => Features::enabled(Features::resetPasswords()),
    ]);
})->name('home');

Route::middleware('auth')->group(function () {
    Route::redirect('dashboard', '/lists')->name('dashboard');

    Route::get('lists', [TodoListController::class, 'index'])->name('lists.index');
    Route::post('lists', [TodoListController::class, 'store'])->name('lists.store');
    Route::get('lists/{todoList}', [TodoListController::class, 'show'])->name('lists.show');
    Route::patch('lists/{todoList}', [TodoListController::class, 'update'])->name('lists.update');
    Route::delete('lists/{todoList}', [TodoListController::class, 'destroy'])->name('lists.destroy');

    Route::post('lists/{todoList}/items', [TodoItemController::class, 'store'])->name('lists.items.store');
    Route::post('lists/{todoList}/items/clear-completed', [TodoItemController::class, 'clearCompleted'])->name('lists.items.clear-completed');

    Route::patch('items/{todoItem}', [TodoItemController::class, 'update'])->name('items.update');
    Route::delete('items/{todoItem}', [TodoItemController::class, 'destroy'])->name('items.destroy');
});

require __DIR__.'/settings.php';
