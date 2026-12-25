import { useT } from '@/lib/i18n';
import { Download } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { Button } from './ui/button';

interface InstallEvent extends Event { prompt(): Promise<unknown> }
let waiting: InstallEvent | null = null;
const listeners = new Set<() => void>();
const change = (e: InstallEvent | null) => {
  waiting = e;
  listeners.forEach((l) => l());
};
/** Browsers announce once, early, that the site can be installed; the button appears after that. */
export function watchInstall() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    change(e as InstallEvent);
  });
  window.addEventListener('appinstalled', () => change(null));
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export function InstallButton() {
  const t = useT();
  const event = useSyncExternalStore(subscribe, () => waiting, () => null);
  if (!event) return null;
  return <Button variant="outline" size="sm" className="mt-5" onClick={() => void event.prompt().finally(() => change(null))}><Download />{t('Install the app')}</Button>;
}
