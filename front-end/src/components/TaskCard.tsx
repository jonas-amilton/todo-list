import { Link } from 'react-router-dom';
import { StatusBadge } from './StatusBadge';
import type { Task } from '../types/task';

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('pt-BR');
}

export function TaskCard({
  task,
  onDelete,
  deleting = false,
}: {
  task: Task;
  onDelete?: (task: Task) => void;
  deleting?: boolean;
}) {
  return (
    <article className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="font-semibold text-slate-900">{task.title}</h2>
        <StatusBadge status={task.status} />
      </div>

      {task.description && (
        <p className="mt-2 text-sm text-slate-600">{task.description}</p>
      )}

      <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-500">
        <div>
          <dt className="inline">Prioridade: </dt>
          <dd className="inline font-medium text-slate-700">
            {task.priority}
          </dd>
        </div>
        <div>
          <dt className="inline">Posição: </dt>
          <dd className="inline font-medium text-slate-700">{task.position}</dd>
        </div>
        {task.due_date && (
          <div>
            <dt className="inline">Vencimento: </dt>
            <dd className="inline font-medium text-slate-700">
              {formatDate(task.due_date)}
            </dd>
          </div>
        )}
      </dl>

      <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3">
        <Link
          to={`/tasks/${task.id}/edit`}
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          Editar
        </Link>

        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(task)}
            disabled={deleting}
            className="text-sm font-medium text-red-600 hover:underline disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting ? 'Excluindo...' : 'Excluir'}
          </button>
        )}
      </div>
    </article>
  );
}
