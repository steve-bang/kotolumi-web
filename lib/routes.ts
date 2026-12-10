export const ROUTES = {
  home: '/',
  // TODO(phase 2): point to the real roadmap once the screen exists.
  roadmap: '/',
  lesson: (code: string) => `/lesson/${code}/`,
} as const;
