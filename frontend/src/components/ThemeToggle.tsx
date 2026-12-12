import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
export function ThemeToggle() {
  const [dark, setDark] = useState(() =>
    localStorage.getItem('theme')
      ? localStorage.getItem('theme') === 'dark'
      : (window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false),
  );
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    const changed = (event: MediaQueryListEvent) => {
      if (!localStorage.getItem('theme')) setDark(event.matches);
    };
    media?.addEventListener('change', changed);
    return () => media?.removeEventListener('change', changed);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);
  return (
    <button
      className="icon-button"
      aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`}
      onClick={() =>
        setDark((d) => {
          localStorage.setItem('theme', d ? 'light' : 'dark');
          return !d;
        })
      }
    >
      {dark ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  );
}
