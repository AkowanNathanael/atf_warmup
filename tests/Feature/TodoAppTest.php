<?php

namespace Tests\Feature;

use App\Models\TodoItem;
use App\Models\TodoList;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TodoAppTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_see_welcome_page_and_are_redirected_to_login_from_lists(): void
    {
        $list = TodoList::factory()->create();
        $item = TodoItem::factory()->for($list)->create();

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('welcome'));
        $this->get('/lists')->assertRedirect(route('login'));
        $this->get(route('lists.show', $list))->assertRedirect(route('login'));
        $this->post('/lists', ['name' => 'Test'])->assertRedirect(route('login'));
        $this->patch(route('lists.update', $list), ['name' => 'New'])->assertRedirect(route('login'));
        $this->delete(route('lists.destroy', $list))->assertRedirect(route('login'));
        $this->post(route('lists.items.store', $list), ['text' => 'Task'])->assertRedirect(route('login'));
        $this->patch(route('items.update', $item), ['is_done' => true])->assertRedirect(route('login'));
        $this->delete(route('items.destroy', $item))->assertRedirect(route('login'));
    }

    public function test_authenticated_user_is_redirected_from_home_to_lists(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get('/')
            ->assertRedirect(route('lists.index'));
    }

    public function test_registration_shows_errors_for_empty_fields_and_duplicate_email(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);

        $this->post('/register', [
            'name' => '',
            'email' => '',
            'password' => '',
            'password_confirmation' => '',
        ])->assertSessionHasErrors(['name', 'email', 'password']);

        $this->post('/register', [
            'name' => 'Another User',
            'email' => 'taken@example.com',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
        ])->assertSessionHasErrors(['email']);
    }

    public function test_login_shows_errors_for_empty_fields_and_wrong_credentials(): void
    {
        $user = User::factory()->create(['password' => 'CorrectPass123!']);

        $this->post('/login', [
            'email' => '',
            'password' => '',
        ])->assertSessionHasErrors(['email', 'password']);

        $this->post('/login', [
            'email' => $user->email,
            'password' => 'WrongPass!',
        ])->assertSessionHasErrors(['email']);

        $this->assertGuest();
    }

    public function test_user_can_create_rename_and_delete_a_list(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post('/lists', ['name' => ''])
            ->assertSessionHasErrors(['name']);

        $response = $this->actingAs($user)
            ->post('/lists', ['name' => 'Groceries']);

        $list = TodoList::where('user_id', $user->id)->firstOrFail();
        $this->assertSame('Groceries', $list->name);
        $response->assertRedirect(route('lists.show', $list));

        $this->actingAs($user)
            ->patch(route('lists.update', $list), ['name' => 'Weekly Groceries'])
            ->assertRedirect(route('lists.show', $list));

        $this->assertSame('Weekly Groceries', $list->fresh()->name);

        $this->actingAs($user)
            ->delete(route('lists.destroy', $list))
            ->assertRedirect(route('lists.index'));

        $this->assertDatabaseMissing('todo_lists', ['id' => $list->id]);
    }

    public function test_user_can_crud_items_and_open_count_is_accurate(): void
    {
        $user = User::factory()->create();
        $list = TodoList::factory()->for($user)->create(['name' => 'Launch']);

        $this->actingAs($user)
            ->post(route('lists.items.store', $list), ['text' => ''])
            ->assertSessionHasErrors(['text']);

        $this->actingAs($user)
            ->post(route('lists.items.store', $list), [
                'text' => 'Write README',
                'due_date' => '2026-12-30',
            ])
            ->assertRedirect(route('lists.show', $list));

        $item = TodoItem::where('todo_list_id', $list->id)->firstOrFail();
        $this->assertSame('Write README', $item->text);
        $this->assertFalse($item->is_done);
        $this->assertSame('2026-12-30', $item->due_date?->format('Y-m-d'));

        $this->actingAs($user)
            ->post(route('lists.items.store', $list), ['text' => 'Deploy app']);

        $this->actingAs($user)
            ->patch(route('items.update', $item), ['text' => 'Write great README'])
            ->assertRedirect(route('lists.show', $list));

        $this->assertSame('Write great README', $item->fresh()->text);

        // Mark done
        $this->actingAs($user)
            ->patch(route('items.update', $item), ['is_done' => true])
            ->assertRedirect(route('lists.show', $list));

        $this->assertTrue($item->fresh()->is_done);

        $this->actingAs($user)
            ->get(route('lists.show', $list))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lists/index')
                ->where('activeList.open_items_count', 1)
                ->where('activeList.total_items_count', 2)
                ->has('activeList.items', 2)
            );

        // Mark not done again
        $this->actingAs($user)
            ->patch(route('items.update', $item), ['is_done' => false]);

        $this->assertFalse($item->fresh()->is_done);

        // Mark done and clear completed
        $this->actingAs($user)
            ->patch(route('items.update', $item), ['is_done' => true]);

        $this->actingAs($user)
            ->post(route('lists.items.clear-completed', $list))
            ->assertRedirect(route('lists.show', $list));

        $this->assertDatabaseMissing('todo_items', ['id' => $item->id]);
        $this->assertSame(1, $list->items()->count());

        // Delete remaining item
        $remaining = $list->items()->firstOrFail();
        $this->actingAs($user)
            ->delete(route('items.destroy', $remaining))
            ->assertRedirect(route('lists.show', $list));

        $this->assertSame(0, $list->items()->count());
    }

    public function test_users_cannot_access_or_modify_other_users_lists_or_items(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();

        $ownerList = TodoList::factory()->for($owner)->create(['name' => 'Secret List']);
        $ownerItem = TodoItem::factory()->for($ownerList)->create(['text' => 'Private Task']);

        $this->actingAs($intruder)
            ->get(route('lists.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lists/index')
                ->has('lists', 0)
                ->where('activeList', null)
            );

        $this->actingAs($intruder)->get(route('lists.show', $ownerList))->assertForbidden();
        $this->actingAs($intruder)->patch(route('lists.update', $ownerList), ['name' => 'Hacked'])->assertForbidden();
        $this->actingAs($intruder)->delete(route('lists.destroy', $ownerList))->assertForbidden();
        $this->actingAs($intruder)->post(route('lists.items.store', $ownerList), ['text' => 'Injected'])->assertForbidden();
        $this->actingAs($intruder)->post(route('lists.items.clear-completed', $ownerList))->assertForbidden();
        $this->actingAs($intruder)->patch(route('items.update', $ownerItem), ['text' => 'Tampered', 'is_done' => true])->assertForbidden();
        $this->actingAs($intruder)->delete(route('items.destroy', $ownerItem))->assertForbidden();

        $this->assertSame('Secret List', $ownerList->fresh()->name);
        $this->assertSame('Private Task', $ownerItem->fresh()->text);
        $this->assertFalse($ownerItem->fresh()->is_done);
        $this->assertDatabaseHas('todo_items', ['id' => $ownerItem->id]);
    }
}
