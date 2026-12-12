import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { parseApiError } from "../api/parseApiError";
import { AuthLayout } from "../components/AuthLayout";
import { Field } from "../components/Field";
import { inputClass, primaryButtonClass } from "../components/ui";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setGeneralError(null);

    if (password !== passwordConfirmation) {
      setGeneralError("As senhas não coincidem.");
      return;
    }

    setSubmitting(true);

    try {
      await register({
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });

      navigate("/tasks", { replace: true });
    } catch (err) {
      const parsed = parseApiError(err, {
        fallbackMessage: "Não foi possível criar a conta. Tente novamente.",
      });

      setFieldErrors(parsed.fieldErrors);
      setGeneralError(parsed.generalError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Criar conta">
      <form onSubmit={handleSubmit} className="space-y-4">
        {generalError && (
          <div
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200"
          >
            {generalError}
          </div>
        )}

        <Field label="Nome" htmlFor="name" error={fieldErrors.name?.[0]}>
          <input
            id="name"
            type="text"
            autoComplete="name"
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={255}
            required
          />
        </Field>

        <Field label="E-mail" htmlFor="email" error={fieldErrors.email?.[0]}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className={inputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>

        <Field
          label="Senha"
          htmlFor="password"
          error={fieldErrors.password?.[0]}
        >
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            className={inputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />
        </Field>

        <Field
          label="Confirmar senha"
          htmlFor="password_confirmation"
          error={fieldErrors.password_confirmation?.[0]}
        >
          <input
            id="password_confirmation"
            type="password"
            autoComplete="new-password"
            className={inputClass}
            value={passwordConfirmation}
            onChange={(e) => setPasswordConfirmation(e.target.value)}
            minLength={8}
            required
          />
        </Field>

        <button
          type="submit"
          className={`${primaryButtonClass} w-full`}
          disabled={submitting}
        >
          {submitting ? "Criando..." : "Criar conta"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        Já tem conta?{" "}
        <Link
          to="/login"
          className="font-semibold text-blue-600 hover:underline"
        >
          Entrar
        </Link>
      </p>
    </AuthLayout>
  );
}
