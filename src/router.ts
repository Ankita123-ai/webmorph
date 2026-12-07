import { useEffect, useState } from 'react';

export type RouteMatch =
  | { name: 'landing' }
  | { name: 'login' }
  | { name: 'app'; page?: string }
  | { name: 'not-found'; path: string };

/**
 * Normalize window.location.hash into a clean path starting with `/`.
 * Query params inside the hash (e.g. `#/app?intent=fraud`) are stripped before matching.
 */
export function normalizeHashPath(hash: string): string {
  if (!hash || hash === '#') return '/';
  const withoutHash = hash.startsWith('#') ? hash.slice(1) : hash;
  const pathOnly = withoutHash.split('?')[0] ?? '';
  if (!pathOnly || pathOnly === '/') return '/';
  return pathOnly.startsWith('/') ? pathOnly : `/${pathOnly}`;
}

export function parseHashRoute(hash: string): RouteMatch {
  const path = normalizeHashPath(hash);

  if (path === '/') {
    return { name: 'landing' };
  }
  if (path === '/login') {
    return { name: 'login' };
  }
  if (path === '/app' || path === '/app/') {
    return { name: 'app' };
  }

  const appSubMatch = path.match(/^\/app\/([^/]+)$/);
  if (appSubMatch) {
    return {
      name: 'app',
      page: decodeURIComponent(appSubMatch[1]),
    };
  }

  return { name: 'not-found', path };
}

export function navigate(to: string): void {
  if (typeof window === 'undefined') return;
  const normalized = to.startsWith('#')
    ? to
    : `#${to.startsWith('/') ? to : `/${to}`}`;

  if (window.location.hash === normalized) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  window.location.hash = normalized;
  window.scrollTo({ top: 0 });
}

export function useHashRoute(): RouteMatch {
  const [route, setRoute] = useState<RouteMatch>(() =>
    typeof window === 'undefined'
      ? { name: 'landing' }
      : parseHashRoute(window.location.hash),
  );

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return route;
}
