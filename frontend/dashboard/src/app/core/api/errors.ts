import { HttpErrorResponse } from '@angular/common/http';

/**
 * Reads the API's error body. The API answers with ProblemDetails for conflicts
 * and a validation problem for bad input, so the reason it refused is in
 * `detail` or in the `errors` map. Falling back to the status keeps the message
 * honest when there is no body at all.
 */
export function apiErrorMessage(error: unknown, fallback: string): string {
  const response = error as HttpErrorResponse;
  const body = response?.error;

  if (response?.status === 0) {
    return 'The API is not answering. Check that the backend is running and that apiBaseUrl points at it.';
  }

  const detail = typeof body?.detail === 'string' ? body.detail : null;
  if (detail) {
    return detail;
  }

  const validation = body?.errors;
  if (validation && typeof validation === 'object') {
    const messages = Object.values(validation as Record<string, unknown>)
      .flat()
      .filter((value): value is string => typeof value === 'string');
    if (messages.length) {
      return messages.join(' ');
    }
  }

  if (typeof body === 'string' && body.trim()) {
    return body;
  }

  if (response?.status === 403) {
    return 'This account is not allowed to do that. The API needs an admin role.';
  }

  return `${fallback} (HTTP ${response?.status ?? 'unknown'}).`;
}
