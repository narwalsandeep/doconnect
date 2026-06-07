import { NavItem } from '../models';

/** Child routes that belong to a nav section but do not share its path prefix. */
const ROUTE_ICON_OVERRIDES: { pattern: RegExp; icon: string }[] = [
  { pattern: /^\/patient\/book\b/, icon: 'calendar' },
];

/** Resolve the sidebar nav icon for the current URL (longest prefix match). */
export function resolveNavIcon(url: string, navItems: NavItem[]): string {
  const path = url.split('?')[0].split('#')[0];

  for (const { pattern, icon } of ROUTE_ICON_OVERRIDES) {
    if (pattern.test(path)) {
      return icon;
    }
  }

  let match: NavItem | undefined;

  for (const item of navItems) {
    if (path === item.route || path.startsWith(`${item.route}/`)) {
      if (!match || item.route.length > match.route.length) {
        match = item;
      }
    }
  }

  return match?.icon ?? 'layout-dashboard';
}
