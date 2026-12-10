export const ROUTES = {
  /** Entry point: sends the learner to onboarding or Home. */
  root: '/',
  home: '/home/',
  roadmap: '/roadmap/',
  review: '/review/',
  practice: '/practice/',
  journey: '/journey/',
  settings: '/settings/',
  comeback: '/comeback/',
  recap: '/recap/',
  lesson: (code: string) => `/lesson/${code}/`,
  onboarding: {
    welcome: '/onboarding/',
    level: '/onboarding/level/',
    scripts: '/onboarding/scripts/',
    goal: '/onboarding/goal/',
    display: '/onboarding/display/',
    ready: '/onboarding/ready/',
  },
} as const;
