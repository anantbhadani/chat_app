'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/hooks/useTheme';

export default function SettingsPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { theme, toggleTheme } = useTheme();
  const [adaptiveTheme, setAdaptiveTheme] = useState(true);
  const [selectedTheme, setSelectedTheme] = useState('dark-nebula');

  // Ensure theme is synced on mount
  useEffect(() => {
    // Get current theme from DOM and sync
    const currentIsDark = document.documentElement.classList.contains('dark');
    const currentTheme = currentIsDark ? 'dark' : 'light';
    const savedTheme = localStorage.getItem('theme');
    
    // If there's a mismatch, sync localStorage with DOM
    if (savedTheme && savedTheme !== currentTheme) {
      localStorage.setItem('theme', currentTheme);
      // Trigger a re-render by dispatching event
      window.dispatchEvent(new CustomEvent('themechange', { detail: currentTheme }));
    }
  }, []);

  const themes = [
    {
      id: 'dark-nebula',
      name: 'Dark Nebula',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC0nZlr5jz-q0VtiIXQYQ1OL00yvqD082pyaEIJddcv6i4nPMbqUBsySYWKLzHSg-Fdr0Rhyc3HLC6_yBbxJIO_PjZh15i9UyMe2rJbpdsHvynfXCbgzGk7mNZzgTTFYkfQH3g3JTpjB1kO5MEoH5RJNSMH-q34d5INoTxLLh5y38RyN6172jVY0_UE-U0yVxFvkgsa3Eh2sG7_M14_1d3sH4B21nVr8ktbDpt7K7IWaj2beoyPsw6dH4RuDdpKFwD9a0RW0UQe1EE6',
    },
    {
      id: 'light-cyberspace',
      name: 'Light Cyberspace',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDuK8DuAIA6aCDdlaTNiyekdGyHNUgMj53I2UhRVtbB0YgK4YL8WePb_j4Lnl3b2_eEu9C7483sB9UGjsXapBoLeQGYclQ5yj5qSjnxsBUwqB0ktwKSmuS0pd55gXEddAtXyPwARVen_-f7HtYjL6O-FNM-qfFAKiP2ORhTMlUKU8Yc2lP6HnYLtQmTT0PlimL0kDtaFTgHudpIKQ_Ja4FkmY7_k7bgM2kFJod7YZIQtDh-IvQU-dbmyU37QUTCEBy5B1F6dJmBhhLm',
    },
    {
      id: 'synthwave',
      name: 'Synthwave',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCBLIljmtrMNhZMAmPF6DBkWgGIW3kQFnWE3QH6VtssceNBd3DiNGqC8LX-cnn-DQh6cM0bmm3R4oIfG3x0Up7Wkoy7EGFcwvejQXgPlbziv-EWTmc0_Rwmx3xTBkRagE47dzno8wSWzhHOt7zWEXMhEiS3MnQt85PbTeuUbKtcpDHtKjl5hFwZ-gJiQ5UF9488gVznWxn9kEhH1savyAz5YDVok7J24RP8IMLvs9AL0Hit2q4V9Mhll3JNV-NgqvjS-EMVwzUBfJnA',
    },
  ];

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden bg-white dark:bg-background-dark">
      <div className="flex h-full min-h-screen grow">
        {/* Side Navigation */}
        <aside className="fixed left-0 top-0 z-10 hidden h-screen w-64 flex-col p-4 md:flex">
          <div className="glassmorphic bg-white dark:bg-[rgba(26,20,35,0.5)] border border-gray-200 dark:border-white/10 flex h-full flex-col rounded-lg p-4 shadow-sm dark:shadow-none">
            <div className="mb-8 flex items-center gap-3">
              <div className="aspect-square size-10 rounded-full bg-cover bg-center bg-gradient-to-br from-primary to-cyber-cyan flex items-center justify-center text-white font-semibold">
                {user?.username?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="flex flex-col">
                <h1 className="font-medium leading-normal text-slate-900 dark:text-white">{user?.username || 'Alex Mercer'}</h1>
                <p className="text-sm font-normal leading-normal text-slate-500 dark:text-[#a092c9]">Online</p>
              </div>
            </div>
            <nav className="flex flex-col gap-2">
              <button className="flex items-center gap-3 rounded-full bg-primary px-4 py-2.5 text-white shadow-lg shadow-primary/30" onClick={() => {}}>
                <span className="material-symbols-outlined fill">brush</span>
                <p className="text-sm font-medium leading-normal">Appearance</p>
              </button>
              <button className="flex items-center gap-3 rounded-full px-4 py-2.5 text-slate-600 hover:bg-gray-100 dark:text-white dark:hover:bg-white/10" onClick={() => router.push('/profile')}>
                <span className="material-symbols-outlined">person</span>
                <p className="text-sm font-medium leading-normal">Account</p>
              </button>
              <button className="flex items-center gap-3 rounded-full px-4 py-2.5 text-slate-600 hover:bg-gray-100 dark:text-white dark:hover:bg-white/10" onClick={() => {}}>
                <span className="material-symbols-outlined">notifications</span>
                <p className="text-sm font-medium leading-normal">Notifications</p>
              </button>
              <button className="flex items-center gap-3 rounded-full px-4 py-2.5 text-slate-600 hover:bg-gray-100 dark:text-white dark:hover:bg-white/10" onClick={() => {}}>
                <span className="material-symbols-outlined">auto_awesome</span>
                <p className="text-sm font-medium leading-normal">AI Assistant</p>
              </button>
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex flex-1 flex-col p-4 md:ml-64">
          <div className="glassmorphic bg-white dark:bg-[rgba(26,20,35,0.5)] border border-gray-200 dark:border-white/10 flex min-h-[calc(100vh-2rem)] w-full flex-col rounded-lg shadow-sm dark:shadow-none">
            {/* Page Heading */}
            <div className="flex flex-wrap items-end justify-between gap-4 p-6 md:p-8">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => router.push('/chat')}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors"
                  title="Back to chat"
                >
                  <span className="material-symbols-outlined text-gray-900 dark:text-white">arrow_back</span>
                </button>
                <div className="flex flex-col gap-2">
                  <h1 className="text-4xl font-black tracking-tighter text-gray-900 dark:text-white">Appearance</h1>
                  <p className="text-base font-normal text-gray-600 dark:text-gray-300">Customize the look and feel of your application.</p>
                </div>
              </div>
            </div>

            {/* Content Sections */}
            <div className="flex flex-col gap-6 p-6 pt-0 md:p-8 md:pt-0">
              {/* General Settings Section */}
              <section>
                <h2 className="px-4 pb-3 pt-5 text-[22px] font-bold leading-tight tracking-[-0.015em] text-gray-900 dark:text-white">General</h2>
                <div className="rounded-lg bg-gray-100 dark:bg-white/5">
                  <div className="flex min-h-[72px] items-center justify-between gap-4 p-4">
                    <div className="flex items-center gap-4">
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-slate-700 dark:bg-[#2c2348] dark:text-white">
                        <span className="material-symbols-outlined">contrast</span>
                      </div>
                      <div className="flex flex-col justify-center">
                        <p className="text-base font-medium leading-normal text-gray-800 dark:text-white">Adaptive Theme</p>
                        <p className="text-sm font-normal leading-normal text-gray-600 dark:text-gray-300">Automatically switch between light and dark themes</p>
                      </div>
                    </div>
                    <div className="shrink-0">
                      <label className="relative flex h-[31px] w-[51px] cursor-pointer items-center rounded-full bg-slate-300 p-0.5 has-[:checked]:justify-end has-[:checked]:bg-primary dark:bg-[#2c2348]">
                        <div className="h-full w-[27px] rounded-full bg-white shadow-md"></div>
                        <input checked={adaptiveTheme} onChange={(e) => setAdaptiveTheme(e.target.checked)} className="invisible absolute" type="checkbox" />
                      </label>
                    </div>
                  </div>
                </div>
                
                {/* Light Mode Toggle Section */}
                <div className="rounded-lg bg-black/5 dark:bg-white/5 mt-4">
                  <div className="flex min-h-[72px] items-center justify-between gap-4 p-4">
                    <div className="flex items-center gap-4">
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-slate-200 text-slate-700 dark:bg-[#2c2348] dark:text-white">
                        <span className="material-symbols-outlined">{theme === 'light' ? 'light_mode' : 'dark_mode'}</span>
                      </div>
                      <div className="flex flex-col justify-center">
                        <p className="text-base font-medium leading-normal text-gray-800 dark:text-white">Light mode</p>
                        <p className="text-sm font-normal leading-normal text-gray-600 dark:text-gray-300">Enable light mode</p>
                      </div>
                    </div>
                    <div className="shrink-0">
                      <label
                        className={`relative flex h-[31px] w-[51px] cursor-pointer items-center rounded-full p-0.5 transition-colors ${
                          theme === 'light' ? 'bg-primary dark:bg-primary' : 'bg-slate-300 dark:bg-[#2c2348]'
                        }`}
                      >
                        <div
                          className={`h-full w-[27px] rounded-full bg-white shadow-md transition-transform duration-200 ${
                            theme === 'light' ? 'translate-x-full' : 'translate-x-0'
                          }`}
                        ></div>
                        <input
                          checked={theme === 'light'}
                          onChange={toggleTheme}
                          className="invisible absolute"
                          type="checkbox"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </section>

              {/* Themes Section */}
              <section>
                <h2 className="px-4 pb-3 pt-5 text-[22px] font-bold leading-tight tracking-[-0.015em] text-gray-900 dark:text-white">Themes</h2>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
                  {themes.map((theme) => (
                    <div
                      key={theme.id}
                      className="group relative cursor-pointer overflow-hidden rounded-lg"
                      onClick={() => setSelectedTheme(theme.id)}
                    >
                      {selectedTheme === theme.id && (
                        <div className="absolute inset-0 rounded-lg ring-2 ring-primary ring-offset-4 ring-offset-background-light dark:ring-offset-background-dark z-10"></div>
                      )}
                      <div
                        className="bg-cover bg-center flex flex-col justify-end p-4 aspect-[4/3] rounded-lg transition-transform group-hover:scale-105"
                        style={{
                          backgroundImage: `linear-gradient(0deg, rgba(0, 0, 0, ${theme.id === 'synthwave' ? '0.4' : '0.5'}) 0%, rgba(0, 0, 0, 0) 100%), url("${theme.image}")`,
                        }}
                      >
                        <p className="w-4/5 text-base font-bold leading-tight text-white line-clamp-2">{theme.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

