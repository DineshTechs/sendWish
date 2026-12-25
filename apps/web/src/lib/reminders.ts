import { api } from './api';

export const canRemind = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
/** iPhones and iPads allow reminders only after the site is added to the Home Screen. */
export const needsHomeScreen = () => !canRemind() && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;

/** Asks for permission and connects this device to the account. Call it straight after a tap. */
export async function turnOnReminders(key: string): Promise<'on' | 'blocked' | 'failed'> {
  if (!canRemind()) return 'failed';
  if ((await Notification.requestPermission()) !== 'granted') return 'blocked';
  // The browser's own service can be slow or out of reach. Nobody waits long for it; if it answers later, the device is still connected.
  return Promise.race([connect(key), new Promise<'failed'>((done) => setTimeout(() => done('failed'), 10_000))]);
}
async function connect(key: string): Promise<'on' | 'failed'> {
  try {
    const worker = await navigator.serviceWorker.ready;
    const old = await worker.pushManager.getSubscription();
    const same = old?.options.applicationServerKey && btoa(String.fromCharCode(...new Uint8Array(old.options.applicationServerKey))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '') === key;
    if (old && !same) await old.unsubscribe();
    const device = old && same ? old : await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    const { endpoint, keys } = device.toJSON();
    await api('/me/devices', { body: { endpoint, keys } });
    return 'on';
  } catch {
    return 'failed';
  }
}
/** The next person on this device must not get these reminders. */
export async function turnOffReminders() {
  if (!canRemind()) return;
  const worker = await navigator.serviceWorker.getRegistration();
  const device = await worker?.pushManager.getSubscription();
  if (!device) return;
  await api('/me/devices/remove', { body: { endpoint: device.endpoint } }).catch(() => {});
  await device.unsubscribe();
}
