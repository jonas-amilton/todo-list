import { useCallback, useEffect, useState } from 'react';
import { taskService } from '../services/taskService';
import type { PaginationMeta } from '../types/api';
import type { Task } from '../types/task';

interface TasksState {
  page: number;
  reloadKey: number;
  tasks: Task[];
  meta: PaginationMeta | null;
  status: 'loading' | 'success' | 'error';
}

const initialState: TasksState = {
  page: 0,
  reloadKey: 0,
  tasks: [],
  meta: null,
  status: 'loading',
};

export function useTasks(page: number) {
  const [state, setState] = useState<TasksState>(initialState);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    taskService
      .list(page)
      .then((response) => {
        if (!active) return;

        setState({
          page,
          reloadKey,
          tasks: response.data,
          meta: response.meta,
          status: 'success',
        });
      })
      .catch(() => {
        if (!active) return;

        setState({
          page,
          reloadKey,
          tasks: [],
          meta: null,
          status: 'error',
        });
      });

    return () => {
      active = false;
    };
  }, [page, reloadKey]);

  const reload = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  const isCurrentRequest =
    state.page === page &&
    state.reloadKey === reloadKey &&
    state.status !== 'loading';

  return {
    tasks: isCurrentRequest ? state.tasks : [],
    meta: isCurrentRequest ? state.meta : null,
    loading: !isCurrentRequest,
    error:
      isCurrentRequest && state.status === 'error'
        ? 'Não foi possível carregar as tarefas.'
        : null,
    reload,
  };
}
