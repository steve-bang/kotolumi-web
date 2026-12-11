import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ToastHost } from '@/components/ui/toast-host';

export const metadata: Metadata = {
  title: 'Kotolumi – Học tiếng Nhật từ số 0',
  description: 'Học tiếng Nhật miễn phí từ con số 0 đến N5, dành cho người Việt tự học.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#587a62' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="min-h-dvh antialiased">
        {children}
        <ToastHost />
      </body>
    </html>
  );
}
