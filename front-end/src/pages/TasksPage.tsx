import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { TaskCard } from '../components/TaskCard';
import { primaryButtonClass, secondaryButtonClass } from '../components/ui';
import { useTasks } from '../hooks/useTasks';
import { taskService } from '../services/taskService';
import type { Task } from '../types/task';

const panelClass =
  'rounded-xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200';

export function TasksPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedPage = Number(searchParams.get('page') ?? '1');
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const { tasks, meta, loading, error, reload } = useTasks(page);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const goToPage = (nextPage: number) => {
    setSearchParams(nextPage === 1 ? {} : { page: String(nextPage) });
  };

  const handleDelete = async (task: Task) => {
    if (!window.confirm(`Excluir a tarefa "${task.title}"?`)) return;

    setDeletingId(task.id);
    setActionError(null);

    try {
      await taskService.remove(task.id);

      if (tasks.length === 1 && page > 1) {
        goToPage(page - 1);
      } else {
        reload();
      }
    } catch {
      setActionError('Não foi possível excluir a tarefa.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Tarefas</h1>
          {meta && (
            <p className="mt-1 text-sm text-slate-500">
              {meta.total} {meta.total === 1 ? 'tarefa' : 'tarefas'}
            </p>
          )}
        </div>
        <Link to="/tasks/new" className={primaryButtonClass}>
          Nova tarefa
        </Link>
      </div>

      {actionError && (
        <div
          role="alert"
          className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200"
        >
          {actionError}
        </div>
      )}

      {loading && <p className="text-sm text-slate-500">Carregando tarefas...</p>}

      {!loading && error && (
        <div className={panelClass}>
          <p className="text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={reload}
            className={`${secondaryButtonClass} mt-4`}
          >
            Tentar novamente
          </button>
        </div>
      )}

      {!loading && !error && tasks.length === 0 && (
        <div className={panelClass}>
          <p className="text-slate-600">Nenhuma tarefa ainda.</p>
          <Link to="/tasks/new" className={`${primaryButtonClass} mt-4`}>
            Criar primeira tarefa
          </Link>
        </div>
      )}

      {!loading && !error && tasks.length > 0 && (
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onDelete={handleDelete}
              deleting={deletingId === task.id}
            />
          ))}
        </div>
      )}

      {!loading && !error && meta && meta.last_page > 1 && (
        <nav
          className="mt-6 flex items-center justify-between gap-3"
          aria-label="Paginação"
        >
          <button
            type="button"
            className={secondaryButtonClass}
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1}
          >
            Anterior
          </button>

          <span className="text-sm text-slate-600">
            Página {meta.current_page} de {meta.last_page}
          </span>

          <button
            type="button"
            className={secondaryButtonClass}
            onClick={() => goToPage(page + 1)}
            disabled={page >= meta.last_page}
          >
            Próxima
          </button>
        </nav>
      )}
    </>
  );
}
