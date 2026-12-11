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
          background: '#f7f5ef',
          color: '#333d38',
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
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: '#5f6962' }}>{copy.body}</p>
          <p style={{ margin: '0 0 12px', fontSize: 12, color: '#5f6962' }}>
            {copy.codeHint(errorCode(error))}
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ ...button, background: '#587a62', color: '#fff', border: 0 }}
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
              color: '#333d38',
              border: '1.5px solid #d6d4cb',
            }}
          >
            {copy.home}
          </a>
        </main>
      </body>
    </html>
  );
}
