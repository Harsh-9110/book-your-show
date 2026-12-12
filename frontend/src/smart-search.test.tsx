import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { it, expect, vi, afterEach } from 'vitest';
import { SmartSearch } from './components/SmartSearch';
afterEach(() => vi.unstubAllGlobals());
it('shows extracted filter chips and lets the user remove one before applying', async () => {
  const fetch = vi
    .fn()
    .mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        items: [],
        total: 0,
        filters: { category: 'concert', maxPrice: 500 },
        fallback: false,
      }),
    });
  vi.stubGlobal('fetch', fetch);
  const apply = vi.fn();
  render(<SmartSearch onClose={vi.fn()} onApply={apply} onBook={vi.fn()} />);
  await userEvent.type(screen.getByLabelText('Describe your plan'), 'concerts under 500');
  await userEvent.click(screen.getByRole('button', { name: 'Find my plan' }));
  await userEvent.click(await screen.findByRole('button', { name: 'Remove maxPrice filter' }));
  expect(fetch).toHaveBeenLastCalledWith(
    expect.stringContaining('/events/search?category=concert'),
    expect.any(Object),
  );
  await userEvent.click(screen.getByRole('button', { name: 'Show these results' }));
  expect(apply).toHaveBeenCalledWith({ category: 'concert' });
});
it('clearly explains keyword fallback', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          items: [],
          total: 0,
          filters: { q: 'music' },
          fallback: true,
          message: 'Showing plain keyword matches instead.',
        }),
      }),
  );
  render(<SmartSearch onClose={vi.fn()} onApply={vi.fn()} onBook={vi.fn()} />);
  await userEvent.type(screen.getByLabelText('Describe your plan'), 'music');
  await userEvent.click(screen.getByRole('button', { name: 'Find my plan' }));
  expect(await screen.findByText('Showing plain keyword matches instead.')).toBeVisible();
});
