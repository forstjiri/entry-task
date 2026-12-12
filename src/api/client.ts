import createClient from 'openapi-fetch';

import {type paths} from './schema';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const apiClient = createClient<paths>({
  credentials: 'same-origin',
  headers: {Accept: 'application/json'},
});

apiClient.use({
  onError: () => new ApiError('Network error', null),
});

export function requireSuccess(response: Response, error: unknown) {
  if (response.ok) {
    return;
  }
  const body = error as {error?: unknown} | null | undefined;
  throw new ApiError(typeof body?.error === 'string' ? body.error : '', response.status);
}
