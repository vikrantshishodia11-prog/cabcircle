import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import './globals.css';
import { SahYatriProvider } from '@/store/SahYatriStore';
import { AppShell } from '@/components/layout/AppShell';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
};

export const metadata: Metadata = {
  title: 'SahYatri — Airport & Railway Ride Groups',
  description: 'Find verified co-travellers on your airport or railway route and coordinate a shared taxi.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SahYatriProvider>
          <Suspense fallback={<div className="min-h-screen bg-[#F5F6F8]" />}>
            <AppShell>{children}</AppShell>
          </Suspense>
        </SahYatriProvider>
      </body>
    </html>
  );
}
