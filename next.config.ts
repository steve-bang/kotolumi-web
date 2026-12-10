import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // MVP: static export served by Firebase Hosting (see docs/tech-stack.md).
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
