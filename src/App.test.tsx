import {fireEvent, render, screen} from '@testing-library/react';
import {HelmetProvider} from 'react-helmet-async';
import {MemoryRouter} from 'react-router';

import App from './App';

import './i18n/i18n';

jest.mock('./assets/icons/icon-hide.svg', () => 'hide.svg');
jest.mock('./assets/icons/icon-show.svg', () => 'show.svg');
jest.mock('./assets/zentask-logo.svg', () => 'zentask-logo.svg');

test('switches between login and registration without carrying credentials over', async () => {
  render(
    <HelmetProvider>
      <MemoryRouter>
        <App />
      </MemoryRouter>
    </HelmetProvider>,
  );

  expect(await screen.findByRole('button', {name: 'Log in'})).toBeDisabled();
  const password = screen.getByLabelText(/Password/);
  expect(password).toHaveAttribute('type', 'password');
  expect(screen.getByRole('button', {name: 'Show password'})).toBeDisabled();
  fireEvent.change(screen.getByRole('textbox', {name: 'Username'}), {target: {value: 'test-user'}});
  fireEvent.change(password, {target: {value: 'test-password'}});

  fireEvent.click(screen.getByRole('link', {name: 'Register'}));
  expect(await screen.findByRole('button', {name: 'Register'})).toBeDisabled();
  expect(screen.getByRole('textbox', {name: 'Username'})).toHaveValue('');
  expect(screen.getByLabelText(/Password/)).toHaveValue('');

  fireEvent.click(screen.getByRole('link', {name: 'Log in'}));
  expect(await screen.findByRole('button', {name: 'Log in'})).toBeVisible();
});
