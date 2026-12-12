import { render, screen, act } from '@testing-library/react';
import { it, expect, vi, afterEach } from 'vitest';
import { api, setToken } from './lib/api';
import { ServerStatus } from './components/ServerStatus';
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  setToken('');
});
it('shows a calm wake-up banner for a slow request and clears it on success', async () => {
  vi.useFakeTimers();
  let resolve!: (v: unknown) => void;
  vi.stubGlobal(
    'fetch',
    vi.fn().mockReturnValue(
      new Promise((r) => {
        resolve = r;
      }),
    ),
  );
  render(<ServerStatus />);
  const pending = api('/events');
  await act(async () => {
    await vi.advanceTimersByTimeAsync(6000);
  });
  expect(screen.getByRole('status')).toHaveTextContent('Waking up the server, about a minute');
  await act(async () => {
    resolve({ ok: true, status: 200, json: async () => ({ items: [] }) });
    await pending;
  });
  expect(screen.queryByText(/waking up the server/i)).not.toBeInTheDocument();
});
it('notifies the app when an authenticated session has expired', async () => {
  const listener = vi.fn();
  window.addEventListener('api:expired', listener);
  setToken('expired');
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({
          error: { code: 'UNAUTHORIZED', message: 'Please sign in to continue.' },
        }),
      }),
  );
  await expect(api('/bookings/me')).rejects.toThrow('Please sign in');
  expect(listener).toHaveBeenCalledTimes(1);
  window.removeEventListener('api:expired', listener);
});
it('turns network failures into a plain-language fix suggestion', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
  await expect(api('/events')).rejects.toThrow(/connection.*try again/i);
});
