import * as webpush from 'web-push';
import { config } from './config';
import { db } from './db';
import { log } from './log';

export const pushEnabled = Boolean(config.VAPID_PUBLIC_KEY && config.VAPID_PRIVATE_KEY);
if (pushEnabled) webpush.setVapidDetails(config.PUBLIC_URL.startsWith('https:') ? config.PUBLIC_URL : 'mailto:admin@example.com', config.VAPID_PUBLIC_KEY!, config.VAPID_PRIVATE_KEY!);

/** Only the push services of the browsers, so that a made-up address cannot make this server call other machines. */
export function isPushService(endpoint: string) {
  try {
    const u = new URL(endpoint);
    return u.protocol === 'https:' && !u.port && !u.username && /^(fcm\.googleapis\.com|([\w-]+\.)*push\.services\.mozilla\.com|([\w-]+\.)*push\.apple\.com|([\w-]+\.)*notify\.windows\.com)$/.test(u.hostname);
  } catch {
    return false;
  }
}
/** Returns how many devices the message reached. */
export async function pushTo(userId: string, message: { title: string; body: string; url: string; tag: string }) {
  if (!pushEnabled) return 0;
  const devices = await db.pushDevice.findMany({ where: { userId } });
  const results = await Promise.all(devices.map(async (d) => {
    try {
      await webpush.sendNotification({ endpoint: d.endpoint, keys: { p256dh: d.p256dh, auth: d.auth } }, JSON.stringify(message), { TTL: 86_400, urgency: 'high', timeout: 15_000 });
      return 1;
    } catch (err) {
      const code = (err as { statusCode?: number }).statusCode;
      // The person removed the permission or the browser.
      if (code === 404 || code === 410) await db.pushDevice.deleteMany({ where: { id: d.id } });
      else log.warn({ code }, 'A reminder did not reach a device');
      return 0;
    }
  }));
  return results.reduce<number>((a, b) => a + b, 0);
}
