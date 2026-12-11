import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { getRouteTitle } from '@/app/routeTitles';

/**
 * Keeps the document title in sync with the route and moves focus to the page
 * heading after client-side navigation so screen readers announce the change.
 */
export function RouteMeta() {
  const { pathname } = useLocation();
  const lastPathname = useRef<string | null>(null);

  useEffect(() => {
    document.title = getRouteTitle(pathname);

    if (lastPathname.current === pathname) {
      return;
    }

    const isInitialRoute = lastPathname.current === null;
    lastPathname.current = pathname;

    if (isInitialRoute) {
      return;
    }

    const heading = document.querySelector<HTMLElement>('main h1');
    const main = document.getElementById('main-content');
    const target = heading ?? main;

    if (!target) {
      return;
    }
    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
    }
    target.focus();
  }, [pathname]);

  return null;
}
