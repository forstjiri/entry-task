import {apiClient, ApiError, requireSuccess} from './client';

import type {components, paths} from './schema';

export type Todo = components['schemas']['TodoResponse'];
export type NewTodo = components['schemas']['CreateTodoRequest'];
export type TodoChanges =
  paths['/api/todos/{key}']['patch']['requestBody']['content']['application/json'];

function isTodo(value: unknown): value is Todo {
  const todo = value as Partial<Todo> | null | undefined;
  return (
    typeof todo?.key === 'string' &&
    typeof todo.title === 'string' &&
    typeof todo.completed === 'boolean' &&
    (todo.description === null || typeof todo.description === 'string')
  );
}

function readTodo({
  response,
  data,
  error,
}: {
  response: Response;
  data?: Todo;
  error?: unknown;
}): Todo {
  requireSuccess(response, error);
  if (!isTodo(data)) {
    throw new ApiError('Invalid response', response.status);
  }
  return data;
}

export const todosApi = {
  async list(signal?: AbortSignal) {
    const {response, data, error} = await apiClient.GET('/api/todos', {signal});
    requireSuccess(response, error);
    if (!Array.isArray(data) || !data.every(isTodo)) {
      throw new ApiError('Invalid response', response.status);
    }
    return data;
  },
  async get(key: string, signal?: AbortSignal) {
    return readTodo(await apiClient.GET('/api/todos/{key}', {params: {path: {key}}, signal}));
  },
  async create(body: NewTodo) {
    return readTodo(await apiClient.POST('/api/todos', {body}));
  },
  async update(key: string, body: TodoChanges) {
    return readTodo(await apiClient.PATCH('/api/todos/{key}', {params: {path: {key}}, body}));
  },
  async remove(key: string) {
    const {response, error} = await apiClient.DELETE('/api/todos/{key}', {
      params: {path: {key}},
    });
    requireSuccess(response, error);
  },
};
