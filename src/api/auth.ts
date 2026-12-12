import {apiClient, ApiError, requireSuccess} from './client';
import {type components} from './schema';

export type User = components['schemas']['UserResponse'];
export type Credentials = components['schemas']['CredentialsRequest'];

function readUser({
  response,
  data,
  error,
}: {
  response: Response;
  data?: User;
  error?: unknown;
}): User {
  requireSuccess(response, error);
  if (typeof data?.id !== 'string' || typeof data?.username !== 'string') {
    throw new ApiError('Invalid response', response.status);
  }
  return data;
}

export const authApi = {
  async register(body: Credentials) {
    return readUser(await apiClient.POST('/api/auth/register', {body}));
  },
  async login(body: Credentials) {
    return readUser(await apiClient.POST('/api/auth/login', {body}));
  },
  async me() {
    return readUser(await apiClient.GET('/api/auth/me'));
  },
  async logout() {
    const {response, error} = await apiClient.POST('/api/auth/logout');
    requireSuccess(response, error);
  },
};
