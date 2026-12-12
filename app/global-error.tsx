'use client';
import { useEffect } from 'react';
import { vi } from '@/lib/copy/vi';
import { errorCode } from '@/lib/errors/error-code';

const copy = vi.serverError;

// This file replaces the root layout, so it carries no global styles: plain inline styles only.
const button = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: 52,
  borderRadius: 12,
  fontSize: 16,
  fontWeight: 600,
  fontFamily: 'inherit',
  boxSizing: 'border-box',
  width: '100%',
  textDecoration: 'none',
  cursor: 'pointer',
} as const;

/** The last resort: the root layout itself failed. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="vi">
      <body
        style={{
          margin: 0,
          background: '#f8fafc',
          color: '#0f172a',
          fontFamily: 'Inter, system-ui, sans-serif',
        }}
      >
        <main
          style={{
            minHeight: '100dvh',
            maxWidth: 480,
            margin: '0 auto',
            padding: 16,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 12,
            textAlign: 'center',
          }}
        >
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>{copy.title}</h1>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: '#475569' }}>{copy.body}</p>
          <p style={{ margin: '0 0 12px', fontSize: 12, color: '#475569' }}>
            {copy.codeHint(errorCode(error))}
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ ...button, background: '#11727e', color: '#fff', border: 0 }}
          >
            {vi.common.retry}
          </button>
          {/* A plain link: the app's router is not available when the root layout failed. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            style={{
              ...button,
              background: '#fff',
              color: '#0f172a',
              border: '1.5px solid #cbd5e1',
            }}
          >
            {copy.home}
          </a>
        </main>
      </body>
    </html>
  );
}
