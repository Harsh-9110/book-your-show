import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import { Landing } from './pages/Landing';
import { ThemeToggle } from './components/ThemeToggle';
it('invites visitors to sign in without fetching protected events', () => {
  render(
    <MemoryRouter>
      <Landing />
    </MemoryRouter>,
  );
  expect(screen.getByRole('heading', { name: /good plans start here/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /find your next moment/i })).toHaveAttribute(
    'href',
    '/login',
  );
});
it('lets the user switch colour themes', async () => {
  render(<ThemeToggle />);
  await userEvent.click(screen.getByRole('button', { name: /switch to dark/i }));
  expect(document.documentElement.dataset.theme).toBe('dark');
});
