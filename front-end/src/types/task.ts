export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: number;
  position: number;
  due_date: string | null;
  completed_at: string | null;
  created_at: string;
}

export interface TaskPayload {
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: number;
  position: number;
  due_date: string | null;
}
