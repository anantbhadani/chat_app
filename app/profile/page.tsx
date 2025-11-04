'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import ThemeToggle from '@/components/ThemeToggle';
import Image from 'next/image';

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [fullName, setFullName] = useState(user?.username || 'Alex Drake');
  const [username, setUsername] = useState(user?.username ? `@${user.username}` : '@alexdrake');
  const [email, setEmail] = useState(user?.email || 'alex.drake@futura.ai');
  const [location, setLocation] = useState('Neo-San Francisco');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col bg-white dark:bg-background-dark">
      <div className="flex h-full grow flex-col">
        {/* TopNavBar */}
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-gray-200 dark:border-b-[#2c2348] px-6 md:px-10 py-3 fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-background-dark/80 backdrop-blur-sm">
          <div className="flex items-center gap-4 text-gray-900 dark:text-white">
            <button
              onClick={() => router.push('/chat')}
              className="p-2 hover:bg-gray-100 dark:hover:bg-[#2c2348] rounded-full transition-colors mr-2"
              title="Back to chat"
            >
              <span className="material-symbols-outlined text-gray-900 dark:text-white">arrow_back</span>
            </button>
            <div className="size-6 text-primary">
              <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path clipRule="evenodd" d="M12.0799 24L4 19.2479L9.95537 8.75216L18.04 13.4961L18.0446 4H29.9554L29.96 13.4961L38.0446 8.75216L44 19.2479L35.92 24L44 28.7521L38.0446 39.2479L29.96 34.5039L29.9554 44H18.0446L18.04 34.5039L9.95537 39.2479L4 28.7521L12.0799 24Z" fill="currentColor" fillRule="evenodd"></path>
              </svg>
            </div>
            <h2 className="text-gray-900 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em] font-heading">FuturaChat</h2>
          </div>
          <div className="hidden md:flex flex-1 justify-center">
            {/* Breadcrumbs */}
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={() => router.push('/chat')} className="text-gray-500 dark:text-[#a092c9] text-sm font-medium leading-normal hover:text-primary dark:hover:text-white">
                Dashboard
              </button>
              <span className="text-gray-400 dark:text-[#a092c9] text-sm font-medium leading-normal">/</span>
              <span className="text-gray-900 dark:text-white text-sm font-medium leading-normal">Profile</span>
            </div>
          </div>
          <div className="flex flex-1 justify-end gap-4">
            <label className="hidden lg:flex flex-col min-w-40 !h-10 max-w-64">
              <div className="flex w-full flex-1 items-stretch rounded-full h-full">
                <div className="text-gray-500 dark:text-[#a092c9] flex border-none bg-gray-200 dark:bg-[#2c2348] items-center justify-center pl-4 rounded-l-full border-r-0">
                  <span className="material-symbols-outlined">search</span>
                </div>
                <input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-full text-gray-900 dark:text-white focus:outline-0 focus:ring-0 border-none bg-gray-200 dark:bg-[#2c2348] focus:border-none h-full placeholder:text-gray-500 dark:placeholder:text-[#a092c9] px-4 rounded-l-none border-l-0 pl-2 text-sm font-normal leading-normal" placeholder="Search..." />
              </div>
            </label>
            <button className="flex max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-10 w-10 bg-gray-200 dark:bg-[#2c2348] text-gray-800 dark:text-white gap-2 text-sm font-bold leading-normal tracking-[0.015em] min-w-0">
              <span className="material-symbols-outlined text-xl">notifications</span>
            </button>
            <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 bg-gradient-to-br from-primary to-cyber-cyan flex items-center justify-center text-white font-semibold">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
          </div>
        </header>

        <main className="flex-1 pt-24 pb-10 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto grid grid-cols-12 gap-8">
            {/* SideNavBar / Profile Card */}
            <aside className="col-span-12 lg:col-span-3">
              <div className="flex flex-col gap-6 p-6 rounded-lg bg-white dark:glass-panel border border-gray-200 dark:border-transparent sticky top-24 shadow-sm dark:shadow-none">
                <div className="flex flex-col items-center text-center gap-4">
                  <div className="relative">
                    <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-24 ring-2 ring-offset-4 ring-offset-transparent ring-cyber-cyan bg-gradient-to-br from-primary to-cyber-cyan flex items-center justify-center text-white text-2xl font-bold">
                      {user?.username?.charAt(0).toUpperCase() || 'A'}
                    </div>
                    <span className="absolute bottom-1 right-1 block h-4 w-4 rounded-full bg-green-400 ring-2 ring-white dark:ring-[#1A1423]"></span>
                  </div>
                  <div className="flex flex-col">
                    <h1 className="text-gray-900 dark:text-white text-xl font-bold font-heading leading-normal">{fullName}</h1>
                    <p className="text-gray-500 dark:text-[#a092c9] text-sm font-normal leading-normal">{username}</p>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm font-normal leading-relaxed">Crafting the future of UI, one pixel at a time. | AI Enthusiast</p>
                  <div className="flex gap-4 text-gray-500 dark:text-[#a092c9]">
                    <a className="hover:text-primary dark:hover:text-cyber-cyan" href="#">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm3.3 13.52c0 .5-.4.9-.9.9h-1.8v-3.3h1.8c.5 0 .9.4.9.9v1.5zm-3.6 0v-3.3H9.9v3.3h-1.8V9.3h1.8v1.5h1.8V9.3h1.8v6.22h-1.8z"></path></svg>
                    </a>
                    <a className="hover:text-primary dark:hover:text-cyber-cyan" href="#">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M22.46 6c-.77.35-1.6.58-2.46.67.88-.53 1.56-1.37 1.88-2.38-.83.49-1.74.85-2.7 1.03-.78-.84-1.9-1.36-3.13-1.36-2.38 0-4.3 1.92-4.3 4.3 0 .34.04.67.11.98-3.57-.18-6.73-1.89-8.85-4.49-.37.63-.58 1.37-.58 2.15 0 1.49.76 2.81 1.91 3.58-.7-.02-1.36-.21-1.94-.53v.05c0 2.08 1.48 3.82 3.44 4.21-.36.1-.74.15-1.14.15-.28 0-.55-.03-.81-.08.55 1.71 2.13 2.95 4.02 2.98-1.47 1.15-3.33 1.84-5.35 1.84-.35 0-.69-.02-1.03-.06 1.9 1.22 4.16 1.93 6.56 1.93 7.88 0 12.2-6.52 12.2-12.2 0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.22z"></path></svg>
                    </a>
                    <a className="hover:text-primary dark:hover:text-cyber-cyan" href="#">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.3 15.3c-.2.1-.5.2-.8.2h-3c-.3 0-.6-.1-.8-.2-.2-.1-.4-.3-.5-.5l-1.5-2.6c-.1-.2-.1-.4 0-.6l1.5-2.6c.1-.2.3-.4.5-.5.2-.1.5-.2.8-.2h3c.3 0 .6.1.8.2.2.1.4.3.5.5l1.5 2.6c.1.2.1.4 0 .6l-1.5 2.6c-.1.2-.3.4-.5.5zm-3.3-3.8h.3c.3 0 .5-.1.7-.2l.9-1.6c.1-.1.1-.3 0-.4l-.9-1.6c-.2-.1-.4-.2-.7-.2h-.3c-.3 0-.5.1-.7.2l-.9 1.6c-.1.1-.1.3 0 .4l.9 1.6c.2.1.4.2.7.2z"></path></svg>
                    </a>
                  </div>
                </div>
                <div className="w-full h-px bg-gray-200 dark:bg-[#2c2348]"></div>
                <div className="flex flex-col gap-2">
                  <button className="flex items-center gap-3 px-4 py-2 rounded-full bg-primary/20 dark:bg-primary/30" onClick={() => {}}>
                    <span className="material-symbols-outlined text-primary dark:text-cyber-cyan text-xl">grid_view</span>
                    <p className="text-primary dark:text-white text-sm font-medium leading-normal">Overview</p>
                  </button>
                  <button className="flex items-center gap-3 px-4 py-2 rounded-full hover:bg-gray-200 dark:hover:bg-[#2c2348]" onClick={() => {}}>
                    <span className="material-symbols-outlined text-gray-600 dark:text-white text-xl">settings</span>
                    <p className="text-gray-800 dark:text-white text-sm font-medium leading-normal">Account Settings</p>
                  </button>
                  <button className="flex items-center gap-3 px-4 py-2 rounded-full hover:bg-gray-200 dark:hover:bg-[#2c2348]" onClick={() => router.push('/settings')}>
                    <span className="material-symbols-outlined text-gray-600 dark:text-white text-xl">security</span>
                    <p className="text-gray-800 dark:text-white text-sm font-medium leading-normal">Security</p>
                  </button>
                  <button className="flex items-center gap-3 px-4 py-2 rounded-full hover:bg-gray-200 dark:hover:bg-[#2c2348]" onClick={() => {}}>
                    <span className="material-symbols-outlined text-gray-600 dark:text-white text-xl">extension</span>
                    <p className="text-gray-800 dark:text-white text-sm font-medium leading-normal">Integrations</p>
                  </button>
                </div>
                <button className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-12 px-4 text-gray-800 dark:text-white text-sm font-bold leading-normal tracking-[0.015em] neumorphic-button">
                  <span className="truncate">Edit Profile</span>
                </button>
              </div>
            </aside>

            {/* Main Content */}
            <div className="col-span-12 lg:col-span-9 flex flex-col gap-8">
              {/* Personal Information Panel */}
              <div className="flex flex-col gap-4 rounded-lg bg-white dark:glass-panel border border-gray-200 dark:border-transparent p-6 shadow-sm dark:shadow-none">
                <h2 className="text-gray-900 dark:text-white text-xl font-bold font-heading leading-tight tracking-[-0.015em]">Personal Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <label className="flex flex-col">
                    <p className="text-gray-700 dark:text-white text-sm font-medium leading-normal pb-2">Full Name</p>
                    <input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-gray-900 dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary dark:focus:ring-cyber-cyan border border-gray-300 dark:border-[#3f3267] bg-gray-50 dark:bg-[#201933] focus:border-primary dark:focus:border-cyber-cyan h-12 placeholder:text-gray-500 dark:placeholder:text-[#a092c9] p-3 text-base font-normal leading-normal" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                  </label>
                  <label className="flex flex-col">
                    <p className="text-gray-700 dark:text-white text-sm font-medium leading-normal pb-2">Username</p>
                    <input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-gray-900 dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary dark:focus:ring-cyber-cyan border border-gray-300 dark:border-[#3f3267] bg-gray-50 dark:bg-[#201933] focus:border-primary dark:focus:border-cyber-cyan h-12 placeholder:text-gray-500 dark:placeholder:text-[#a092c9] p-3 text-base font-normal leading-normal" value={username} onChange={(e) => setUsername(e.target.value)} />
                  </label>
                  <label className="flex flex-col md:col-span-2">
                    <p className="text-gray-700 dark:text-white text-sm font-medium leading-normal pb-2">Email Address</p>
                    <input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-gray-900 dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary dark:focus:ring-cyber-cyan border border-gray-300 dark:border-[#3f3267] bg-gray-50 dark:bg-[#201933] focus:border-primary dark:focus:border-cyber-cyan h-12 placeholder:text-gray-500 dark:placeholder:text-[#a092c9] p-3 text-base font-normal leading-normal" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </label>
                  <label className="flex flex-col md:col-span-2">
                    <p className="text-gray-700 dark:text-white text-sm font-medium leading-normal pb-2">Location</p>
                    <input className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-gray-900 dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary dark:focus:ring-cyber-cyan border border-gray-300 dark:border-[#3f3267] bg-gray-50 dark:bg-[#201933] focus:border-primary dark:focus:border-cyber-cyan h-12 placeholder:text-gray-500 dark:placeholder:text-[#a092c9] p-3 text-base font-normal leading-normal" placeholder="e.g. Neo-San Francisco" value={location} onChange={(e) => setLocation(e.target.value)} />
                  </label>
                </div>
              </div>

              {/* Security Panel */}
              <div className="flex flex-col gap-6 rounded-lg bg-white dark:glass-panel border border-gray-200 dark:border-transparent p-6 shadow-sm dark:shadow-none">
                <h2 className="text-gray-900 dark:text-white text-xl font-bold font-heading leading-tight tracking-[-0.015em]">Security</h2>
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between p-4 rounded-lg bg-gray-100 dark:bg-black/20">
                    <div>
                      <p className="text-gray-800 dark:text-white font-medium">Password</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Last changed on 12/03/2024</p>
                    </div>
                    <button className="flex items-center justify-center rounded-full h-10 px-4 bg-gray-200 dark:bg-[#2c2348] text-gray-800 dark:text-white text-sm font-bold leading-normal tracking-wide">Change Password</button>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-lg bg-gray-100 dark:bg-black/20">
                    <div>
                      <p className="text-gray-800 dark:text-white font-medium">Two-Factor Authentication (2FA)</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Enhance your account security.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input checked={twoFactorEnabled} onChange={(e) => setTwoFactorEnabled(e.target.checked)} className="sr-only peer" type="checkbox" />
                      <div className="w-11 h-6 bg-gray-300 dark:bg-gray-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary dark:peer-checked:bg-cyber-cyan"></div>
                    </label>
                  </div>
                  {/* Theme Toggle */}
                  <div className="p-4 rounded-lg bg-gray-100 dark:bg-black/20">
                    <ThemeToggle variant="switch" />
                  </div>
                  {/* Logout Button */}
                  <div className="flex items-center justify-between p-4 rounded-lg bg-gray-100 dark:bg-black/20">
                    <div>
                      <p className="text-gray-800 dark:text-white font-medium">Account</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Sign out of your account</p>
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        router.push('/login');
                      }}
                      className="flex items-center justify-center gap-2 rounded-full h-10 px-4 bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700 text-white text-sm font-bold leading-normal tracking-wide transition-colors"
                    >
                      <span className="material-symbols-outlined text-lg">logout</span>
                      Logout
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-4 mt-2">
                <button onClick={() => router.push('/chat')} className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-12 px-6 bg-gray-200 dark:bg-[#2c2348] text-gray-800 dark:text-white text-sm font-bold leading-normal tracking-[0.015em]">
                  <span className="truncate">Cancel</span>
                </button>
                <button className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-12 px-6 bg-primary dark:bg-cyber-cyan text-white dark:text-black text-sm font-bold leading-normal tracking-[0.015em] shadow-lg shadow-primary/30 dark:shadow-cyber-cyan/30">
                  <span className="truncate">Save Changes</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

