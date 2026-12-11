export const ROUTES = {
  /** Public landing page (never signs anyone in). */
  root: '/',
  terms: '/terms/',
  privacy: '/privacy/',
  home: '/home/',
  roadmap: '/roadmap/',
  review: '/review/',
  practice: '/practice/',
  journey: '/journey/',
  settings: '/settings/',
  comeback: '/comeback/',
  recap: '/recap/',
  login: '/login/',
  register: '/register/',
  forgot: '/forgot/',
  verify: '/verify/',
  authAction: '/auth/action/',
  merge: '/merge/',
  account: '/account/',
  backup: '/account/backup/',
  deleteAccount: '/account/delete/',
  lesson: (code: string) => `/lesson/${code}/`,
  realLife: '/real-life/',
  realLifeSituation: (group: string, situation: string) =>
    `/real-life/${group}/${situationSlug(situation)}/`,
  onboarding: {
    level: '/onboarding/level/',
    scripts: '/onboarding/scripts/',
    goal: '/onboarding/goal/',
    display: '/onboarding/display/',
    ready: '/onboarding/ready/',
  },
} as const;

/**
 * Situation codes look like `sign.1`, but a dot in a URL segment makes Next's client router ask for
 * a file that a static export does not have (it then reloads the page and drops pending writes).
 * The address uses `sign-1` instead.
 */
export const situationSlug = (code: string) => code.replace('.', '-');
export const situationCodeFromSlug = (slug: string) => slug.replace('-', '.');
