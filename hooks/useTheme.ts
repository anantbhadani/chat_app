'use client';

import { useState, useEffect } from 'react';

export function useTheme() {
  // Initialize with a function to read from DOM or localStorage
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    
    // Try to read from DOM first (set by initialization script)
    const currentIsDark = document.documentElement.classList.contains('dark');
    if (currentIsDark) return 'dark';
    
    // Fallback to localStorage
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (savedTheme) return savedTheme;
    
    // Default to light mode
    return 'light';
  });
  
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Get current theme from HTML element (most accurate - set by initialization script)
    const currentIsDark = document.documentElement.classList.contains('dark');
    const currentTheme = currentIsDark ? 'dark' : 'light';
    
    // Sync state with DOM
    setTheme(currentTheme);
    
    // Ensure localStorage matches DOM
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (savedTheme !== currentTheme) {
      localStorage.setItem('theme', currentTheme);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
    
    // Dispatch event so other components can listen
    window.dispatchEvent(new CustomEvent('themechange', { detail: newTheme }));
  };

  // Listen for theme changes from other components
  useEffect(() => {
    const handleThemeChange = (e: CustomEvent) => {
      const newTheme = e.detail as 'light' | 'dark';
      setTheme(newTheme);
    };

    window.addEventListener('themechange', handleThemeChange as EventListener);
    return () => {
      window.removeEventListener('themechange', handleThemeChange as EventListener);
    };
  }, []);

  return { theme, toggleTheme, mounted };
}

