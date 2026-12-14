/**
 * Google refuses OAuth inside the web views of chat and social apps ("disallowed_useragent"), so
 * the sign-in screen has to send those learners to a real browser.
 */
const IN_APP = /FBAN|FBAV|FB_IAB|Instagram|Zalo|\bLine\/|MicroMessenger|TikTok|musical_ly|; wv\)/i;

export function isInAppBrowser(userAgent: string): boolean {
  return IN_APP.test(userAgent);
}
