import {useCallback, useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';

import {ApiError} from '../api/client';
import {type Todo, todosApi} from '../api/todos';
import {useAuth} from '../auth/AuthProvider';

/** Turns a failed request into user-facing text; a 401 also ends the local session. */
export function useFailureMessage() {
  const {t} = useTranslation();
  const {expireSession} = useAuth();
  return useCallback(
    (cause: unknown) => {
      if (!(cause instanceof ApiError) || cause.status === null) {
        return t('todos.errors.network');
      }
      if (cause.status === 401) {
        expireSession();
        return t('todos.errors.session');
      }
      if (cause.status === 404) {
        return t('todos.errors.notFound');
      }
      return cause.status === 400 && cause.message ? cause.message : t('todos.errors.server');
    },
    [t, expireSession],
  );
}

type Failure = {status: 'error'; message: string};

export type ListLoad = {status: 'loading'} | Failure | {status: 'ready'; todos: readonly Todo[]};

type Settled<T> = {attempt: number; load: T};

const todoChanges = new EventTarget();

export function invalidateTodos(key?: string) {
  todoChanges.dispatchEvent(new CustomEvent('change', {detail: key}));
}

export function useTodoList() {
  const failureMessage = useFailureMessage();
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<Exclude<ListLoad, {status: 'loading'}>> | null>(
    null,
  );

  useEffect(() => {
    const controller = new AbortController();
    const invalidate = () => {
      controller.abort();
      setAttempt((current) => current + 1);
    };
    todoChanges.addEventListener('change', invalidate);
    void todosApi
      .list(controller.signal)
      .then(
        (todos) => ({status: 'ready', todos}) as const,
        (cause: unknown) => ({status: 'error', message: failureMessage(cause)}) as const,
      )
      .then((load) => {
        if (!controller.signal.aborted) {
          setSettled({attempt, load});
        }
      });
    return () => {
      todoChanges.removeEventListener('change', invalidate);
      controller.abort();
    };
  }, [attempt, failureMessage]);

  const load: ListLoad = settled?.attempt === attempt ? settled.load : {status: 'loading'};
  const retry = () => setAttempt((current) => current + 1);
  return {load, retry};
}

export type DetailLoad =
  | {status: 'loading'}
  | {status: 'notFound'}
  | Failure
  | {status: 'ready'; todo: Todo};

export function useTodo(key: string, {refreshOnMutation = false} = {}) {
  const failureMessage = useFailureMessage();
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<
    (Settled<Exclude<DetailLoad, {status: 'loading'}>> & {key: string}) | null
  >(null);

  useEffect(() => {
    const controller = new AbortController();
    const invalidate = (event: Event) => {
      if (refreshOnMutation && (event as CustomEvent<string | undefined>).detail === key) {
        controller.abort();
        setAttempt((current) => current + 1);
      }
    };
    todoChanges.addEventListener('change', invalidate);
    void todosApi
      .get(key, controller.signal)
      .then(
        (todo) => ({status: 'ready', todo}) as const,
        (cause: unknown) =>
          cause instanceof ApiError && cause.status === 404
            ? ({status: 'notFound'} as const)
            : ({status: 'error', message: failureMessage(cause)} as const),
      )
      .then((load) => {
        if (!controller.signal.aborted) {
          setSettled({key, attempt, load});
        }
      });
    return () => {
      todoChanges.removeEventListener('change', invalidate);
      controller.abort();
    };
  }, [key, attempt, failureMessage, refreshOnMutation]);

  const load: DetailLoad =
    settled?.key === key && (settled.attempt === attempt || settled.load.status === 'ready')
      ? settled.load
      : {status: 'loading'};
  const retry = () => setAttempt((current) => current + 1);
  return {load, retry, refreshing: load.status === 'ready' && settled?.attempt !== attempt};
}
