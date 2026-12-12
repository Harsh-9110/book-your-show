import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { it, expect, vi, afterEach } from 'vitest';
import { ThemeToggle } from './components/ThemeToggle';
import { Modal } from './components/Modal';
afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});
it('follows system theme changes until the user chooses a theme', async () => {
  localStorage.clear();
  let changed!: (event: { matches: boolean }) => void;
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: (_name: string, listener: typeof changed) => {
      changed = listener;
    },
    removeEventListener: vi.fn(),
  }));
  render(<ThemeToggle />);
  act(() => changed({ matches: true }));
  expect(document.documentElement.dataset.theme).toBe('dark');
  await userEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }));
  act(() => changed({ matches: true }));
  expect(document.documentElement.dataset.theme).toBe('light');
});
it('keeps keyboard focus inside a dialog and restores it when closed', async () => {
  const trigger = document.createElement('button');
  trigger.textContent = 'Open';
  document.body.append(trigger);
  trigger.focus();
  const view = render(
    <Modal title="Confirm" onClose={vi.fn()}>
      <button>Last action</button>
    </Modal>,
  );
  await userEvent.tab({ shift: true });
  expect(screen.getByRole('button', { name: 'Last action' })).toHaveFocus();
  await userEvent.tab();
  expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus();
  view.unmount();
  expect(trigger).toHaveFocus();
  trigger.remove();
});
it('makes background controls inert while a modal is open', () => {
  const view = render(
    <>
      <button>Background control</button>
      <Modal title="Confirm" onClose={vi.fn()}>
        <button>Confirm action</button>
      </Modal>
    </>,
  );
  expect(screen.getByText('Background control').inert).toBe(true);
  view.unmount();
});
