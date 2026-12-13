import {randomUUID} from 'node:crypto';

import {expect, jest, test} from '@jest/globals';

if (!process.env.API_URL || !process.env.FRONTEND_URL) {
  throw new Error('Set API_URL and FRONTEND_URL to the isolated test stack.');
}
const api = `${process.env.API_URL}/api`;
const credentials = () => ({username: `test-${randomUUID()}`, password: 'a-test-password'});

jest.setTimeout(15000);

function get(path: string, cookie?: string) {
  return fetch(`${api}${path}`, {headers: cookie ? {Cookie: cookie} : {}});
}

function post(path: string, body?: unknown, headers: Record<string, string> = {}) {
  return fetch(`${api}/auth/${path}`, {
    method: 'POST',
    headers: {Origin: new URL(api).origin, 'Content-Type': 'application/json', ...headers},
    body: JSON.stringify(body),
    redirect: 'manual',
  });
}

function readAndCheckSessionCookie(response: Response): string {
  const header = response.headers.get('set-cookie');
  if (!header) {
    throw new Error('Expected a Set-Cookie header');
  }
  expect(header).toMatch(/^zentask_session=[^;]+;/);
  expect(header).toMatch(/;\s*HttpOnly\b/i);
  expect(header).toMatch(/;\s*SameSite=Lax\b/i);
  return header.split(';')[0];
}

test('health and docs are public; the current user requires a session', async () => {
  const health = await get('/health');
  expect(health.status).toBe(200);
  expect(await health.json()).toEqual({status: 'ok'});
  const docs = await get('/doc.json');
  expect(docs.status).toBe(200);
  expect((await docs.json()).paths).toMatchObject({
    '/api/auth/register': {post: {}},
    '/api/auth/login': {post: {}},
    '/api/auth/me': {get: {}},
    '/api/auth/logout': {post: {}},
  });
  expect((await get('/doc')).status).toBe(200);

  const anonymous = await get('/auth/me');
  expect(anonymous.status).toBe(401);
  expect(await anonymous.json()).toEqual({error: 'Authentication required.'});
});

test('registration starts a session, logout ends it, and login issues a new cookie', async () => {
  const account = credentials();
  const registration = await post('register', account);
  expect(registration.status).toBe(201);
  expect(registration.headers.has('x-debug-token')).toBe(false);
  const user = await registration.json();
  expect(user).toEqual({id: expect.any(String), username: account.username});

  const cookie = readAndCheckSessionCookie(registration);
  expect(await (await get('/auth/me', cookie)).json()).toEqual(user);
  const logout = await post('logout', undefined, {Cookie: cookie});
  expect(logout.status).toBe(204);
  expect(logout.headers.get('set-cookie')).toMatch(/zentask_session=.*max-age=0/i);
  expect((await get('/auth/me', cookie)).status).toBe(401);

  const login = await post('login', account, {'Content-Type': 'application/ld+json'});
  expect(login.status).toBe(200);
  expect(login.headers.has('x-debug-token')).toBe(false);
  const newCookie = readAndCheckSessionCookie(login);
  expect(newCookie).not.toBe(cookie);
  expect(await (await get('/auth/me', newCookie)).json()).toEqual(user);
});

test('rejected writes cannot register, sign in or end a session', async () => {
  const account = credentials();
  const foreign = {Origin: 'https://other.example'};
  const rejected = await post('register', account, foreign);
  expect(rejected.status).toBe(403);
  expect(await rejected.json()).toEqual({error: expect.any(String)});

  const registration = await post('register', account);
  expect(registration.status).toBe(201);
  const cookie = readAndCheckSessionCookie(registration);
  const login = await post('login', account, foreign);
  expect(login.status).toBe(403);
  expect(login.headers.has('set-cookie')).toBe(false);

  const logout = await post('logout', undefined, {Cookie: cookie, 'Sec-Fetch-Site': 'same-site'});
  expect(logout.status).toBe(403);
  expect((await get('/auth/me', cookie)).status).toBe(200);
});

test('only one registration succeeds for the same username', async () => {
  const account = credentials();
  const results = await Promise.all([post('register', account), post('register', account)]);
  expect(results.map(({status}) => status).sort()).toEqual([201, 409]);
});

test('rejects invalid registration and login requests', async () => {
  const invalid = await post('register', {username: ' ', password: 'short'});
  expect(invalid.status).toBe(400);
  expect(await invalid.json()).toEqual({error: expect.any(String)});

  const account = credentials();
  expect((await post('register', account)).status).toBe(201);
  expect((await post('login', {...account, password: 'wrong-password'})).status).toBe(401);
  const unsupported = await post('login', account, {'Content-Type': 'text/plain'});
  expect(unsupported.status).toBe(415);
  expect(unsupported.headers.has('set-cookie')).toBe(false);
  expect(unsupported.headers.has('x-debug-token')).toBe(false);
});
