import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { it, expect, vi, afterEach } from 'vitest';
import { AuthPage } from './pages/AuthPage';
afterEach(() => vi.unstubAllGlobals());
it('signs in and passes the session to the app', async () => {
  const session = {
    token: 'token',
    user: { id: '1', name: 'Harsh', role: 'USER', email: 'h@example.com' },
  };
  const fetch = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => session });
  vi.stubGlobal('fetch', fetch);
  const onSuccess = vi.fn();
  render(
    <MemoryRouter>
      <AuthPage mode="login" onSuccess={onSuccess} />
    </MemoryRouter>,
  );
  await userEvent.type(screen.getByLabelText('Email address'), 'h@example.com');
  await userEvent.type(screen.getByLabelText('Password'), 'Student123!');
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(onSuccess).toHaveBeenCalledWith(session);
  expect(fetch).toHaveBeenCalledWith(
    expect.stringContaining('/auth/login'),
    expect.objectContaining({ method: 'POST' }),
  );
});
it('shows password guidance next to the registration field', async () => {
  render(
    <MemoryRouter>
      <AuthPage mode="register" onSuccess={vi.fn()} />
    </MemoryRouter>,
  );
  await userEvent.type(screen.getByLabelText('Your name'), 'Harsh');
  await userEvent.type(screen.getByLabelText('Email address'), 'h@example.com');
  await userEvent.type(screen.getByLabelText('Password'), 'weak');
  await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
  expect(screen.getByText(/use 8–72 characters/i)).toBeVisible();
});
it('shows a friendly API error without losing the entered email', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Email or password is incorrect. Please try again.',
          },
        }),
      }),
  );
  render(
    <MemoryRouter>
      <AuthPage mode="login" onSuccess={vi.fn()} />
    </MemoryRouter>,
  );
  await userEvent.type(screen.getByLabelText('Email address'), 'h@example.com');
  await userEvent.type(screen.getByLabelText('Password'), 'Student123!');
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect');
  expect(screen.getByLabelText('Email address')).toHaveValue('h@example.com');
});
