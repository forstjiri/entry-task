import {
  draftFromTodo,
  normalizeDraft,
  removeTodo,
  replaceTodo,
  splitTodos,
  todoPath,
} from './todoUtils';

import type {Todo} from '../api/todos';

const todo = (key: string, completed = false, description: string | null = null): Todo => ({
  key,
  title: `Task ${key}`,
  description,
  completed,
  createdAt: '2026-01-01T00:00:00+00:00',
});

test('splitTodos groups by completion and keeps the original order', () => {
  const todos = [
    todo('ZEN00001'),
    todo('ZEN00002', true),
    todo('ZEN00003'),
    todo('ZEN00004', true),
  ];
  const {open, completed} = splitTodos(todos);
  expect(open.map((item) => item.key)).toEqual(['ZEN00001', 'ZEN00003']);
  expect(completed.map((item) => item.key)).toEqual(['ZEN00002', 'ZEN00004']);
});

test('normalizeDraft trims input and turns a blank description into null', () => {
  expect(normalizeDraft({title: '  Buy milk ', description: ' 2 litres\n'})).toEqual({
    title: 'Buy milk',
    description: '2 litres',
  });
  expect(normalizeDraft({title: 'Buy milk', description: '  \n '})).toEqual({
    title: 'Buy milk',
    description: null,
  });
});

test('draftFromTodo maps a missing description to an empty field', () => {
  expect(draftFromTodo(todo('ZEN00001'))).toEqual({title: 'Task ZEN00001', description: ''});
  expect(draftFromTodo(todo('ZEN00001', false, 'Text')).description).toBe('Text');
});

test('replaceTodo and removeTodo only touch the matching key and do not mutate', () => {
  const todos = [todo('ZEN00001'), todo('ZEN00002')];
  const done = {...todos[1], completed: true};
  expect(replaceTodo(todos, done)).toEqual([todos[0], done]);
  expect(removeTodo(todos, 'ZEN00001')).toEqual([todos[1]]);
  expect(todos).toHaveLength(2);
  expect(todos[1].completed).toBe(false);
});

test('todoPath encodes the key', () => {
  expect(todoPath('ZEN00001')).toBe('/app/todos/ZEN00001');
  expect(todoPath('A/B ?', '/edit')).toBe('/app/todos/A%2FB%20%3F/edit');
});
