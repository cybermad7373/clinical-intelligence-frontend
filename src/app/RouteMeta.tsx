import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { getRouteTitle } from '@/app/routeTitles';

/**
 * Keeps the document title in sync with the route and moves focus to the page
 * heading after client-side navigation so screen readers announce the change.
 */
export function RouteMeta() {
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    document.title = getRouteTitle(pathname);

    if (isFirstRender.current) {
      isFirstRender.current = false;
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
