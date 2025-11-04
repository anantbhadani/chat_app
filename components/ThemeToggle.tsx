'use client';

import { useTheme } from '@/hooks/useTheme';

interface ThemeToggleProps {
  variant?: 'icon' | 'switch';
  className?: string;
}

export default function ThemeToggle({ variant = 'switch', className = '' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();

  if (variant === 'icon') {
    return (
      <button
        onClick={toggleTheme}
        className={`p-3 text-text-light-secondary dark:text-dark-secondary hover:text-primary dark:hover:text-white transition-colors rounded-full ${className}`}
        title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        <span className="material-symbols-outlined">{theme === 'dark' ? 'light_mode' : 'dark_mode'}</span>
      </button>
    );
  }

  // Switch variant
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-slate-700 dark:bg-[#2c2348] dark:text-white">
        <span className="material-symbols-outlined">{theme === 'dark' ? 'dark_mode' : 'light_mode'}</span>
      </div>
      <div className="flex flex-col justify-center flex-1">
        <p className="text-base font-medium leading-normal text-gray-800 dark:text-white">Theme</p>
        <p className="text-sm font-normal leading-normal text-gray-600 dark:text-gray-300">
          {theme === 'dark' ? 'Dark mode' : 'Light mode'}
        </p>
      </div>
      <div className="shrink-0">
        <label
          className={`relative flex h-[31px] w-[51px] cursor-pointer items-center rounded-full p-0.5 transition-colors ${
            theme === 'dark' ? 'bg-primary dark:bg-primary' : 'bg-slate-300 dark:bg-[#2c2348]'
          }`}
        >
          <div
            className={`h-full w-[27px] rounded-full bg-white shadow-md transition-transform duration-200 ${
              theme === 'dark' ? 'translate-x-full' : 'translate-x-0'
            }`}
          ></div>
          <input
            checked={theme === 'dark'}
            onChange={toggleTheme}
            className="invisible absolute"
            type="checkbox"
          />
        </label>
      </div>
    </div>
  );
}

