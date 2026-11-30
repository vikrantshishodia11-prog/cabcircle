import type { Metadata } from 'next';
import './globals.css';
import { SahYatriProvider } from '@/store/SahYatriStore';
import { AppShell } from '@/components/layout/AppShell';

export const metadata: Metadata = {
  title: 'SahYatri — Airport & Station Cab Sharing',
  description: 'Coordinate shared cabs from airports and railway stations with verified co-travellers.',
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
