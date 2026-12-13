import {randomUUID} from 'node:crypto';

import {beforeAll, describe, expect, jest, test} from '@jest/globals';

import {apiClient} from '../../src/api/client';

// Every request goes to the Vite frontend origin and reaches the Symfony backend only through
// Vite's /api proxy, exactly like the browser does. Run against `npm start` or the Compose frontend.
if (!process.env.API_URL || !process.env.FRONTEND_URL) {
  throw new Error('Set API_URL and FRONTEND_URL to the isolated test stack.');
}
const origin = process.env.FRONTEND_URL;
const credentials = () => ({username: `ui-${randomUUID()}`, password: 'a-test-password'});

jest.setTimeout(15000);

function auth(
  path: string,
  {method = 'GET', body}: {method?: 'GET' | 'POST'; body?: unknown} = {},
) {
  return fetch(`${origin}/api/auth/${path}`, {
    method,
    redirect: 'manual',
    headers: method === 'POST' ? {Origin: origin, 'Content-Type': 'application/json'} : undefined,
    body: JSON.stringify(body),
  });
}

test.each([
  ['/', 'text/html'],
  ['/app', 'text/html'],
  ['/app', '*/*'],
  ['/api-check', 'text/html'],
])('Vite serves the SPA at %s with Accept: %s', async (route, accept) => {
  const page = await fetch(`${origin}${route}`, {headers: {Accept: accept}});
  expect(page.status).toBe(200);
  expect(page.headers.get('content-type')).toMatch(/text\/html/);
  expect(await page.text()).toContain('/@vite/client');
});

test('register, restore, logout and login work through the frontend origin', async () => {
  const body = credentials();
  const baseUrl = origin;

  const headers = {Origin: origin, 'Sec-Fetch-Site': 'same-origin'};
  const registration = await apiClient.POST('/api/auth/register', {baseUrl, body, headers});
  expect(registration.response.status).toBe(201);
  const user = registration.data;
  expect(user).toEqual({id: expect.any(String), username: body.username});

  const cookie = registration.response.headers.get('set-cookie')?.split(';')[0];
  expect(cookie).toMatch(/^zentask_session=/);
  const sessionRequest = {baseUrl, headers: {...headers, Cookie: cookie}};
  const restored = await apiClient.GET('/api/auth/me', sessionRequest);
  expect(restored.response.status).toBe(200);
  expect(restored.data).toEqual(user);

  const loggedOut = await apiClient.POST('/api/auth/logout', sessionRequest);
  expect(loggedOut.response.status).toBe(204);
  const expired = await apiClient.GET('/api/auth/me', sessionRequest);
  expect(expired.response.status).toBe(401);
  expect(expired.error).toEqual({error: expect.any(String)});

  const login = await apiClient.POST('/api/auth/login', {baseUrl, body, headers});
  expect(login.response.status).toBe(200);
  expect(login.data).toEqual(user);
  const fresh = login.response.headers.get('set-cookie')?.split(';')[0];
  expect(fresh).toMatch(/^zentask_session=/);
  expect((await apiClient.GET('/api/auth/me', {baseUrl, headers: {Cookie: fresh}})).data).toEqual(
    user,
  );
});

describe('failures reach the frontend origin with their status and {error} body', () => {
  const existing = credentials();

  beforeAll(async () => {
    expect((await auth('register', {method: 'POST', body: existing})).status).toBe(201);
  });

  const cases: Array<{
    name: string;
    method: 'GET' | 'POST';
    path: string;
    body?: unknown;
    status: number;
  }> = [
    {name: 'anonymous /me', method: 'GET', path: 'me', status: 401},
    {
      name: 'invalid registration',
      method: 'POST',
      path: 'register',
      body: {username: ' ', password: 'short'},
      status: 400,
    },
    {name: 'duplicate registration', method: 'POST', path: 'register', body: existing, status: 409},
    {
      name: 'wrong password login',
      method: 'POST',
      path: 'login',
      body: {...existing, password: 'wrong-password'},
      status: 401,
    },
  ];

  test.each(cases)('$name returns $status', async ({method, path, body, status}) => {
    const response = await auth(path, {method, body});
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({error: expect.any(String)});
  });
});

test('logging out without a session is harmless', async () => {
  expect((await auth('logout', {method: 'POST'})).status).toBe(204);
});

test('Vite does not supply a missing Origin for API writes', async () => {
  const response = await fetch(`${origin}/api/auth/logout`, {method: 'POST'});
  expect(response.status).toBe(403);
  expect(await response.json()).toEqual({error: expect.any(String)});
});
