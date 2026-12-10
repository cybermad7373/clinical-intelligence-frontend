export const BASE_TITLE = 'CIP · Clinical Intelligence Platform';

/**
 * Route-to-document-title map (FE-4.3). Kept outside React so it can be unit
 * tested without a router or DOM.
 */
export function getRouteTitle(pathname: string): string {
  if (pathname === '/search' || pathname.startsWith('/search/')) {
    return 'Literature Search · CIP';
  }
  if (pathname === '/assistant' || pathname.startsWith('/assistant/')) {
    return 'AI Assistant · CIP';
  }
  if (pathname === '/about' || pathname.startsWith('/about/')) {
    return 'About & Guardrails · CIP';
  }
  if (pathname === '/' || pathname.startsWith('/app/')) {
    return BASE_TITLE;
  }
  return 'Page not found · CIP';
}
