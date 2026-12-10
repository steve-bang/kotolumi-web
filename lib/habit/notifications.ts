export type NotificationSupport = NotificationPermission | 'unsupported';

/** Whether the browser can show notifications and whether the learner allowed them. */
export function notificationSupport(): NotificationSupport {
  return typeof window !== 'undefined' && 'Notification' in window
    ? Notification.permission
    : 'unsupported';
}

export async function requestNotificationPermission(): Promise<NotificationSupport> {
  if (notificationSupport() === 'unsupported') return 'unsupported';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function showNotification(title: string, body: string): void {
  if (notificationSupport() !== 'granted') return;
  new Notification(title, { body, icon: '/brand/mark.png' });
}
