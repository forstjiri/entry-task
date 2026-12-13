import type {Todo} from '../api/todos';

export type TodoDraft = {title: string; description: string};

/** Splits todos into open and completed ones, keeping the API order within each group. */
export function splitTodos(todos: readonly Todo[]) {
  return {
    open: todos.filter((todo) => !todo.completed),
    completed: todos.filter((todo) => todo.completed),
  };
}

/** Trims form input; an empty description becomes `null`, which clears it on the API. */
export function normalizeDraft(draft: TodoDraft) {
  return {title: draft.title.trim(), description: draft.description.trim() || null};
}

export function draftFromTodo(todo: Todo): TodoDraft {
  return {title: todo.title, description: todo.description ?? ''};
}

export const replaceTodo = (todos: readonly Todo[], next: Todo) =>
  todos.map((todo) => (todo.key === next.key ? next : todo));

export const removeTodo = (todos: readonly Todo[], key: string) =>
  todos.filter((todo) => todo.key !== key);

export const todoPath = (key: string, suffix = '') =>
  `/app/todos/${encodeURIComponent(key)}${suffix}`;
