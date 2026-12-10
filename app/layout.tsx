import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Kotolumi – Học tiếng Nhật từ số 0',
  description: 'Học tiếng Nhật miễn phí từ con số 0 đến N5, dành cho người Việt tự học.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="bg-background text-foreground min-h-dvh antialiased">{children}</body>
    </html>
  );
}
