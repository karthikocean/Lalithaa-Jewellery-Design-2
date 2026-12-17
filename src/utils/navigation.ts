import { useEffect, useState } from 'react';

const NAV_EVENT = 'lalithaa:navigate';

export function navigateTo(path: string): void {
  if (typeof window === 'undefined') return;
  if (window.location.pathname + window.location.search === path) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  window.history.pushState({}, '', path);
  window.dispatchEvent(new CustomEvent(NAV_EVENT, { detail: path }));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function usePathname(): string {
  const [loc, setLoc] = useState<string>(() =>
    typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search}` : '/'
  );

  useEffect(() => {
    const sync = () => setLoc(`${window.location.pathname}${window.location.search}`);
    window.addEventListener('popstate', sync);
    window.addEventListener(NAV_EVENT, sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener(NAV_EVENT, sync);
    };
  }, []);

  return loc;
}
