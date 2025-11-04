'use client';

import { Inter, Poppins } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import AuthGuard from '@/components/AuthGuard';
import ThemeProvider from '@/components/ThemeProvider';

const inter = Inter({ subsets: ['latin'], variable: '--font-display' });
const poppins = Poppins({ 
  weight: ['700'], 
  subsets: ['latin'],
  variable: '--font-heading'
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined" rel="stylesheet" />
        <Script id="theme-init" strategy="beforeInteractive">
          {`
            (function() {
              const savedTheme = localStorage.getItem('theme');
              if (savedTheme) {
                document.documentElement.classList.toggle('dark', savedTheme === 'dark');
              } else {
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                const initialTheme = prefersDark ? 'dark' : 'light';
                localStorage.setItem('theme', initialTheme);
                document.documentElement.classList.toggle('dark', initialTheme === 'dark');
              }
            })();
          `}
        </Script>
      </head>
      <body className={`${inter.variable} ${poppins.variable} font-display`}>
        <ThemeProvider>
          <AuthGuard>{children}</AuthGuard>
        </ThemeProvider>
      </body>
    </html>
  );
}
