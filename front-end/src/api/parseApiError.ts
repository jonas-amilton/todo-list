import axios from 'axios';
import type { ValidationErrorResponse } from '../types/auth';

export interface ParsedApiError {
  fieldErrors: Record<string, string[]>;
  generalError: string | null;
}

export function parseApiError(
  err: unknown,
  options?: { unauthorizedMessage?: string; fallbackMessage?: string }
): ParsedApiError {
  if (!axios.isAxiosError<ValidationErrorResponse>(err)) {
    return {
      fieldErrors: {},
      generalError: 'Erro inesperado de conexão com o servidor.',
    };
  }

  const status = err.response?.status;
  const errors = err.response?.data?.errors;
  const message = err.response?.data?.message;

  switch (status) {
    case 422:
      return errors
        ? { fieldErrors: errors, generalError: null }
        : {
            fieldErrors: {},
            generalError: message || 'Dados inválidos.',
          };

    case 401:
      return {
        fieldErrors: {},
        generalError:
          options?.unauthorizedMessage || message || 'E-mail ou senha inválidos.',
      };

    default:
      return {
        fieldErrors: {},
        generalError:
          options?.fallbackMessage || 'Não foi possível concluir a operação.',
      };
  }
}