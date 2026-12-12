import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { parseApiError } from "../api/parseApiError";
import { AuthLayout } from "../components/AuthLayout";
import { Field } from "../components/Field";
import { inputClass, primaryButtonClass } from "../components/ui";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setGeneralError(null);
    setSubmitting(true);

    try {
      await login({ email, password });

      navigate("/tasks", { replace: true });
    } catch (err) {
      const parsed = parseApiError(err, {
        unauthorizedMessage: "E-mail ou senha inválidos.",
        fallbackMessage: "Não foi possível autenticar. Tente novamente.",
      });

      setFieldErrors(parsed.fieldErrors);
      setGeneralError(parsed.generalError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Entrar">
      <form onSubmit={handleSubmit} className="space-y-4">
        {generalError && (
          <div
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200"
          >
            {generalError}
          </div>
        )}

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
            autoComplete="current-password"
            className={inputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Field>

        <button
          type="submit"
          className={`${primaryButtonClass} w-full`}
          disabled={submitting}
        >
          {submitting ? "Entrando..." : "Entrar"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        Não tem conta?{" "}
        <Link
          to="/register"
          className="font-semibold text-blue-600 hover:underline"
        >
          Criar conta
        </Link>
      </p>
    </AuthLayout>
  );
}
