/** Small in-process cache. Admin changes clear it; with several server processes, entries also expire on their own. */
const store = new Map<string, { value: unknown; expires: number }>();
const MAX = 2000;

export async function cached<T>(key: string, seconds: number, load: () => Promise<T>): Promise<T> {
  const hit = store.get(key);
  if (hit && hit.expires > Date.now()) return hit.value as T;
  const value = await load();
  if (store.size >= MAX) for (const k of [...store.keys()].slice(0, MAX / 4)) store.delete(k);
  store.set(key, { value, expires: Date.now() + seconds * 1000 });
  return value;
}
let cleared = 0;
export const clearCache = () => {
  store.clear();
  cleared++;
};
/** Changes whenever the cache is cleared, so other stores can tell that their copies are old. */
export const generation = () => cleared;
