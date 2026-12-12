import { useEffect, useState, type SubmitEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { parseApiError } from '../api/parseApiError';
import { Field } from '../components/Field';
import {
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../components/ui';
import { taskService } from '../services/taskService';
import type { Task, TaskStatus } from '../types/task';

const statusOptions: { value: TaskStatus; label: string }[] = [
  { value: 'pending', label: 'Pendente' },
  { value: 'in_progress', label: 'Em andamento' },
  { value: 'completed', label: 'Concluída' },
];

export function TaskFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [priority, setPriority] = useState('1');
  const [position, setPosition] = useState('1');
  const [dueDate, setDueDate] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;

    let active = true;

    taskService
      .get(id)
      .then((task: Task) => {
        if (!active) return;

        setTitle(task.title);
        setDescription(task.description ?? '');
        setStatus(task.status);
        setPriority(String(task.priority));
        setPosition(String(task.position));
        setDueDate(task.due_date ? task.due_date.slice(0, 10) : '');
      })
      .catch(() => {
        if (active) setLoadError('Não foi possível carregar a tarefa.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setGeneralError(null);
    setSubmitting(true);

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      status,
      priority: Number(priority),
      position: Number(position),
      due_date: dueDate || null,
    };

    try {
      if (id) {
        await taskService.update(id, payload);
      } else {
        await taskService.create(payload);
      }

      navigate('/tasks', { replace: true });
    } catch (err) {
      const parsed = parseApiError(err, {
        fallbackMessage: 'Não foi possível salvar a tarefa. Tente novamente.',
      });

      setFieldErrors(parsed.fieldErrors);
      setGeneralError(parsed.generalError);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Carregando tarefa...</p>;
  }

  if (loadError) {
    return (
      <div className="rounded-xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
        <p className="text-sm text-red-700">{loadError}</p>
        <Link to="/tasks" className={`${secondaryButtonClass} mt-4`}>
          Voltar para tarefas
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold text-slate-900">
        {isEditing ? 'Editar tarefa' : 'Nova tarefa'}
      </h1>

      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <form onSubmit={handleSubmit} className="space-y-4">
          {generalError && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200"
            >
              {generalError}
            </div>
          )}

          <Field label="Título" htmlFor="title" error={fieldErrors.title?.[0]}>
            <input
              id="title"
              type="text"
              className={inputClass}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
              required
            />
          </Field>

          <Field
            label="Descrição"
            htmlFor="description"
            error={fieldErrors.description?.[0]}
          >
            <textarea
              id="description"
              className={`${inputClass} resize-y`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Status"
              htmlFor="status"
              error={fieldErrors.status?.[0]}
            >
              <select
                id="status"
                className={inputClass}
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                required
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              label="Prioridade"
              htmlFor="priority"
              error={fieldErrors.priority?.[0]}
            >
              <input
                id="priority"
                type="number"
                className={inputClass}
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                min={0}
                step={1}
                required
              />
            </Field>

            <Field
              label="Posição"
              htmlFor="position"
              error={fieldErrors.position?.[0]}
            >
              <input
                id="position"
                type="number"
                className={inputClass}
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                min={1}
                step={1}
                required
              />
            </Field>

            <Field
              label="Vencimento"
              htmlFor="due_date"
              error={fieldErrors.due_date?.[0]}
            >
              <input
                id="due_date"
                type="date"
                className={inputClass}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </Field>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              className={primaryButtonClass}
              disabled={submitting}
            >
              {submitting
                ? 'Salvando...'
                : isEditing
                  ? 'Salvar alterações'
                  : 'Criar tarefa'}
            </button>
            <Link to="/tasks" className={secondaryButtonClass}>
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </>
  );
}
