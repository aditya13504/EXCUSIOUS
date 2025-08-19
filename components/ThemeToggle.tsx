// components/ThemeToggle.tsx
import React, { useEffect, useState } from 'react';

const THEME_KEY = 'ie-theme';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<'light'|'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    return (localStorage.getItem(THEME_KEY) as 'light'|'dark') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  });

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', theme === 'dark');
    }
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const m = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      const stored = localStorage.getItem(THEME_KEY);
      if (!stored) setTheme(m.matches ? 'dark' : 'light');
    };
    m.addEventListener?.('change', handler);
    return () => m.removeEventListener?.('change', handler);
  }, []);

  return (
    <button
      aria-label="Toggle theme"
      onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
      className="p-2 rounded bg-slate-100 dark:bg-slate-800"
    >
      {theme === 'dark' ? '🌙' : '☀️'}
    </button>
  );
}
