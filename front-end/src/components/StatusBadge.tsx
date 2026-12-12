import type { TaskStatus } from '../types/task';

const styles: Record<
  TaskStatus,
  { label: string; className: string }
> = {
  pending: {
    label: 'Pendente',
    className: 'bg-slate-100 text-slate-700 ring-slate-200',
  },
  in_progress: {
    label: 'Em andamento',
    className: 'bg-amber-100 text-amber-800 ring-amber-200',
  },
  completed: {
    label: 'Concluída',
    className: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  },
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  const { label, className } = styles[status];

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${className}`}
    >
      {label}
    </span>
  );
}
