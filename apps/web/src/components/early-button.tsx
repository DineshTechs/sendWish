import type { AnchorHTMLAttributes, KeyboardEvent, Ref } from 'react';

interface Props extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'> { hash: string; onPress: () => void; ref?: Ref<HTMLAnchorElement> }
/**
 * A button that also works before the page's script has loaded. A tap then only changes the
 * part of the address after "#", and the page acts on that as soon as it wakes up (see takeEarlyTap).
 */
export function EarlyButton({ hash, onPress, ...rest }: Props) {
  return (
    <a
      {...rest} href={`#${hash}`} role="button" draggable={false}
      onClick={(e) => {
        e.preventDefault();
        onPress();
      }}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key !== ' ') return;
        e.preventDefault();
        onPress();
      }}
    />
  );
}
export function takeEarlyTap(): string {
  const { hash, pathname, search } = window.location;
  if (hash) window.history.replaceState(window.history.state, '', pathname + search);
  return hash.slice(1);
}
