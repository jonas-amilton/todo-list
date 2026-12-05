<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Task\{StoreTaskRequest, UpdateTaskRequest};
use App\Http\Resources\TaskResource;
use App\Models\Task;
use Illuminate\Http\{Request, JsonResponse};

class TaskController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $tasks = Task::paginate(10);

        return response()->json($tasks);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTaskRequest $request): JsonResponse
    {
        $task = $request->user()
            ->tasks()
            ->create($request->validated());

        return (new TaskResource($task))
            ->additional(['message' => 'Tarefa criada com sucesso'])
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id): JsonResponse
    {
        if (!$task = Task::find($id)) {
            return response()->json([
                'message' => 'Tarefa não encontrada!'
            ], 404);
        }

        if ($request->user()->cannot('view', $task)) {
            return response()->json([
                'message' => 'Acesso negado.',
            ], 403);
        }

        return (new TaskResource($task))
            ->additional(['message' => 'Tarefa encontrada com sucesso'])
            ->response()
            ->setStatusCode(200);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateTaskRequest $request, string $id): JsonResponse
    {
        $task = Task::find($id);

        if (!$task) {
            return response()->json([
                'message' => 'Tarefa não encontrada!',
            ], 404);
        }

        if ($request->user()->cannot('update', $task)) {
            return response()->json([
                'message' => 'Acesso negado.',
            ], 403);
        }

        $task->update($request->validated());

        return (new TaskResource($task))
            ->additional(['message' => 'Tarefa alterada!'])
            ->response()
            ->setStatusCode(200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, string $id)
    {
        $task = Task::find($id);

        if (!$task) {
            return response()->json([
                'message' => 'Tarefa não encontrada!',
            ], 404);
        }

        if ($request->user()->cannot('delete', $task)) {
            return response()->json([
                'message' => 'Acesso negado.',
            ], 403);
        }

        $task->delete();

        return (new TaskResource($task))
            ->additional(['message' => 'Tarefa deletada!'])
            ->response()
            ->setStatusCode(200);
    }
}
