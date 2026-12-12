import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { it, expect, vi, afterEach } from 'vitest';
import { App } from './App';
afterEach(() => vi.unstubAllGlobals());
it('protects private pages and signs in to the event dashboard', async () => {
  const fetch = vi
    .fn()
    .mockImplementation(async (url: string) => ({
      ok: true,
      status: 200,
      json: async () =>
        url.includes('/auth/')
          ? {
              token: 'student-token',
              user: { id: 'u', name: 'Harsh', email: 'h@example.com', role: 'USER' },
            }
          : { items: [], total: 0, page: 1, limit: 12 },
    }));
  vi.stubGlobal('fetch', fetch);
  render(
    <MemoryRouter initialEntries={['/explore']}>
      <App />
    </MemoryRouter>,
  );
  expect(screen.getByRole('heading', { name: 'Good to see you.' })).toBeVisible();
  await userEvent.type(screen.getByLabelText('Email address'), 'h@example.com');
  await userEvent.type(screen.getByLabelText('Password'), 'Student123!');
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByText('Worth stepping out for')).toBeVisible();
  expect(fetch).toHaveBeenLastCalledWith(
    expect.stringContaining('/events/search'),
    expect.objectContaining({
      headers: expect.objectContaining({ Authorization: 'Bearer student-token' }),
    }),
  );
  await userEvent.keyboard('{Control>}k{/Control}');
  expect(screen.getByRole('dialog')).toBeVisible();
  await userEvent.keyboard('{Escape}');
  await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
  expect(await screen.findByRole('heading', { name: /good plans start here/i })).toBeVisible();
});
it('does not request protected events on the public landing page', () => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
  expect(fetch).not.toHaveBeenCalled();
  expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
});
