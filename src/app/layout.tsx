import type { Metadata } from 'next';
import './globals.css';
import { SahYatriProvider } from '@/store/SahYatriStore';
import { AppShell } from '@/components/layout/AppShell';

export const metadata: Metadata = {
  title: 'SahYatri — Airport & Railway Ride Groups',
  description: 'Find verified co-travellers on your airport or railway route and coordinate a shared taxi.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SahYatriProvider>
          <AppShell>{children}</AppShell>
        </SahYatriProvider>
      </body>
    </html>
  );
}
