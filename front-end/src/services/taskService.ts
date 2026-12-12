import { api } from '../api/axios';
import type { Paginated } from '../types/api';
import type { Task, TaskPayload } from '../types/task';

interface TaskListResponse extends Paginated<Task> {
  message: string;
}

interface TaskResourceResponse {
  data: Task;
  message: string;
}

export const taskService = {
  async list(page = 1): Promise<TaskListResponse> {
    const { data } = await api.get<TaskListResponse>('/tasks', {
      params: { page },
    });

    return data;
  },

  async get(id: number | string): Promise<Task> {
    const { data } = await api.get<TaskResourceResponse>(`/tasks/${id}`);

    return data.data;
  },

  async create(payload: TaskPayload): Promise<Task> {
    const { data } = await api.post<TaskResourceResponse>('/tasks', payload);

    return data.data;
  },

  async update(id: number | string, payload: TaskPayload): Promise<Task> {
    const { data } = await api.put<TaskResourceResponse>(
      `/tasks/${id}`,
      payload
    );

    return data.data;
  },

  async remove(id: number | string): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },
};
