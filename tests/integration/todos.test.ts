import {randomUUID} from 'node:crypto';

import {expect, jest, test} from '@jest/globals';

const api = `${process.env.API_URL}/api`;

jest.setTimeout(15000);

function request(path: string, method: string, cookie?: string, body?: unknown) {
  if (!process.env.API_URL || !process.env.FRONTEND_URL) {
    throw new Error('Set API_URL and FRONTEND_URL to the isolated test stack.');
  }
  const headers = new Headers();
  if (method !== 'GET') {
    headers.set('Origin', new URL(api).origin);
  }
  if (cookie) {
    headers.set('Cookie', cookie);
  }
  if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(`${api}${path}`, {method, headers, body: JSON.stringify(body)});
}

async function createSessionCookie(
  action: 'register' | 'login',
  account: {username: string; password: string},
) {
  const response = await request(`/auth/${action}`, 'POST', undefined, account);
  expect(response.status).toBe(action === 'register' ? 201 : 200);
  const cookie = response.headers.get('set-cookie')?.split(';')[0];
  if (!cookie?.startsWith('zentask_session=')) {
    throw new Error('Expected a session cookie');
  }
  return cookie;
}

async function createTodoOwner() {
  const account = {username: `todo-${randomUUID()}`, password: 'a-test-password'};
  return {account, cookie: await createSessionCookie('register', account)};
}

async function createTodo(cookie: string, title: string) {
  const response = await request('/todos', 'POST', cookie, {title, description: 'Original'});
  expect(response.status).toBe(201);
  return (await response.json()) as {key: string; title: string};
}

async function listTodos(cookie: string) {
  const response = await request('/todos', 'GET', cookie);
  expect(response.status).toBe(200);
  return response.json();
}

async function expectApiError(response: Response, status: number) {
  expect(response.status).toBe(status);
  expect(await response.json()).toEqual({error: expect.any(String)});
}

function parseTodoKey(key: string) {
  const match = /^([a-z]+)(\d+)$/i.exec(key);
  if (!match) {
    throw new Error(`Invalid task key: ${key}`);
  }
  return {prefix: match[1], digits: match[2].length, number: Number(match[2])};
}

test('lists only the owner’s tasks and hides foreign tasks from GET, PATCH and DELETE', async () => {
  const first = await createTodoOwner();
  const second = await createTodoOwner();
  const shared = await createTodo(first.cookie, 'First owner');
  const foreign = await createTodo(first.cookie, 'First owner only');

  expect(await listTodos(second.cookie)).toEqual([]);
  const own = await createTodo(second.cookie, 'Second owner');
  expect(own.key).toBe(shared.key);
  expect(parseTodoKey(own.key).number).toBe(1);
  expect(await listTodos(second.cookie)).toEqual([expect.objectContaining(own)]);

  const path = `/todos/${foreign.key}`;
  await expectApiError(await request(path, 'GET', second.cookie), 404);
  await expectApiError(await request(path, 'PATCH', second.cookie, {title: 'Foreign edit'}), 404);
  await expectApiError(await request(path, 'DELETE', second.cookie), 404);
  expect(await listTodos(first.cookie)).toHaveLength(2);
  expect(await listTodos(first.cookie)).toEqual(
    expect.arrayContaining([expect.objectContaining(shared), expect.objectContaining(foreign)]),
  );
});

test('cross-origin writes leave tasks unchanged, including on encoded API paths', async () => {
  const {cookie} = await createTodoOwner();
  const task = await createTodo(cookie, 'Protected');
  const headers = {
    Cookie: cookie,
    Origin: 'https://other.example',
    'Content-Type': 'application/json',
  };
  const body = JSON.stringify({title: 'Rejected'});
  const path = `${api}/todos/${task.key}`;
  await expectApiError(await fetch(`${api}/todos`, {method: 'POST', headers, body}), 403);
  await expectApiError(await fetch(path, {method: 'PATCH', headers, body}), 403);
  const encoded = new URL(`/%61pi/todos/${task.key}`, api);
  await expectApiError(await fetch(encoded, {method: 'DELETE', headers}), 403);
  expect(await listTodos(cookie)).toEqual([expect.objectContaining(task)]);
});

test('rejects invalid create and patch payloads without changing the task', async () => {
  const {cookie} = await createTodoOwner();
  for (const body of [{}, {title: '   '}, {title: 42}, {title: 'Task', description: false}]) {
    await expectApiError(await request('/todos', 'POST', cookie, body), 400);
  }
  expect(await listTodos(cookie)).toEqual([]);
  const task = await createTodo(cookie, 'Original title');
  const path = `/todos/${task.key}`;
  for (const body of [{}, {title: null}, {description: false}, {completed: 'true'}, {extra: 1}]) {
    await expectApiError(await request(path, 'PATCH', cookie, body), 400);
  }
  expect(await listTodos(cookie)).toEqual([
    expect.objectContaining({...task, completed: false, description: 'Original'}),
  ]);
});

test('patch preserves omitted fields, clears an explicit null and can reopen a task', async () => {
  const {cookie} = await createTodoOwner();
  const task = await createTodo(cookie, 'Task');
  const path = `/todos/${task.key}`;
  const completed = await request(path, 'PATCH', cookie, {completed: true});
  expect(completed.status).toBe(200);
  expect(await completed.json()).toMatchObject({...task, description: 'Original', completed: true});
  const cleared = await request(path, 'PATCH', cookie, {description: null, completed: false});
  expect(cleared.status).toBe(200);
  expect(await cleared.json()).toMatchObject({...task, description: null, completed: false});
});

test('deleted tasks disappear from all endpoints and their keys are never reused', async () => {
  const {cookie} = await createTodoOwner();
  const task = await createTodo(cookie, 'Delete me');
  const path = `/todos/${task.key}`;
  expect((await request(path, 'DELETE', cookie)).status).toBe(204);
  expect(await listTodos(cookie)).toEqual([]);
  await expectApiError(await request(path, 'GET', cookie), 404);
  await expectApiError(await request(path, 'PATCH', cookie, {completed: true}), 404);
  await expectApiError(await request(path, 'DELETE', cookie), 404);
  const next = await createTodo(cookie, 'Next task');
  expect(parseTodoKey(next.key)).toEqual({...parseTodoKey(task.key), number: 2});
});

test('simultaneous creates for one owner allocate a gapless sequence', async () => {
  const {account, cookie} = await createTodoOwner();
  // Separate sessions let workers contend on the owner row instead of a PHP session-file lock.
  const cookies = [cookie];
  for (let count = 0; count < 3; count++) {
    cookies.push(await createSessionCookie('login', account));
  }
  expect(new Set(cookies).size).toBe(cookies.length);
  const tasks = await Promise.all(
    cookies.map((sessionCookie, i) => createTodo(sessionCookie, `Task ${i}`)),
  );
  const keys = tasks.map(({key}) => key).sort();
  const {prefix, digits} = parseTodoKey(keys[0]);
  expect(keys).toEqual(cookies.map((_, i) => prefix + String(i + 1).padStart(digits, '0')));
  const persisted = await listTodos(cookie);
  expect(persisted.map(({key}: {key: string}) => key).sort()).toEqual(keys);
});
