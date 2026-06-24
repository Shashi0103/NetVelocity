// NetVelocity - Root Layout

import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ThemeScript } from '@/components/ThemeScript';
import { QueryProvider } from '@/components/QueryProvider';

export const metadata: Metadata = {
  title: 'NetVelocity — Internet Speed Test',
  description:
    'Test your internet speed instantly with NetVelocity. Accurate download, upload, ping, jitter, and latency measurements. No signup required.',
  keywords: [
    'internet speed test',
    'speed test',
    'bandwidth test',
    'ping test',
    'download speed',
    'upload speed',
    'netvelocity',
  ],
  authors: [{ name: 'NetVelocity' }],
  openGraph: {
    title: 'NetVelocity — Internet Speed Test',
    description: 'Test your internet speed instantly. Accurate, fast, and free.',
    type: 'website',
    siteName: 'NetVelocity',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NetVelocity — Internet Speed Test',
    description: 'Test your internet speed instantly. Accurate, fast, and free.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
