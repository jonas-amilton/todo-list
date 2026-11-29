<?php

namespace Database\Factories;

use App\Models\{Task, User};
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Task>
 */
class TaskFactory extends Factory
{
    protected $model = Task::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'title' => fake()->sentence(4),
            'description' => fake()->paragraph(),
            'status' => 'pending',
            'priority' => 1,
            'due_date' => now()->addDays(2),
            'completed_at' => null,
            'position' => 1,
        ];
    }

    public function inProgress(): static
    {
        return $this->state(fn() => ['status' => 'in_progress']);
    }

    public function completed(): static
    {
        return $this->state(fn() => [
            'status' => 'completed',
            'completed_at' => now(),
        ]);
    }
}
