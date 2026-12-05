import type { AppRoute } from '../types/foundation';

export interface NavItem {
  route: AppRoute;
  path: string;
  labelKey: 'overview' | 'methodology' | 'premium' | 'faq' | 'settings';
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { route: 'home', path: '/', labelKey: 'overview' },
  { route: 'methodology', path: '/methodology', labelKey: 'methodology' },
  { route: 'premium', path: '/premium', labelKey: 'premium' },
  { route: 'faq', path: '/faq', labelKey: 'faq' },
  { route: 'settings', path: '/settings', labelKey: 'settings' },
];

export const ROUTE_PATHS: Record<AppRoute, string> = {
  home: '/',
  assessment: '/assessment',
  results: '/results',
  methodology: '/methodology',
  premium: '/premium',
  faq: '/faq',
  settings: '/settings',
  privacy: '/privacy',
  terms: '/terms',
  'design-system': '/design-system',
};

export function resolveRouteFromPath(pathname: string): AppRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const entry = (Object.entries(ROUTE_PATHS) as [AppRoute, string][]).find(
    ([, path]) => path === normalized
  );
  return entry ? entry[0] : 'home';
}
