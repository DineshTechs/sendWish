import { useEffect } from 'react';

/**
 * True when a part of the site did not arrive: no connection, the server is restarting, or the site was updated while
 * this tab was open and the part has another name now. Each browser words it differently.
 */
export const partMissing = (error: unknown) =>
  (error instanceof TypeError && /import|fetch|load/i.test(error.message)) || (error instanceof Error && /^Unable to preload CSS/.test(error.message));

/** Opens the page again, in the site's current version, as soon as the server answers. */
export function reloadWhenBack(): () => void {
  let timer = 0;
  let stopped = false;
  const look = async () => {
    const ok = await fetch('/api/v1/health', { cache: 'no-store' }).then((r) => r.ok, () => false);
    if (stopped) return;
    // At most one reload in ten seconds, in case the page itself is the problem.
    if (ok && Date.now() - Number(sessionStorage.getItem('sw_retry') ?? 0) > 10_000) {
      sessionStorage.setItem('sw_retry', String(Date.now()));
      window.location.reload();
    } else timer = window.setTimeout(look, 3000);
  };
  void look();
  return () => {
    stopped = true;
    window.clearTimeout(timer);
  };
}
export function useReloadWhenBack(wanted: boolean) {
  useEffect(() => (wanted ? reloadWhenBack() : undefined), [wanted]);
}
