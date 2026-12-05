<?php

namespace Tests\Feature\Api\V1;

use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class TaskControllerTest extends TestCase
{
    use RefreshDatabase;

    // index resource
    public function test_if_tasks_can_be_listeds(): void
    {
        $user = User::factory()->create();
        Task::factory()->count(2)->for($user)->create();

        $response = $this->actingAs($user, 'api')->getJson('/api/v1/tasks');

        $response->assertStatus(200);
        $response->assertJsonCount(2, 'data');
        $response->assertJsonStructure([
            'data' => [
                '*' => [
                    'id',
                    'title',
                    'description',
                    'status',
                    'priority',
                    'due_date',
                    'completed_at',
                    'position',
                    'user_id',
                ],
            ],
        ]);
    }

    // store resource
    public function test_if_can_create_a_task(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'api')->postJson('/api/v1/tasks', [
            'title' => 'task 1',
            'description' => 'lorem ipsum',
            'status' => 'pending',
            'priority' => 1,
            'due_date' => now()->addDays(2)->toISOString(),
            'position' => 1,
        ]);

        $response->assertCreated();
    }

    // show resource
    public function test_if_show_a_task(): void
    {
        $user = User::factory()->create();
        $task = Task::factory()->for($user)->create();

        $response = $this->actingAs($user, 'api')->getJson("/api/v1/tasks/{$task->id}");

        $response->assertOk()
            ->assertJsonFragment([
                'id' => $task->id,
                'message' => 'Tarefa encontrada com sucesso',
            ]);
    }

    public function test_if_not_found_a_task(): void
    {
        $user = User::factory()->create();
        $response = $this->actingAs($user, 'api')->getJson("/api/v1/tasks/999");

        $response->assertNotFound();
        $response->assertJsonFragment([
            'message' => 'Tarefa não encontrada!'
        ]);
    }

    public function test_if_cannot_view_another_users_task(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $task = Task::factory()->for($owner)->create();

        $response = $this->actingAs($otherUser, 'api')->getJson("/api/v1/tasks/{$task->id}");

        $response->assertForbidden();
    }

    // update resource
    public function test_if_update_a_task(): void
    {
        $user = User::factory()->create();
        $task = Task::factory()->for($user)->create();

        $response = $this->actingAs($user, 'api')
            ->putJson("/api/v1/tasks/{$task->id}", [
                'title' => 'Lorem ipsum',
            ]);

        $response->assertOk()
            ->assertJsonFragment([
                'message' => 'Tarefa alterada!',
                'title' => 'Lorem ipsum',
            ]);

        $this->assertDatabaseHas('tasks', [
            'id' => $task->id,
            'title' => 'Lorem ipsum',
        ]);
    }

    public function test_if_cannot_update_another_users_task(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $task = Task::factory()->for($owner)->create();

        $response = $this->actingAs($otherUser, 'api')
            ->putJson("/api/v1/tasks/{$task->id}", [
                'title' => 'Lorem ipsum',
            ]);

        $response->assertForbidden();
    }

    public function test_if_cannot_update_non_existent_task(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'api')
            ->putJson('/api/v1/tasks/999', [
                'title' => 'Lorem ipsum',
            ]);

        $response->assertNotFound()
            ->assertJsonFragment([
                'message' => 'Tarefa não encontrada!',
            ]);
    }

    // destroy resource
    public function test_if_destroy_a_task(): void
    {
        $user = User::factory()->create();
        $task = Task::factory()->for($user)->create();

        $response = $this->actingAs($user, 'api')
            ->deleteJson("/api/v1/tasks/{$task->id}");

        $response->assertOk()
            ->assertJsonFragment([
                'message' => 'Tarefa deletada!'
            ]);
    }

    public function test_if_cannot_destroy_another_users_task(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $task = Task::factory()->for($owner)->create();

        $response = $this->actingAs($otherUser, 'api')
            ->deleteJson("/api/v1/tasks/{$task->id}");

        $response->assertForbidden();
    }

    public function test_if_cannot_destroy_non_existent_task(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'api')
            ->deleteJson('/api/v1/tasks/999');

        $response->assertNotFound()
            ->assertJsonFragment([
                'message' => 'Tarefa não encontrada!',
            ]);
    }
}
