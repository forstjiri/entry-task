import {fireEvent, render, screen} from '@testing-library/react';
import {HelmetProvider} from 'react-helmet-async';
import {MemoryRouter} from 'react-router';

import {authApi} from './api/auth';
import {ApiError} from './api/client';
import {todosApi} from './api/todos';
import App from './App';
import {AuthProvider} from './auth/AuthProvider';

import './i18n/i18n';

jest.mock('./assets/empty-todos.svg', () => 'empty-todos.svg');
jest.mock('./assets/icons/icon-hide.svg', () => 'hide.svg');
jest.mock('./assets/icons/icon-show.svg', () => 'show.svg');
jest.mock('./assets/zentask-logo.svg', () => 'zentask-logo.svg');

const anonymous = new ApiError('', 401);
const alice = {id: '1', username: 'alice'};

function renderApp(path = '/') {
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    </HelmetProvider>,
  );
}

function fill(username: string, password: string) {
  fireEvent.change(screen.getByRole('textbox', {name: /Username/}), {target: {value: username}});
  fireEvent.change(screen.getByLabelText(/Password/), {target: {value: password}});
}

beforeEach(() => {
  jest.spyOn(authApi, 'me').mockRejectedValue(anonymous);
  jest.spyOn(todosApi, 'list').mockResolvedValue([]);
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('switches between login and registration without carrying credentials over', async () => {
  renderApp();

  expect(await screen.findByRole('button', {name: 'Log in'})).toBeEnabled();
  fill('test-user', 'test-password');
  expect(screen.getByLabelText(/Password/)).toHaveAttribute('type', 'password');
  fireEvent.click(screen.getByRole('button', {name: 'Show password'}));
  expect(screen.getByLabelText(/Password/)).toHaveAttribute('type', 'text');

  fireEvent.click(screen.getByRole('link', {name: 'Register'}));
  expect(await screen.findByRole('button', {name: 'Register'})).toBeEnabled();
  expect(screen.getByRole('textbox', {name: /Username/})).toHaveValue('');
  expect(screen.getByLabelText(/Password/)).toHaveValue('');

  fireEvent.click(screen.getByRole('link', {name: 'Log in'}));
  expect(await screen.findByRole('button', {name: 'Log in'})).toBeVisible();
});

test.each([
  {path: '/app', session: null, heading: /good to have you back/},
  {path: '/login', session: alice, heading: 'Hello alice!'},
])('$path shows $heading', async ({path, session, heading}) => {
  if (session) {
    jest.spyOn(authApi, 'me').mockResolvedValue(session);
  }
  renderApp(path);
  expect(await screen.findByRole('heading', {name: heading})).toBeVisible();
});

test('registration signs in immediately and prevents duplicate submissions while pending', async () => {
  let finish: (user: typeof alice) => void = () => {};
  const pending = new Promise<typeof alice>((resolve) => (finish = resolve));
  const register = jest.spyOn(authApi, 'register').mockReturnValue(pending);
  renderApp('/register');
  const button = await screen.findByRole('button', {name: 'Register'});
  fill('alice', 'password-1');
  const form = button.closest('form')!;
  fireEvent.submit(form);
  fireEvent.submit(form);

  expect(button).toBeDisabled();
  expect(register).toHaveBeenCalledTimes(1);
  finish(alice);
  expect(await screen.findByRole('heading', {name: 'Hello alice!'})).toBeVisible();
});

test.each([
  [new ApiError('', 401), 'Invalid username or password.'],
  [new ApiError('Network error', null), 'Could not reach the server'],
] as const)('shows login feedback: %s', async (error, message) => {
  jest.spyOn(authApi, 'login').mockRejectedValue(error);
  renderApp('/login');
  const button = await screen.findByRole('button', {name: 'Log in'});
  fill('alice', 'password-1');
  fireEvent.submit(button.closest('form')!);
  expect(await screen.findByRole('alert')).toHaveTextContent(message);
});

test('a failing session check shows an error without redirecting to login', async () => {
  jest.spyOn(authApi, 'me').mockRejectedValue(new ApiError('', 500));
  renderApp('/app');
  expect(await screen.findByRole('alert')).toHaveTextContent('could not check your session');
  expect(screen.queryByRole('button', {name: 'Log in'})).not.toBeInTheDocument();
});

test('logout returns to login', async () => {
  jest.spyOn(authApi, 'me').mockResolvedValue(alice);
  jest.spyOn(authApi, 'logout').mockResolvedValue(undefined);
  renderApp('/app');
  const userMenu = await screen.findByRole('button', {name: 'User menu for alice'});
  expect(screen.getByRole('link', {name: 'Zentask'})).toHaveAttribute('href', '/app');
  const menu = document.getElementById(userMenu.getAttribute('aria-controls')!)!;
  Object.defineProperty(menu, 'hidePopover', {value: jest.fn()});
  fireEvent.click(userMenu);
  fireEvent.click(screen.getByRole('button', {name: 'Log out'}));
  expect(await screen.findByRole('heading', {name: /good to have you back/})).toBeVisible();
});

test('creates a task and shows it in the list', async () => {
  const task = {
    key: 'ZEN00001',
    title: 'Review notes',
    description: null,
    completed: false,
    createdAt: '2026-01-01T00:00:00Z',
  };
  jest.spyOn(authApi, 'me').mockResolvedValue(alice);
  jest.spyOn(todosApi, 'list').mockResolvedValueOnce([]).mockResolvedValue([task]);
  const createTodo = jest.spyOn(todosApi, 'create').mockResolvedValue(task);
  renderApp('/app');

  expect(await screen.findByTestId('empty-list')).toBeVisible();
  fireEvent.click(screen.getByRole('button', {name: /Add task/}));
  const title = await screen.findByRole('textbox', {name: /Task name/});
  const create = screen.getByRole('button', {name: /Create task/});
  expect(create).toBeDisabled();
  fireEvent.change(title, {target: {value: '   '}});
  expect(create).toBeDisabled();
  fireEvent.submit(create.closest('form')!);
  expect(createTodo).not.toHaveBeenCalled();

  fireEvent.change(title, {target: {value: task.title}});
  expect(create).toBeEnabled();
  fireEvent.click(create);

  expect(await screen.findByText(task.title)).toBeVisible();
  expect(screen.getByRole('heading', {name: 'Hello alice!'})).toBeVisible();
  expect(createTodo).toHaveBeenCalledWith({title: task.title, description: null});
});

test('only saves changed task fields and discards edits without leaving the form', async () => {
  const task = {
    key: 'ZEN00001',
    title: 'Review notes',
    description: 'Check the release checklist',
    completed: false,
    createdAt: '2026-01-01T00:00:00Z',
  };
  const updated = {...task, description: null};
  jest.spyOn(authApi, 'me').mockResolvedValue(alice);
  jest.spyOn(todosApi, 'get').mockResolvedValue(task);
  jest.spyOn(todosApi, 'list').mockResolvedValue([updated]);
  const updateTodo = jest.spyOn(todosApi, 'update').mockResolvedValue(updated);
  renderApp(`/app/todos/${task.key}`);

  fireEvent.click(await screen.findByRole('button', {name: /Edit/}));
  const title = await screen.findByRole('textbox', {name: /Task name/});
  const description = screen.getByRole('textbox', {name: /Description/});
  const save = screen.getByRole('button', {name: /Save changes/});
  expect(save).toBeDisabled();
  fireEvent.submit(save.closest('form')!);
  expect(updateTodo).not.toHaveBeenCalled();

  fireEvent.change(title, {target: {value: 'Updated notes'}});
  expect(save).toBeEnabled();
  fireEvent.change(title, {target: {value: task.title}});
  expect(save).toBeDisabled();

  fireEvent.change(title, {target: {value: 'Updated notes'}});
  fireEvent.change(description, {target: {value: ''}});
  fireEvent.click(screen.getByRole('button', {name: 'Discard changes'}));
  expect(title).toBeVisible();
  expect(title).toHaveValue(task.title);
  expect(description).toHaveValue(task.description);
  expect(save).toBeDisabled();
  expect(updateTodo).not.toHaveBeenCalled();

  fireEvent.change(description, {target: {value: ''}});
  expect(save).toBeEnabled();
  fireEvent.click(save);
  expect(await screen.findByRole('heading', {name: 'Hello alice!'})).toBeVisible();
  expect(await screen.findByText(task.title)).toBeVisible();
  expect(updateTodo).toHaveBeenCalledWith(task.key, {title: task.title, description: null});
});
