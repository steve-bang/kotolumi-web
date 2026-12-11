/** Every Firestore path lives here. Never build path strings elsewhere. */
export const paths = {
  user: (uid: string) => `users/${uid}`,
  progress: (uid: string) => `users/${uid}/progress`,
  progressDoc: (uid: string, lessonCode: string) => `users/${uid}/progress/${lessonCode}`,
  items: (uid: string) => `users/${uid}/items`,
  itemDoc: (uid: string, itemCode: string) => `users/${uid}/items/${itemCode}`,
  sessions: (uid: string) => `users/${uid}/sessions`,
  days: (uid: string) => `users/${uid}/days`,
  dayDoc: (uid: string, day: string) => `users/${uid}/days/${day}`,
  realLife: (uid: string) => `users/${uid}/realLife`,
  realLifeDoc: (uid: string, situationCode: string) => `users/${uid}/realLife/${situationCode}`,
} as const;
