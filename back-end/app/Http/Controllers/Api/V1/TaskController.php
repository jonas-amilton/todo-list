<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Task\{StoreTaskRequest, UpdateTaskRequest};
use App\Http\Resources\TaskResource;
use App\Models\Task;
use Illuminate\Http\{Request, JsonResponse};
use Illuminate\Support\Facades\Gate;

class TaskController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $tasks = $request->user()->tasks()->orderBy('position')->orderBy('id')->paginate(10);

        return TaskResource::collection($tasks)
            ->additional(['message' => __('messages.task_listed')])
            ->response()
            ->setStatusCode(200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTaskRequest $request): JsonResponse
    {
        $user = $request->user();
        $position = ($user->tasks()->max('position') ?? 0) + 1;

        $task = $user->tasks()->create([
            ...$request->validated(),
            'position' => $position,
        ]);

        return (new TaskResource($task))
            ->additional(['message' => __('messages.task_created')])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id): JsonResponse
    {
        $task = $this->findTask($id);

        if ($task instanceof JsonResponse)
            return $task;

        Gate::authorize('view', $task);

        return (new TaskResource($task))
            ->additional(['message' => __('messages.task_found')])
            ->response()
            ->setStatusCode(200);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateTaskRequest $request, string $id): JsonResponse
    {
        $task = $this->findTask($id);

        if ($task instanceof JsonResponse)
            return $task;

        Gate::authorize('update', $task);

        $task->update($request->validated());

        return (new TaskResource($task))
            ->additional(['message' => __('messages.task_updated')])
            ->response()
            ->setStatusCode(200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $task = $this->findTask($id);

        if ($task instanceof JsonResponse)
            return $task;

        Gate::authorize('delete', $task);

        $task->delete();

        return (new TaskResource($task))
            ->additional(['message' => __('messages.task_deleted')])
            ->response()
            ->setStatusCode(200);
    }

    private function findTask(string $id): Task|JsonResponse
    {
        return Task::find($id) ?? response()->json([
            'message' => __('messages.task_not_found'),
        ], 404);
    }
}
